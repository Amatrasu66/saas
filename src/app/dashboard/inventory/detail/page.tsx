import { useEffect, useState } from "react";
import { toast } from "sonner";
import { BarcodeBars } from "@/components/barcode-bars";
import { FormSheet } from "@/components/form-sheet";
import { ListNote } from "@/components/list-note";
import { Seg } from "@/components/seg";
import { useTenant } from "@/context/tenant-context";
import { apiFetch, useCatalog, useProducts, useRefresh, useSettings, type ProductRow } from "@/lib/api-hooks";
import type { BarcodeSymbology } from "@/lib/barcode/validator";
import { parseMinor } from "@/lib/money";
import { useParams, useRouter } from "@/lib/navigation";

const TABS = [
  { value: "specs", label: "Specs" },
  { value: "bikes", label: "Bikes" },
  { value: "prices", label: "Prices" },
] as const;

const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();
const wholeNumber = (text: string) => (/^\d+$/.test(text.trim()) ? Number(text) : null);

export default function ProductDetailPage() {
  const { id } = useParams() as { id?: string };
  const router = useRouter();
  const products = useProducts();
  const settings = useSettings(!id);
  const product = products.data?.find((p) => p.id === id);

  if (id ? product : !settings.isLoading) {
    return <ProductForm key={id ?? "new"} product={product} defaultMin={settings.data?.low_stock_default_threshold ?? 5} />;
  }
  return (
    <div className="screen s-product-detail">
      <div className="topbar"><button type="button" className="cap" onClick={() => router.push("/dashboard/inventory")}>‹ Stock</button></div>
      <div className="body">
        <ListNote loading={products.isLoading || !id} error={products.error} onRetry={() => products.refetch()} empty="This part no longer exists." />
      </div>
    </div>
  );
}

