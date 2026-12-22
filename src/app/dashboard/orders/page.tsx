import { useState } from "react";
import { toast } from "sonner";
import { ListNote } from "@/components/list-note";
import { Seg } from "@/components/seg";
import { Sparkline } from "@/components/sparkline";
import { useTenant } from "@/context/tenant-context";
import { apiFetch, useRefresh, useReport, type ReportData, type ReportRange } from "@/lib/api-hooks";
import { useMoney } from "@/lib/money";
import { useRouter } from "@/lib/navigation";

const RANGES: readonly { value: ReportRange; label: string }[] = [
  { value: "today", label: "Today" },
  { value: "week", label: "Week" },
  { value: "month", label: "Month" },
  { value: "all", label: "All" },
];

type Sale = ReportData["recentSales"][number];

const invoiceNumber = (id: string) => `INV-${id.slice(-4).toUpperCase()}`;

function saleTime(iso: string, range: ReportRange) {
  const date = new Date(iso);
  const time = date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  return range === "today" ? time : `${date.toLocaleDateString("en-IN", { day: "numeric", month: "short" })}, ${time}`;
}

export default function OrdersPage() {
  const { activeBusiness } = useTenant();
  const businessId = activeBusiness!.id;
  const router = useRouter();
  const money = useMoney();
  const refresh = useRefresh();
  const [range, setRange] = useState<ReportRange>("today");
  const [busyId, setBusyId] = useState<string | null>(null);
  const report = useReport(range);
  const sales = report.data?.recentSales ?? [];
  const count = report.data?.orderCount ?? 0;
  const trend = sales.filter((s) => s.status === "completed").map((s) => s.total).reverse();

  async function refund(sale: Sale) {
    if (!window.confirm(`Refund ${invoiceNumber(sale.id)}? The parts go back into stock.`)) return;
    setBusyId(sale.id);
    try {
      await apiFetch(businessId, `/api/v2/sales/${sale.id}/cancel`, {
        method: "POST",
        body: { reason: "Refund", idempotencyKey: `refund-${sale.id}` },
      });
      await refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not refund this invoice");
    } finally {
      setBusyId(null);
    }
  }

  function exportCsv() {
    const rows = [["Invoice", "Date", "Amount", "Status"], ...sales.map((s) => [invoiceNumber(s.id), s.created_at, s.total.toFixed(2), s.status])];
    const url = URL.createObjectURL(new Blob([rows.map((r) => r.join(",")).join("\n")], { type: "text/csv" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `sales-${range}.csv`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <div className="screen s-orders-reports">
      <div className="topbar">
        <button type="button" className="cap" onClick={() => router.push("/dashboard")}>‹ Home</button>
        <button type="button" className="cap" disabled={!sales.length} onClick={exportCsv}>Export</button>
      </div>
      <div className="body">
        <Seg options={RANGES} value={range} onChange={setRange} label="Period" />
        <div className="hero">
          <span>Revenue</span>
          <strong>{report.data ? money(Math.round(report.data.totalRevenue * 100)) : "—"}</strong>
          <Sparkline values={trend} height={64} stroke={2} label="Sales over this period" />
          <span>{count} {count === 1 ? "invoice" : "invoices"}</span>
        </div>
        {sales.length > 0 ? (
          <div className="group">
            {sales.map((sale) => {
              const refunded = sale.status !== "completed";
              return (
                <div className="row" key={sale.id}>
                  <div className="rl"><strong>{invoiceNumber(sale.id)}</strong><span>{saleTime(sale.created_at, range)}</span></div>
                  <div className="rr">
                    <b>{money(Math.round(sale.total * 100))}</b>
                    <button type="button" className={`rev${refunded ? " on" : ""}`} disabled={refunded || busyId === sale.id} onClick={() => refund(sale)}>{refunded ? "Refunded" : "Refund"}</button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <ListNote loading={report.isLoading} error={report.error} onRetry={() => report.refetch()} empty="No sales in this period." />
        )}
      </div>
    </div>
  );
}
