import { useCallback } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useTenant } from "@/context/tenant-context";
import { getGstSettings, saveGstSettings } from "@/lib/gst-config";
import { getLocalProducts } from "@/lib/offline/operations";

export interface ProductRow {
  id: string;
  name: string;
  sku: string | null;
  part_number: string | null;
  category_id: string | null;
  category_name: string | null;
  cost_price_minor: number;
  selling_price_minor: number;
  stock_quantity: number;
  low_stock_threshold: number;
}

export interface DashboardData {
  todaySales: number;
  yesterdaySales: number;
  monthRevenue: number;
  lowStockCount: number;
  allSales: { id: string; total: number; date: string }[];
}

export interface SupplierRow {
  id: string;
  name: string;
  contact_person: string | null;
  phone: string | null;
  city: string | null;
}

export interface CustomerRow {
  id: string;
  name: string;
  phone: string | null;
  vehiclesCsv?: string | null;
}

export interface StockMovementRow {
  id: string;
  type: string;
  quantity: number;
  notes: string | null;
  created_at: string;
  product_name: string | null;
  product_sku: string | null;
}

export interface JobRow {
  id: string;
  status: "pending" | "in_progress" | "completed" | "cancelled";
  notes: string | null;
  scheduled_at: string | null;
  created_at: string;
  customer_name: string | null;
  vehicle_model: string | null;
}

export interface PurchaseOrderRow {
  id: string;
  order_number: string;
  status: string;
  notes: string | null;
  created_at: string;
}

export interface CatalogData {
  categories: { id: string; name: string }[];
  companies: { id: string; name: string }[];
  vehicles: { id: string; company_id: string; model_name: string; year_optional: string | null; company_name?: string | null }[];
}

export type ReportRange = "today" | "week" | "month" | "all";

export interface ReportData {
  totalRevenue: number;
  orderCount: number;
  recentSales: { id: string; total: number; status: string; created_at: string }[];
}

export interface SettingsData {
  business_name: string;
  gst_enabled: number;
  default_tax_rate_bps: number;
  low_stock_default_threshold: number;
}

/** Call the API for one business. Throws an Error carrying the server's message. */
export async function apiFetch<T>(
  businessId: string,
  path: string,
  options: { method?: string; body?: unknown } = {},
): Promise<T> {
  const res = await fetch(path, {
    method: options.method ?? "GET",
    cache: "no-store",
    headers: { "x-business-id": businessId, "Content-Type": "application/json" },
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
  });
  const json = (await res.json().catch(() => null)) as (T & { error?: string }) | null;
  if (!res.ok) throw new Error(json?.error ?? `Request failed (${res.status})`);
  return json as T;
}

/** Query scoped to the active business, so switching workshops never shows the old one's data. */
function useBusinessQuery<T>(key: string[], load: (businessId: string) => Promise<T>, enabled = true) {
  const { activeBusiness } = useTenant();
  return useQuery<T, Error>({
    queryKey: [activeBusiness?.id, ...key],
    queryFn: () => load(activeBusiness!.id),
    enabled: enabled && !!activeBusiness,
    staleTime: 30_000,
    // "always": requests also run offline, so a failure shows instead of an endless "Loading…".
    networkMode: "always",
  });
}

const list = <T,>(path: string) => async (businessId: string) =>
  (await apiFetch<{ data: T[] }>(businessId, path)).data ?? [];

/** Marks everything loaded for the active business as out of date. Call after a write. */
export function useRefresh() {
  const { activeBusiness } = useTenant();
  const queryClient = useQueryClient();
  const id = activeBusiness?.id;
  return useCallback(() => queryClient.invalidateQueries({ queryKey: [id] }), [queryClient, id]);
}

async function loadAllProducts(businessId: string): Promise<ProductRow[]> {
  if (!navigator.onLine) {
    return (await getLocalProducts(businessId)).map((p) => ({
      id: p.id,
      name: p.name,
      sku: p.sku,
      part_number: null,
      category_id: null,
      category_name: null,
      cost_price_minor: 0,
      selling_price_minor: p.sellingPriceMinor,
      stock_quantity: p.stockQuantity,
      low_stock_threshold: 0,
    }));
  }
  const rows: ProductRow[] = [];
  let cursor: string | undefined;
  do {
    const query = new URLSearchParams({ limit: "200", ...(cursor && { cursor }) });
    const page = await apiFetch<{ data: ProductRow[]; nextCursor?: string; hasMore: boolean }>(
      businessId,
      `/api/v2/products?${query}`,
    );
    rows.push(...page.data);
    cursor = page.hasMore ? page.nextCursor : undefined;
  } while (cursor);
  return rows.sort((a, b) => a.name.localeCompare(b.name));
}

export const useProducts = () => useBusinessQuery(["products"], loadAllProducts);
export const useDashboardData = () =>
  useBusinessQuery(["dashboard"], async (id) => (await apiFetch<{ data: DashboardData }>(id, "/api/dashboard")).data);
export const useSuppliers = (enabled = true) =>
  useBusinessQuery(["suppliers"], list<SupplierRow>("/api/v2/suppliers"), enabled);
export const useCustomers = (enabled = true) =>
  useBusinessQuery(["customers"], list<CustomerRow>("/api/v2/customers"), enabled);
export const useStockMovements = () => useBusinessQuery(["stock"], list<StockMovementRow>("/api/v2/stock"));
export const useJobs = () => useBusinessQuery(["jobs"], list<JobRow>("/api/v2/appointments"));
export const usePurchaseOrders = (enabled = true) =>
  useBusinessQuery(["purchase-orders"], list<PurchaseOrderRow>("/api/v2/purchase-orders"), enabled);
export const useReport = (range: ReportRange, enabled = true) =>
  useBusinessQuery(
    ["reports", range],
    async (id) => (await apiFetch<{ data: ReportData }>(id, `/api/v2/reports?range=${range}`)).data,
    enabled,
  );

export const useCatalog = () =>
  useBusinessQuery(["catalog"], async (id): Promise<CatalogData> => {
    const json = await apiFetch<Partial<CatalogData>>(id, "/api/v2/catalog");
    return { categories: json.categories ?? [], companies: json.companies ?? [], vehicles: json.vehicles ?? [] };
  });

export const useSettings = (enabled = true) =>
  useBusinessQuery(
    ["settings"],
    async (id) => {
      const { data } = await apiFetch<{ data: SettingsData | null }>(id, "/api/settings");
      // Kept on the device so the till still knows the rate when it is offline.
      if (data) saveGstSettings(data.gst_enabled === 1, data.default_tax_rate_bps / 100);
      return data;
    },
    enabled,
  );

/** GST rate of the active business in basis points; 0 when GST invoicing is off. */
export function useGstRateBps(): number {
  const { data } = useSettings();
  // No settings row: the server charges no GST.
  if (data === null) return 0;
  if (data) return data.gst_enabled ? data.default_tax_rate_bps : 0;
  const saved = getGstSettings();
  return saved.enabled ? Math.round(saved.rate * 100) : 0;
}
