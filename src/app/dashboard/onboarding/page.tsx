import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { useTenant } from "@/context/tenant-context";
import { useRouter } from "@/lib/navigation";
import { INDUSTRIES, workspaceMeta } from "@/lib/workspace";

export default function WorkspacePickerPage() {
  const { businesses, activeBusiness, loading, switchBusiness, refreshSessionAndBusinesses, logout } = useTenant();
  const router = useRouter();
  const [picked, setPicked] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState("");
  const [industry, setIndustry] = useState<string>(INDUSTRIES[0].value);
  const [busy, setBusy] = useState(false);
  const [opening, setOpening] = useState(false);
  const nameInput = useRef<HTMLInputElement>(null);
  const selected = picked ?? activeBusiness?.id ?? businesses[0]?.id ?? null;

  useEffect(() => {
    if (creating) nameInput.current?.focus();
  }, [creating]);

  function open() {
    if (!selected) return;
    setOpening(true);
    switchBusiness(selected);
    router.push("/dashboard");
  }

  async function create(event: React.FormEvent) {
    event.preventDefault();
    if (name.trim().length < 2) {
      toast.error("Enter a workshop name");
      nameInput.current?.focus();
      return;
    }
    setBusy(true);
    try {
      const response = await fetch("/api/v2/businesses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), industryType: industry }),
      });
      const body = (await response.json().catch(() => ({}))) as { data?: { id: string }; error?: string };
      if (!response.ok || !body.data) throw new Error(body.error || "Could not create the workshop");
      localStorage.setItem("bhogal_active_business_id", body.data.id);
      await refreshSessionAndBusinesses();
      setPicked(body.data.id);
      setCreating(false);
      setName("");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not create the workshop");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="screen s-workspace-picker">
      <div className="topbar">
        <button type="button" className="cap" onClick={() => logout()}>‹ Sign out</button>
      </div>
      <div className="body">
        <h1>Choose workshop</h1>
        {businesses.length > 0 && (
          <div className="group">
            {businesses.map((business) => (
              <button key={business.id} type="button" className="biz" aria-pressed={business.id === selected} onClick={() => setPicked(business.id)}>
                <div><strong>{business.name}</strong><span>{workspaceMeta(business)}</span></div>
                <span className="chk" aria-hidden="true">✓</span>
              </button>
            ))}
          </div>
        )}
        {businesses.length === 0 && !creating && (
          <p className="note">{loading ? "Loading workshops…" : "You have no workshops yet. Create one to start."}</p>
        )}
        {creating ? (
          <form className="create-card" onSubmit={create}>
            <div className="field">
              <label htmlFor="workshop-name">Workshop name</label>
              <input id="workshop-name" ref={nameInput} value={name} maxLength={120} placeholder="e.g. Highway Moto Works" onChange={(e) => setName(e.target.value)} />
            </div>
            <div className="inds">
              {INDUSTRIES.map((option) => (
                <button key={option.value} type="button" className="ind" aria-pressed={option.value === industry} onClick={() => setIndustry(option.value)}>
                  {option.label}
                </button>
              ))}
            </div>
            <div className="create-foot">
              <button type="button" className="btn-s" onClick={() => setCreating(false)}>Cancel</button>
              <button type="submit" className="btn-p" disabled={busy}>{busy ? "Creating…" : "Create"}</button>
            </div>
          </form>
        ) : (
          <button type="button" className="create-btn" onClick={() => setCreating(true)}>+ Create new workshop</button>
        )}
        <div className="foot">
          <button type="button" className="go" disabled={!selected || opening} onClick={open}>{opening ? "Opening…" : "Continue"}</button>
        </div>
      </div>
    </div>
  );
}
