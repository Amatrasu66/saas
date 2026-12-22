import { useEffect, useState } from "react";
import { toast } from "sonner";
import { ListNote } from "@/components/list-note";
import { useTenant } from "@/context/tenant-context";
import { apiFetch, useRefresh, useSettings, type SettingsData } from "@/lib/api-hooks";
import { saveGstSettings } from "@/lib/gst-config";
import { useRouter } from "@/lib/navigation";
import { useSyncStatus } from "@/lib/use-sync-status";

export default function SettingsPage() {
  const router = useRouter();
  const settings = useSettings();
  const back = <div className="topbar"><button type="button" className="cap" onClick={() => router.push("/dashboard")}>‹ Home</button></div>;

  return (
    <div className="screen s-settings">
      {back}
      {settings.data !== undefined ? (
        <SettingsForm settings={settings.data} />
      ) : (
        <div className="body"><ListNote loading={settings.isLoading} error={settings.error} onRetry={() => settings.refetch()} empty="Connect to the internet to change settings." /></div>
      )}
    </div>
  );
}

function SettingsForm({ settings }: { settings: SettingsData | null }) {
  const { activeBusiness, refreshSessionAndBusinesses } = useTenant();
  const refresh = useRefresh();
  const { pending } = useSyncStatus();
  const [gst, setGst] = useState(settings ? settings.gst_enabled === 1 : false);
  const [rate, setRate] = useState(String((settings?.default_tax_rate_bps ?? 1800) / 100));
  const [low, setLow] = useState(String(settings?.low_stock_default_threshold ?? 5));
  const [name, setName] = useState(settings?.business_name || activeBusiness?.name || "");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!saved) return;
    const timer = setTimeout(() => setSaved(false), 1600);
    return () => clearTimeout(timer);
  }, [saved]);

  async function save() {
    const percent = Number(rate);
    const threshold = Number(low);
    if (!rate.trim() || !(percent >= 0 && percent <= 50)) return toast.error("GST must be between 0 and 50%");
    if (!/^\d+$/.test(low.trim()) || threshold > 1000) return toast.error("Low-stock min must be a whole number up to 1000");
    if (name.trim().length < 2) return toast.error("Enter a display name");
    setSaving(true);
    try {
      await apiFetch(activeBusiness!.id, "/api/settings", {
        method: "PUT",
        body: { businessName: name.trim(), gstEnabled: gst, defaultTaxRateBps: Math.round(percent * 100), lowStockDefaultThreshold: threshold },
      });
      saveGstSettings(gst, percent);
      await Promise.all([refresh(), refreshSessionAndBusinesses()]);
      setSaved(true);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not save. Try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <div className="body">
        <div className="grp">
          <span className="lbl">Billing</span>
          <div className="row">
            <div><strong id="gst-label">GST invoicing</strong><span>Default tax rate on sales</span></div>
            <button type="button" className="sw" role="switch" aria-checked={gst} aria-labelledby="gst-label" onClick={() => setGst(!gst)} />
          </div>
          <div className="two">
            <div className="field"><label htmlFor="s-gst">GST %</label><input id="s-gst" inputMode="decimal" value={rate} onChange={(e) => setRate(e.target.value)} /></div>
            <div className="field"><label htmlFor="s-low">Low-stock min</label><input id="s-low" inputMode="numeric" value={low} onChange={(e) => setLow(e.target.value)} /></div>
          </div>
          <div className="field"><label htmlFor="s-name">Display name</label><input id="s-name" value={name} autoComplete="organization" onChange={(e) => setName(e.target.value)} /></div>
        </div>
        <div className="grp">
          <span className="lbl">Offline Sync</span>
          <div className="row">
            <div><strong>Dexie outbox</strong><span>{pending ? "Waiting to sync" : "Local changes synced"}</span></div>
            <span style={{ color: pending ? "var(--taste-warn)" : "var(--taste-ok)", fontWeight: 500 }}>{pending} pending</span>
          </div>
        </div>
      </div>
      <div className="foot">
        <button type="button" className={`save${saved ? " saved" : ""}`} disabled={saving} onClick={save}>
          <span aria-hidden={saved}>{saving ? "Saving…" : "Save"}</span><span aria-hidden={!saved}>Saved ✓</span>
        </button>
      </div>
    </>
  );
}
