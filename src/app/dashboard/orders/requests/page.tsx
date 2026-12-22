import { ListPage } from "@/components/list-page";
import { usePurchaseOrders } from "@/lib/api-hooks";

const day = (iso: string) => new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short" });

export default function RequestsPage() {
  const orders = usePurchaseOrders();

  return (
    <ListPage
      query={orders}
      searchLabel="Search requests"
      empty="No purchase requests yet."
      rows={(orders.data ?? []).map((o) => ({
        id: o.id,
        title: o.order_number,
        detail: o.notes || "No notes",
        note: `${o.status.charAt(0).toUpperCase()}${o.status.slice(1)} · ${day(o.created_at)}`,
      }))}
    />
  );
}