function ProductForm({ product, defaultMin }: { product?: ProductRow; defaultMin: number }) {
  const { activeBusiness } = useTenant();
  const businessId = activeBusiness!.id;
  const router = useRouter();
  const refresh = useRefresh();
  const catalog = useCatalog();
  const [tab, setTab] = useState<(typeof TABS)[number]["value"]>("specs");
  const [form, setForm] = useState({
    name: product?.name ?? "",
    sku: product?.sku ?? "",
    partNumber: product?.part_number ?? "",
    category: product?.category_name ?? "",
    cost: product ? String(product.cost_price_minor / 100) : "",
    sell: product ? String(product.selling_price_minor / 100) : "",
    stock: String(product?.stock_quantity ?? 0),
    min: String(product?.low_stock_threshold ?? defaultMin),
  });
  // Null until loaded, so a save cannot wipe bikes that were never read.
  const [bikes, setBikes] = useState<string[] | null>(product ? null : []);
  const [bikesFailed, setBikesFailed] = useState(false);
  const [barcode, setBarcode] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const productId = product?.id;

  useEffect(() => {
    if (!productId) return;
    let stale = false;
    apiFetch<{ data: { vehicleIds: string[] } }>(businessId, `/api/v2/products/${productId}`)
      .then((r) => { if (!stale) setBikes(r.data.vehicleIds); })
      .catch(() => { if (!stale) setBikesFailed(true); });
    apiFetch<{ data: { barcode: string }[] }>(businessId, `/api/v2/products/${productId}/barcodes`)
      .then((r) => { if (!stale) setBarcode(r.data[0]?.barcode ?? null); })
      .catch(() => {});
    return () => { stale = true; };
  }, [businessId, productId]);

  useEffect(() => {
    if (!saved) return;
    const timer = setTimeout(() => setSaved(false), 1600);
    return () => clearTimeout(timer);
  }, [saved]);

  function field(name: keyof typeof form, label: string, inputMode?: "decimal" | "numeric", list?: string) {
    return (
      <div className="field">
        <label htmlFor={`p-${name}`}>{label}</label>
        <input id={`p-${name}`} value={form[name]} inputMode={inputMode} list={list} autoComplete="off" onChange={(e) => setForm({ ...form, [name]: e.target.value })} />
      </div>
    );
  }

  async function categoryId(): Promise<string | null> {
    const name = form.category.trim();
    if (!name) return null;
    if (product?.category_id && same(name, product.category_name ?? "")) return product.category_id;
    const known = catalog.data?.categories.find((c) => same(c.name, name));
    if (known) return known.id;
    const created = await apiFetch<{ data: { id: string } }>(businessId, "/api/v2/catalog", { method: "POST", body: { kind: "category", name } });
    return created.data.id;
  }

  async function save() {
    const cost = parseMinor(form.cost || "0");
    const sell = parseMinor(form.sell);
    const stock = wholeNumber(form.stock);
    const min = wholeNumber(form.min);
    if (!form.name.trim()) {
      setTab("specs");
      return toast.error("Enter a product name");
    }
    if (cost === null || sell === null || stock === null || min === null) {
      setTab("prices");
      return toast.error(sell === null ? "Enter a sell price" : "Prices and stock must be zero or more");
    }
    setSaving(true);
    try {
      const body = {
        name: form.name.trim(),
        sku: form.sku.trim() || null,
        partNumber: form.partNumber.trim() || null,
        categoryId: await categoryId(),
        costPriceMinor: cost,
        sellingPriceMinor: sell,
        lowStockThreshold: min,
        ...(bikes && { vehicleIds: bikes }),
      };
      if (!product) {
        const created = await apiFetch<{ id: string }>(businessId, "/api/v2/products", { method: "POST", body: { ...body, stockQuantity: stock } });
        await refresh();
        toast.success("Part added");
        router.replace(`/dashboard/inventory/${created.id}`);
        return;
      }
      await apiFetch(businessId, `/api/v2/products/${product.id}`, { method: "PATCH", body });
      const delta = stock - product.stock_quantity;
      if (delta !== 0) {
        await apiFetch(businessId, "/api/v2/inventory/adjust", {
          method: "POST",
          body: { productId: product.id, quantityDelta: delta, type: "adjustment", notes: "Edited on product page", idempotencyKey: crypto.randomUUID() },
        });
      }
      await refresh();
      setSaved(true);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not save. Try again.");
    } finally {
      setSaving(false);
    }
  }

  async function print() {
    if (!product) return;
    // Opened before any await, or the browser blocks it as a pop-up.
    const win = window.open("", "_blank", "width=420,height=320");
    if (!win) return toast.error("Allow pop-ups to print labels");
    try {
      const path = `/api/v2/products/${product.id}/barcodes`;
      type Barcode = { barcode: string; symbology: BarcodeSymbology };
      const label =
        (await apiFetch<{ data: Barcode[] }>(businessId, path)).data[0] ??
        (await apiFetch<{ data: Barcode }>(businessId, path, { method: "POST", body: { mode: "generate", setPrimary: true } })).data;
      setBarcode(label.barcode);
      const { generateBarcodeLabelSvg } = await import("@/lib/barcode/label-svg");
      win.document.body.innerHTML = generateBarcodeLabelSvg({ barcode: label.barcode, productName: product.name, symbology: label.symbology });
      win.document.title = "Label";
      win.onafterprint = () => win.close();
      win.focus();
      win.print();
    } catch (error) {
      win.close();
      toast.error(error instanceof Error ? error.message : "Could not make the label");
    }
  }

  async function addBike({ company, model }: Record<string, string>) {
    const create = async (body: object) =>
      (await apiFetch<{ data: { id: string } }>(businessId, "/api/v2/catalog", { method: "POST", body })).data.id;
    const companyId = catalog.data?.companies.find((c) => same(c.name, company))?.id ?? (await create({ kind: "company", name: company }));
    const vehicleId =
      catalog.data?.vehicles.find((v) => v.company_id === companyId && same(v.model_name, model))?.id ??
      (await create({ kind: "vehicle", companyId, modelName: model }));
    await catalog.refetch();
    setBikes((current) => [...new Set([...(current ?? []), vehicleId])]);
  }

  const bikeName = (vehicleId: string) => catalog.data?.vehicles.find((v) => v.id === vehicleId)?.model_name ?? "Bike";

  return (
    <>
      <div className="screen s-product-detail">
        <div className="topbar"><button type="button" className="cap" onClick={() => router.push("/dashboard/inventory")}>‹ Stock</button></div>
        <div className="body">
          <div className="bc"><BarcodeBars /><em>{barcode || form.sku || "No barcode yet"}</em></div>
          <Seg options={TABS} value={tab} onChange={setTab} label="Product details" />
          {tab === "specs" && (
            <div className="card">
              {field("name", "Product name")}
              <div className="two">{field("sku", "SKU")}{field("partNumber", "Part No.")}</div>
              {field("category", "Category", undefined, "p-categories")}
              <datalist id="p-categories">{catalog.data?.categories.map((c) => <option key={c.id} value={c.name} />)}</datalist>
            </div>
          )}
          {tab === "bikes" && (
            <div className="card">
              {bikes ? (
                <div className="chips">
                  {bikes.map((vehicleId) => (
                    <button key={vehicleId} type="button" className="plain" aria-label={`Remove ${bikeName(vehicleId)}`} onClick={() => setBikes(bikes.filter((b) => b !== vehicleId))}>
                      <span className="chip" style={{ display: "block" }}>{bikeName(vehicleId)}</span>
                    </button>
                  ))}
                  <button type="button" className="plain" onClick={() => setAdding(true)}><span className="chip add" style={{ display: "block" }}>+ Add bike</span></button>
                </div>
              ) : (
                <p className="note">{bikesFailed ? "Could not load the bikes. Connect and reopen this part." : "Loading…"}</p>
              )}
            </div>
          )}
          {tab === "prices" && (
            <div className="card">
              <div className="two">{field("cost", "Cost", "decimal")}{field("sell", "Sell", "decimal")}</div>
              <div className="two">{field("stock", "Stock", "numeric")}{field("min", "Min limit", "numeric")}</div>
            </div>
          )}
        </div>
        <div className="foot">
          <button type="button" className="sec" disabled={!product} onClick={print}>Print</button>
          <button type="button" className={`pri${saved ? " saved" : ""}`} disabled={saving} onClick={save}>
            <span aria-hidden={saved}>{saving ? "Saving…" : "Save changes"}</span><span aria-hidden={!saved}>Saved ✓</span>
          </button>
        </div>
      </div>
      <FormSheet
        open={adding}
        onClose={() => setAdding(false)}
        title="Add bike"
        submitLabel="Add bike"
        onSubmit={addBike}
        fields={[
          { name: "company", label: "Company", placeholder: "Royal Enfield", required: true, options: catalog.data?.companies.map((c) => c.name) },
          { name: "model", label: "Model", placeholder: "Classic 350", required: true, options: [...new Set(catalog.data?.vehicles.map((v) => v.model_name))] },
        ]}
      />
    </>
  );
}
