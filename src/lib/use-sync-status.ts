import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { useRefresh } from "@/lib/api-hooks";
import { offlineDb } from "@/lib/offline/db";
import { pullIncrementalUpdates, syncOutbox } from "@/lib/offline/sync-engine";
import { useTenant } from "@/context/tenant-context";

const WAITING = new Set(["pending", "failed", "conflict"]);

/** Connection state and the number of changes still waiting to reach the server. */
export function useSyncStatus() {
  const businessId = useTenant().activeBusiness?.id;
  const refresh = useRefresh();
  const [online, setOnline] = useState(true);
  const [pending, setPending] = useState(0);
  const [syncing, setSyncing] = useState(false);

  const count = useCallback(async () => {
    if (!businessId) return;
    setPending(
      await offlineDb.outbox.where("businessId").equals(businessId).filter((o) => WAITING.has(o.status)).count(),
    );
  }, [businessId]);

  useEffect(() => {
    const update = () => {
      setOnline(navigator.onLine);
      if (!document.hidden) void count().catch(() => {});
    };
    update();
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    const timer = setInterval(update, 5000);
    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
      clearInterval(timer);
    };
  }, [count]);

  async function sync() {
    if (!businessId || syncing) return;
    if (!navigator.onLine) {
      toast("You are offline. Changes sync when the connection returns.");
      return;
    }
    setSyncing(true);
    try {
      const { conflicts } = await syncOutbox(businessId);
      await pullIncrementalUpdates(businessId);
      refresh();
      if (conflicts) toast.error(`${conflicts} ${conflicts === 1 ? "change needs" : "changes need"} review`);
    } catch {
      toast.error("Sync failed; operations remain safely queued");
    } finally {
      setSyncing(false);
      void count().catch(() => {});
    }
  }

  return { online, pending, syncing, sync };
}
