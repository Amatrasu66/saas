import { useMemo, useState } from "react";
import { toast } from "sonner";
import { useDock } from "@/components/dock";
import { ChevronDownIcon } from "@/components/icons";
import { ListNote } from "@/components/list-note";
import { Sparkline } from "@/components/sparkline";
import { useTenant } from "@/context/tenant-context";
import { apiFetch, useDashboardData, useJobs, useProducts, useRefresh, type ProductRow } from "@/lib/api-hooks";
import { compactAmount, useMoney } from "@/lib/money";
import { useRouter } from "@/lib/navigation";
import { useSyncStatus } from "@/lib/use-sync-status";

const STEPS = 12;

/** Running total of today's sales, from 9 AM (or the first sale, if earlier) until now. */
function todayCurve(sales: { total: number; date: string }[]) {
  const now = new Date();
  const midnight = new Date(now).setHours(0, 0, 0, 0);
  const today = sales
    .map((sale) => ({ at: new Date(sale.date).getTime(), total: sale.total }))
    .filter((sale) => sale.at >= midnight);
  let start = Math.min(new Date(now).setHours(9, 0, 0, 0), ...today.map((sale) => sale.at));
  if (now.getTime() - start < 3_600_000) start = Math.max(midnight, now.getTime() - 3_600_000);
  const span = now.getTime() - start;
  const values = Array.from({ length: STEPS + 1 }, (_, i) => {
    const until = start + (span * i) / STEPS;
    return today.reduce((sum, sale) => (sale.at <= until ? sum + sale.total : sum), 0);
  });
  const showMinutes = span < 4 * 3_600_000;
  const labels = [0, 1, 2, 3].map((i) =>
    new Date(start + (span * i) / 4).toLocaleTimeString("en-US", { hour: "numeric", ...(showMinutes && { minute: "2-digit" }) }),
  );
  return { values, labels: [...labels, "Now"] };
}

export default function HomePage() {
  const { activeBusiness } = useTenant();
  const router = useRouter();
  const money = useMoney();
  const refresh = useRefresh();
  const dashboard = useDashboardData();
  const products = useProducts();
  const jobs = useJobs();
  const { online, pending, syncing, sync } = useSyncStatus();
  const { openMore, dock, sheet } = useDock("home");
  const [ordered, setOrdered] = useState<Record<string, "busy" | "ok">>({});

  const curve = useMemo(() => todayCurve(dashboard.data?.allSales ?? []), [dashboard.data]);
  const urgent = useMemo(
    () =>
      (products.data ?? [])
        .filter((p) => p.stock_quantity <= p.low_stock_threshold)
        .sort((a, b) => a.stock_quantity - b.stock_quantity)
        .slice(0, 3),
    [products.data],
  );

  const today = dashboard.data?.todaySales ?? 0;
  const yesterday = dashboard.data?.yesterdaySales ?? 0;
  const change = yesterday > 0 ? ((today - yesterday) / yesterday) * 100 : null;
  const dueJobs = (jobs.data ?? []).filter((j) => j.status === "pending" || j.status === "in_progress").length;
  const currency = activeBusiness?.currency_symbol || "₹";
  const syncLabel = !online ? `Offline${pending ? ` · ${pending}` : ""}` : syncing ? "Syncing…" : pending ? `${pending} pending` : "Synced";

  async function restock(product: ProductRow) {
    if (!activeBusiness || ordered[product.id]) return;
    setOrdered((all) => ({ ...all, [product.id]: "busy" }));
    try {
      await apiFetch(activeBusiness.id, "/api/v2/purchase-orders", {
        method: "POST",
        body: {
          sourceSessionId: `restock-${crypto.randomUUID()}`,
          notes: `Restock ${product.name}`,
          items: [{ productId: product.id, quantity: Math.max(1, product.low_stock_threshold * 2 - product.stock_quantity) }],
        },
      });
      setOrdered((all) => ({ ...all, [product.id]: "ok" }));
      refresh();
    } catch (error) {
      setOrdered(({ [product.id]: _failed, ...rest }) => rest);
      toast.error(error instanceof Error ? error.message : "Could not add the restock request");
    }
  }

  return (
    <>
      <div className="screen s-home">
        <div className="topbar">
          <button type="button" className="cap" onClick={openMore}>{activeBusiness?.name} <ChevronDownIcon /></button>
          <button type="button" className={`cap sync${online ? "" : " off"}`} onClick={() => sync()}>{syncLabel}</button>
        </div>
        <div className="scroll">
          <button type="button" className="plain" style={{ display: "block" }} aria-label="Start a new sale" onClick={() => router.push("/dashboard/sale")}>
            <div className="card hero">
              <div className="hero-top">
                <div><span>Today’s sales</span><strong>{money(Math.round(today * 100))}</strong></div>
                {change !== null && <span className="delta">{change >= 0 ? "+" : "−"}{Math.abs(change).toFixed(1)}%</span>}
              </div>
              <div className="chart"><Sparkline values={curve.values} height={76} stroke={2.1} grid dot label="Sales so far today" /></div>
              <div className="axis">{curve.labels.map((label, i) => <span key={i}>{label}</span>)}</div>
            </div>
          </button>

          <div className="kpis">
            <div className="k"><span>Month</span><strong>{currency}{compactAmount(dashboard.data?.monthRevenue ?? 0)}</strong></div>
            <div className="k"><span>Low stock</span><strong style={{ color: "var(--taste-warn)" }}>{dashboard.data?.lowStockCount ?? 0}</strong></div>
            <div className="k"><span>Jobs</span><strong>{dueJobs} due</strong></div>
          </div>

          <div className="card">
            <div className="sec-h">
              <h3>Urgent restock</h3>
              <button type="button" className="plain" onClick={() => router.push("/dashboard/inventory")}><span>See all</span></button>
            </div>
            {urgent.map((product) => (
              <div className="row" key={product.id}>
                <div className="meta"><strong>{product.name}</strong><span>{product.stock_quantity} left · min {product.low_stock_threshold}</span></div>
                <button type="button" className={`qbtn${ordered[product.id] === "ok" ? " ok" : ""}`} disabled={ordered[product.id] === "busy"} onClick={() => restock(product)}>
                  <span>Restock</span><span>Added ✓</span>
                </button>
              </div>
            ))}
            {urgent.length === 0 && (
              <ListNote loading={products.isLoading} error={products.error} onRetry={() => products.refetch()} empty="Nothing is running low." />
            )}
          </div>
        </div>
        {dock}
      </div>
      {sheet}
    </>
  );
}
