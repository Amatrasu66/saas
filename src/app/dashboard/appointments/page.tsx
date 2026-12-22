import { useMemo, useState } from "react";
import { toast } from "sonner";
import { useDock } from "@/components/dock";
import { FormSheet } from "@/components/form-sheet";
import { ListNote } from "@/components/list-note";
import { Seg } from "@/components/seg";
import { useTenant } from "@/context/tenant-context";
import { apiFetch, useCatalog, useCustomers, useJobs, useRefresh, type JobRow } from "@/lib/api-hooks";

const TABS = [
  { value: "today", label: "Today" },
  { value: "bay", label: "In bay" },
  { value: "ready", label: "Ready" },
] as const;

const STATUS: Record<string, { label: string; tone: string; action?: string; next?: string }> = {
  pending: { label: "Queued", tone: "", action: "Start", next: "in_progress" },
  in_progress: { label: "In service", tone: " prog", action: "Mark Ready", next: "completed" },
  completed: { label: "Ready", tone: " ok" },
};

const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

function isToday(iso: string) {
  return new Date(iso).toDateString() === new Date().toDateString();
}

function jobTime(iso: string) {
  const date = new Date(iso);
  return isToday(iso)
    ? date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })
    : date.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}

export default function JobsPage() {
  const { activeBusiness } = useTenant();
  const businessId = activeBusiness!.id;
  const jobs = useJobs();
  const refresh = useRefresh();
  const { dock, sheet } = useDock("jobs");
  const [tab, setTab] = useState<(typeof TABS)[number]["value"]>("today");
  const [adding, setAdding] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const customers = useCustomers(adding);
  const catalog = useCatalog();

  const visible = useMemo(
    () =>
      (jobs.data ?? []).filter((job) => {
        if (tab === "bay") return job.status === "in_progress";
        if (tab === "ready") return job.status === "completed";
        return job.status === "pending" || job.status === "in_progress" ||
          (job.status === "completed" && isToday(job.scheduled_at ?? job.created_at));
      }),
    [jobs.data, tab],
  );

  async function advance(job: JobRow, status: string) {
    setBusyId(job.id);
    try {
      await apiFetch(businessId, "/api/v2/appointments", { method: "PATCH", body: { id: job.id, status } });
      await refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not update the job");
    } finally {
      setBusyId(null);
    }
  }

  async function addJob({ customer, bike, work, bay, time }: Record<string, string>) {
    const customerId =
      customers.data?.find((c) => same(c.name, customer))?.id ??
      (await apiFetch<{ data: { id: string } }>(businessId, "/api/v2/customers", { method: "POST", body: { name: customer } })).data.id;
    const vehicleId = bike ? catalog.data?.vehicles.find((v) => same(v.model_name, bike))?.id : undefined;
    // The API has no bay or free-text bike, so both are kept in the notes line.
    const notes = [bay && `Bay ${bay}`, !vehicleId && bike, work].filter(Boolean).join(" · ");
    await apiFetch(businessId, "/api/v2/appointments", {
      method: "POST",
      body: { customerId, vehicleId, notes, scheduledAt: time ? new Date(time).toISOString() : undefined },
    });
    await refresh();
  }

  return (
    <>
      <div className="screen s-jobs">
        <div className="topbar">
          <span className="cap" style={{ display: "inline-grid", placeItems: "center" }}>Jobs</span>
          <button type="button" className="cap pri" onClick={() => setAdding(true)}>+ New</button>
        </div>
        <div className="seg-bar"><Seg options={TABS} value={tab} onChange={setTab} label="Job status" /></div>
        <div className="scroll">
          {visible.length > 0 ? (
            <div className="group">
              {visible.map((job) => {
                const status = STATUS[job.status];
                return (
                  <div className="job" key={job.id}>
                    <div className="jt">
                      <strong>{[job.customer_name || "Walk-in", job.vehicle_model].filter(Boolean).join(" · ")}</strong>
                      <span>{jobTime(job.scheduled_at ?? job.created_at)}</span>
                    </div>
                    {job.notes && <div className="jm">{job.notes}</div>}
                    <div className="jf">
                      <span className={`st${status.tone}`}>{status.label}</span>
                      {status.next ? (
                        <button type="button" className="act" disabled={busyId === job.id} onClick={() => advance(job, status.next!)}>{status.action}</button>
                      ) : (
                        <span className="act done" style={{ display: "inline-grid", placeItems: "center", cursor: "default" }}>Delivered</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <ListNote loading={jobs.isLoading} error={jobs.error} onRetry={() => jobs.refetch()} empty={tab === "today" ? "No jobs today." : tab === "bay" ? "Nothing in the bay." : "Nothing ready yet."} />
          )}
        </div>
        {dock}
      </div>
      {sheet}
      <FormSheet
        open={adding}
        onClose={() => setAdding(false)}
        title="New job"
        submitLabel="Add job"
        onSubmit={addJob}
        fields={[
          { name: "customer", label: "Customer", required: true, options: customers.data?.map((c) => c.name) },
          { name: "bike", label: "Bike", options: [...new Set(catalog.data?.vehicles.map((v) => v.model_name))] },
          { name: "work", label: "Work", placeholder: "Oil change", required: true },
          { name: "bay", label: "Bay" },
          { name: "time", label: "Time", type: "datetime-local" },
        ]}
      />
    </>
  );
}
