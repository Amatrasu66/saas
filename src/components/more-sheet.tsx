import { toast } from "sonner";
import { Sheet } from "@/components/sheet";
import { useTenant } from "@/context/tenant-context";
import { useCustomers, usePurchaseOrders, useReport, useSettings, useSuppliers } from "@/lib/api-hooks";
import { workspaceMeta } from "@/lib/workspace";
import { offlineDb } from "@/lib/offline/db";
import { useRouter } from "@/lib/navigation";

export function MoreSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const { businesses, activeBusiness, switchBusiness, logout } = useTenant();
  const sales = useReport("all", open).data;
  const requests = usePurchaseOrders(open).data;
  const suppliers = useSuppliers(open).data;
  const customers = useCustomers(open).data;
  const settings = useSettings(open).data;

  const openRequests = requests?.filter((r) => r.status === "draft" || r.status === "pending").length;
  const modules: [string, string | number | undefined, string][] = [
    ["New Sale", "Billing", "/dashboard/sale"],
    ["Sales History", sales?.orderCount, "/dashboard/orders"],
    ["Stock Ledger", "IN / OUT", "/dashboard/stock"],
    ["Product Requests", openRequests === undefined ? undefined : `${openRequests} open`, "/dashboard/orders/requests"],
    ["Suppliers", suppliers?.length, "/dashboard/suppliers"],
    ["Customers", customers?.length, "/dashboard/customers"],
    ["Reports", "Analytics", "/dashboard/orders"],
    ["Settings", settings === undefined ? undefined : settings?.gst_enabled ? `GST ${settings.default_tax_rate_bps / 100}%` : "GST Off", "/dashboard/settings"],
  ];

  async function signOut() {
    const unsynced = await offlineDb.outbox.where("status").anyOf("pending", "failed", "conflict").count().catch(() => 0);
    if (unsynced && !window.confirm(`${unsynced} offline changes have not synced. Signing out deletes them. Sign out anyway?`)) return;
    try {
      await logout();
      router.replace("/dashboard/login");
    } catch {
      toast.error("Could not sign out. Try again.");
    }
  }

  return (
    <Sheet open={open} onClose={onClose} label="More">
      <span className="lbl">Workspace</span>
      <div className="grp">
        {businesses.map((b) => (
          <button key={b.id} type="button" className="biz" aria-pressed={b.id === activeBusiness?.id} onClick={() => switchBusiness(b.id)}>
            <div><strong>{b.name}</strong><span>{workspaceMeta(b)}</span></div>
            <span className="chk" aria-hidden="true">✓</span>
          </button>
        ))}
      </div>
      <span className="lbl">Modules</span>
      <div className="grp">
        {modules.map(([label, detail, href]) => (
          <button key={label} type="button" className="row" onClick={() => { onClose(); router.push(href); }}>
            {label}<span>{detail}</span>
          </button>
        ))}
      </div>
      <div className="out-wrap"><button type="button" className="out" onClick={signOut}>Sign out</button></div>
    </Sheet>
  );
}
