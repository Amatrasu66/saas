import { ListPage } from "@/components/list-page";
import { useStockMovements } from "@/lib/api-hooks";

const day = (iso: string) => new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
const sentence = (text: string) => text.charAt(0).toUpperCase() + text.slice(1).replaceAll("_", " ");

export default function StockLedgerPage() {
  const movements = useStockMovements();

  return (
    <ListPage
      query={movements}
      searchLabel="Search ledger"
      empty="No stock movements yet."
      rows={(movements.data ?? []).map((m) => ({
        id: m.id,
        title: m.product_name || "Deleted part",
        detail: [sentence(m.type), m.notes].filter(Boolean).join(" · "),
        value: m.quantity > 0 ? `+${m.quantity}` : String(m.quantity),
        note: day(m.created_at),
      }))}
    />
  );
}
