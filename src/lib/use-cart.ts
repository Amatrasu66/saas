import { useState, useSyncExternalStore } from "react";
import { toast } from "sonner";
import { apiFetch, useGstRateBps, useRefresh } from "@/lib/api-hooks";
import { queueOfflineSale } from "@/lib/offline/operations";
import { useTenant } from "@/context/tenant-context";

export interface CartLine {
  productId: string;
  name: string;
  unitPriceMinor: number;
  stock: number;
  quantity: number;
}

interface Cart {
  businessId?: string;
  lines: CartLine[];
  gstOn: boolean;
}

// One cart for billing and the scanner, so moving between them keeps the items.
const EMPTY: Cart = { lines: [], gstOn: true };
let cart = EMPTY;
const listeners = new Set<() => void>();

function setCart(next: Cart) {
  cart = next;
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

export function useCart() {
  const { user, activeBusiness } = useTenant();
  const businessId = activeBusiness?.id;
  const stored = useSyncExternalStore(subscribe, () => cart, () => EMPTY);
  const { lines, gstOn } = stored.businessId === businessId ? stored : EMPTY;
  const rateBps = useGstRateBps();
  const refresh = useRefresh();
  const [status, setStatus] = useState<"idle" | "paying" | "done">("idle");

  const gstBps = gstOn ? rateBps : 0;
  const netMinor = lines.reduce((sum, l) => sum + l.unitPriceMinor * l.quantity, 0);
  const totalMinor = netMinor + Math.round((netMinor * gstBps) / 10000);
  const count = lines.reduce((sum, l) => sum + l.quantity, 0);

  /** Changes a product's quantity, held between 0 and its stock. Returns false at the stock limit. */
  function add(product: Omit<CartLine, "quantity">, delta = 1): boolean {
    const current = cart.businessId === businessId ? cart : { ...EMPTY, businessId };
    const had = current.lines.find((l) => l.productId === product.productId)?.quantity ?? 0;
    const quantity = Math.max(0, had + delta);
    if (delta > 0 && quantity > product.stock) {
      toast.error(product.stock > 0 ? `Only ${product.stock} of ${product.name} left` : `${product.name} is out of stock`);
      return false;
    }
    const line = { ...product, quantity };
    const next = had
      ? current.lines.map((l) => (l.productId === product.productId ? line : l))
      : [...current.lines, line];
    setCart({ ...current, lines: next.filter((l) => l.quantity > 0) });
    return true;
  }

  function toggleGst() {
    setCart({ businessId, lines, gstOn: !gstOn });
  }

  async function charge() {
    if (!businessId || !user || !lines.length || status !== "idle") return;
    setStatus("paying");
    const idempotencyKey = crypto.randomUUID();
    const items = lines.map(({ productId, quantity, unitPriceMinor }) => ({ productId, quantity, unitPriceMinor }));
    const queue = () =>
      queueOfflineSale({ businessId, userId: user.id, items, gstRateBps: gstBps || undefined, idempotencyKey });
    try {
      if (navigator.onLine) {
        try {
          await apiFetch(businessId, "/api/v2/sales", {
            method: "POST",
            body: {
              items: items.map(({ productId, quantity }) => ({ productId, quantity })),
              idempotencyKey,
              applyGst: gstBps > 0,
            },
          });
        } catch (error) {
          // fetch throws TypeError only when no answer arrived; the shared key keeps the retry safe.
          if (!(error instanceof TypeError)) throw error;
          await queue();
          toast("No connection. Sale saved and will sync later.");
        }
      } else {
        await queue();
        toast("Offline. Sale saved and will sync later.");
      }
      setCart({ ...EMPTY, businessId });
      setStatus("done");
      refresh();
      setTimeout(() => setStatus("idle"), 1100);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not complete the sale");
      setStatus("idle");
    }
  }

  return { lines, count, totalMinor, gstOn, rateBps, status, add, toggleGst, charge };
}
