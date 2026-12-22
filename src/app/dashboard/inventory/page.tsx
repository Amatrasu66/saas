import { useDeferredValue, useMemo, useState } from "react";
import { useDock } from "@/components/dock";
import { SearchIcon } from "@/components/icons";
import { ListNote } from "@/components/list-note";
import { Seg } from "@/components/seg";
import { useProducts } from "@/lib/api-hooks";
import { useMoney } from "@/lib/money";
import { useRouter } from "@/lib/navigation";

const PAGE = 100;
const FILTERS = [
  { value: "all", label: "All" },
  { value: "low", label: "Low" },
  { value: "out", label: "Out" },
] as const;

export default function InventoryPage() {
  const router = useRouter();
  const money = useMoney();
  const products = useProducts();
  const { dock, sheet } = useDock("stock");
  const [filter, setFilter] = useState<(typeof FILTERS)[number]["value"]>("all");
  const [query, setQuery] = useState("");
  const [shown, setShown] = useState(PAGE);
  const search = useDeferredValue(query.trim().toLowerCase());

  const matches = useMemo(
    () =>
      (products.data ?? []).filter((p) => {
        if (filter === "out" && p.stock_quantity > 0) return false;
        if (filter === "low" && (p.stock_quantity <= 0 || p.stock_quantity > p.low_stock_threshold)) return false;
        return !search || [p.name, p.sku, p.part_number].some((text) => text?.toLowerCase().includes(search));
      }),
    [products.data, filter, search],
  );

  return (
    <>
      <div className="screen s-inventory">
        <div className="topbar">
          <span className="cap">Stock</span>
          <button type="button" className="cap pri" onClick={() => router.push("/dashboard/inventory/new")}>+ Add</button>
        </div>
        <div className="filters">
          <div className="sbox">
            <SearchIcon />
            <input type="search" value={query} placeholder="Search parts…" aria-label="Search parts" onChange={(e) => { setQuery(e.target.value); setShown(PAGE); }} />
          </div>
          <Seg options={FILTERS} value={filter} label="Stock level" onChange={(value) => { setFilter(value); setShown(PAGE); }} />
        </div>
        <div className="scroll">
          {matches.length > 0 ? (
            <div className="group">
              {matches.slice(0, shown).map((p) => {
                const level = p.stock_quantity <= 0 ? "out" : p.stock_quantity <= p.low_stock_threshold ? "low" : "";
                return (
                  <button key={p.id} type="button" className="row" onClick={() => router.push(`/dashboard/inventory/${p.id}`)}>
                    <div className="l"><strong>{p.name}</strong><span>{p.sku || p.part_number || "No SKU"}</span></div>
                    <div className="r"><b>{money(p.selling_price_minor)}</b><em className={level}>{level === "out" ? "Out" : `${p.stock_quantity} left`}</em></div>
                  </button>
                );
              })}
            </div>
          ) : (
            <ListNote loading={products.isLoading} error={products.error} onRetry={() => products.refetch()} empty={products.data?.length ? "No parts match." : "No parts yet. Add your first one."} />
          )}
          {matches.length > shown && (
            <div className="note"><button type="button" onClick={() => setShown(shown + PAGE)}>Show more</button></div>
          )}
        </div>
        {dock}
      </div>
      {sheet}
    </>
  );
}
