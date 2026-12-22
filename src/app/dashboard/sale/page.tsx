import { useDeferredValue, useMemo, useState } from "react";
import { ScanIcon, SearchIcon } from "@/components/icons";
import { ListNote } from "@/components/list-note";
import { Seg } from "@/components/seg";
import { Sheet } from "@/components/sheet";
import { useProducts } from "@/lib/api-hooks";
import { useMoney } from "@/lib/money";
import { useRouter } from "@/lib/navigation";
import { useCart } from "@/lib/use-cart";

const PAGE = 100;

export default function SalePage() {
  const router = useRouter();
  const money = useMoney();
  const products = useProducts();
  const cart = useCart();
  const [category, setCategory] = useState("all");
  const [query, setQuery] = useState("");
  const [shown, setShown] = useState(PAGE);
  const [reviewing, setReviewing] = useState(false);
  const search = useDeferredValue(query.trim().toLowerCase());

  // The three categories with the most parts, next to "All".
  const categories = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of products.data ?? []) if (p.category_name) counts.set(p.category_name, (counts.get(p.category_name) ?? 0) + 1);
    const top = [...counts].sort((a, b) => b[1] - a[1]).slice(0, 3);
    return [{ value: "all", label: "All" }, ...top.map(([name]) => ({ value: name, label: name }))];
  }, [products.data]);

  const matches = useMemo(
    () =>
      (products.data ?? []).filter(
        (p) =>
          // A search looks through every category.
          (search
            ? [p.name, p.sku, p.part_number].some((text) => text?.toLowerCase().includes(search))
            : category === "all" || p.category_name === category),
      ),
    [products.data, category, search],
  );
  const quantities = new Map(cart.lines.map((line) => [line.productId, line.quantity]));

  return (
    <>
      <div className="screen s-pos">
        <div className="topbar">
          <button type="button" className="cap" onClick={() => router.push("/dashboard")}>‹ Home</button>
          <button type="button" className={`cap gst${cart.gstOn ? "" : " off"}`} aria-pressed={cart.gstOn} onClick={cart.toggleGst}>
            {cart.gstOn ? `GST ${cart.rateBps / 100}%` : "GST Off"}
          </button>
        </div>
        {categories.length > 1 && (
          <div className="seg-bar">
            <Seg options={categories} value={category} label="Category" onChange={(value) => { setCategory(value); setShown(PAGE); }} />
          </div>
        )}
        <div className="list">
          {matches.length > 0 ? (
            <div className="group">
              {matches.slice(0, shown).map((p) => {
                const quantity = quantities.get(p.id) ?? 0;
                return (
                  <button
                    key={p.id}
                    type="button"
                    className={`item${quantity ? " in" : ""}`}
                    aria-label={`Add ${p.name}${quantity ? `, ${quantity} in cart` : ""}`}
                    onClick={() => cart.add({ productId: p.id, name: p.name, unitPriceMinor: p.selling_price_minor, stock: p.stock_quantity })}
                  >
                    <div className="i-meta"><strong>{p.name}</strong><span>{p.stock_quantity > 0 ? `${p.stock_quantity} left` : "Out"}</span></div>
                    <div className="i-right"><span className="price">{money(p.selling_price_minor)}</span><span className="cnt">{quantity || "+"}</span></div>
                  </button>
                );
              })}
            </div>
          ) : (
            <ListNote loading={products.isLoading} error={products.error} onRetry={() => products.refetch()} empty={search ? "No parts match your search." : "No parts here yet. Add them from Stock."} />
          )}
          {matches.length > shown && (
            <div className="note"><button type="button" onClick={() => setShown(shown + PAGE)}>Show more</button></div>
          )}
        </div>
        <div className="dock">
          <div className="srow">
            <div className="sbox">
              <SearchIcon size={14} />
              <input type="search" value={query} placeholder="Search part or SKU…" aria-label="Search part or SKU" onChange={(e) => { setQuery(e.target.value); setShown(PAGE); }} />
            </div>
            <button type="button" className="scan" onClick={() => router.push("/dashboard/stock/scan")}><ScanIcon size={15} />Scan</button>
          </div>
          <div className="cart">
            <button type="button" className="plain" aria-label="Review cart" disabled={!cart.count} onClick={() => setReviewing(true)}>
              <span>{cart.count} {cart.count === 1 ? "item" : "items"}{cart.gstOn ? " · incl. GST" : ""}</span>
              <strong>{money(cart.totalMinor)}</strong>
            </button>
            <button type="button" className={`pay${cart.status === "done" ? " done" : ""}`} disabled={cart.status === "paying" || (!cart.count && cart.status !== "done")} onClick={() => cart.charge()}>
              <span>Charge</span><span>Paid ✓</span>
            </button>
          </div>
        </div>
      </div>
      <Sheet open={reviewing && cart.count > 0} onClose={() => setReviewing(false)} label="Cart">
        <CartRows />
      </Sheet>
    </>
  );
}

function CartRows() {
  const { lines, add } = useCart();
  const money = useMoney();
  return (
    <>
      <span className="lbl">Cart</span>
      <div className="s-scanner" style={{ minHeight: 0, background: "none" }}>
        <div className="group">
          {lines.map(({ quantity, ...line }) => (
            <div className="row" key={line.productId}>
              <div><strong>{line.name}</strong><span>{money(line.unitPriceMinor)} each</span></div>
              <div className="qty">
                <button type="button" aria-label={`Remove one ${line.name}`} onClick={() => add(line, -1)}>−</button>
                <span>{quantity}</span>
                <button type="button" aria-label={`Add one ${line.name}`} onClick={() => add(line, 1)}>+</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
