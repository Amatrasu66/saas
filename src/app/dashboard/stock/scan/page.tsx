import { useEffect, useEffectEvent, useRef, useState } from "react";
import { toast } from "sonner";
import { BarcodeBars } from "@/components/barcode-bars";
import { useTenant } from "@/context/tenant-context";
import { apiFetch, useProducts } from "@/lib/api-hooks";
import { attachKeyboardScanner, startCameraScanner } from "@/lib/barcode/scanner";
import { useMoney } from "@/lib/money";
import { useRouter } from "@/lib/navigation";
import { lookupLocalBarcode } from "@/lib/offline/operations";
import { useCart } from "@/lib/use-cart";

interface FoundProduct {
  id: string;
  name: string;
  selling_price_minor: number;
  stock_quantity: number;
}

export default function ScannerPage() {
  const router = useRouter();
  const money = useMoney();
  const { activeBusiness } = useTenant();
  const products = useProducts();
  const cart = useCart();
  const video = useRef<HTMLVideoElement>(null);
  const [noCamera, setNoCamera] = useState(false);
  const [live, setLive] = useState(false);
  const [torch, setTorch] = useState(false);
  const [code, setCode] = useState("");

  async function find(value: string): Promise<FoundProduct | null> {
    if (!activeBusiness) return null;
    const bySku = products.data?.find((p) => p.sku?.toLowerCase() === value.toLowerCase());
    if (bySku) return bySku;
    const local = await lookupLocalBarcode(activeBusiness.id, value).catch(() => null);
    if (local) {
      // The product list is fresher than the offline copy.
      return products.data?.find((p) => p.id === local.id)
        ?? { id: local.id, name: local.name, selling_price_minor: local.sellingPriceMinor, stock_quantity: local.stockQuantity };
    }
    const response = await fetch(`/api/v2/barcodes/lookup?code=${encodeURIComponent(value)}`, { headers: { "x-business-id": activeBusiness.id } });
    if (response.status === 404) return null;
    if (!response.ok) throw new Error("Could not look up that code");
    return ((await response.json()) as { data: FoundProduct }).data;
  }

  async function addCode(raw: string): Promise<boolean> {
    const value = raw.trim();
    if (!value) return false;
    try {
      const product = await find(value);
      if (!product) {
        toast.error(`No part has the code ${value}`, { action: { label: "Add part", onClick: () => router.push("/dashboard/inventory/new") } });
        return false;
      }
      const added = cart.add({ productId: product.id, name: product.name, unitPriceMinor: product.selling_price_minor, stock: product.stock_quantity });
      if (added) navigator.vibrate?.(40);
      return added;
    } catch (error) {
      toast.error(navigator.onLine && error instanceof Error ? error.message : "You are offline and that code is not saved on this device");
      return false;
    }
  }

  const onScan = useEffectEvent((value: string) => void addCode(value));

  useEffect(() => {
    const detach = attachKeyboardScanner((value) => {
      if (!(document.activeElement instanceof HTMLInputElement)) onScan(value);
    });
    let stopped = false;
    let stop: (() => void) | undefined;
    if (video.current) {
      startCameraScanner(video.current, (value) => onScan(value))
        .then((end) => {
          if (stopped) return end();
          stop = end;
          setLive(true);
        })
        .catch(() => {
          if (!stopped) setNoCamera(true);
        });
    }
    return () => {
      stopped = true;
      stop?.();
      detach();
    };
  }, []);

  async function toggleTorch() {
    const track = (video.current?.srcObject as MediaStream | null)?.getVideoTracks()[0];
    const capabilities = track?.getCapabilities?.() as { torch?: boolean } | undefined;
    if (!track || !capabilities?.torch) {
      toast.error("This camera has no torch");
      return;
    }
    try {
      await track.applyConstraints({ advanced: [{ torch: !torch } as MediaTrackConstraintSet] });
      setTorch(!torch);
    } catch {
      toast.error("Could not switch the torch");
    }
  }

  async function submitCode(event: React.FormEvent) {
    event.preventDefault();
    if (await addCode(code)) setCode("");
  }

  return (
    <div className="screen s-scanner">
      <div className="topbar">
        <button type="button" className="cap" onClick={() => router.push("/dashboard/sale")}>‹ Close</button>
        <button type="button" className="cap" aria-pressed={torch} onClick={toggleTorch}>Torch {torch ? "On" : "Off"}</button>
      </div>
      <div className="cam-card">
        <video ref={video} muted playsInline aria-label="Camera view" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: live ? 1 : 0 }} />
        <div className="reticle">
          <i className="tl" /><i className="tr" /><i className="bl" /><i className="br" />
          {!live && <div className="sticker"><BarcodeBars count={10} /><em>{noCamera ? "No camera, type the code" : "Scan a barcode"}</em></div>}
          <div className="laser" />
        </div>
      </div>
      <form className="manual" onSubmit={submitCode}>
        <input value={code} placeholder="Enter barcode or SKU…" aria-label="Barcode or SKU" autoComplete="off" onChange={(e) => setCode(e.target.value)} />
        <button type="submit">Add</button>
      </form>
      <div className="cart-sec">
        <span className="sec-lbl">Scanned cart · {cart.count} {cart.count === 1 ? "item" : "items"}</span>
        {cart.lines.length > 0 ? (
          <div className="group">
            {cart.lines.map(({ quantity, ...line }) => (
              <div className="row" key={line.productId}>
                <div><strong>{line.name}</strong><span>{money(line.unitPriceMinor)} each</span></div>
                <div className="qty">
                  <button type="button" aria-label={`Remove one ${line.name}`} onClick={() => cart.add(line, -1)}>−</button>
                  <span>{quantity}</span>
                  <button type="button" aria-label={`Add one ${line.name}`} onClick={() => cart.add(line, 1)}>+</button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="note">Scanned parts show up here.</p>
        )}
      </div>
      <div className="foot">
        <div className="tot"><span>Total{cart.gstOn ? " incl. GST" : ""}</span><strong>{money(cart.totalMinor)}</strong></div>
        <button type="button" className="pay" disabled={!cart.count || cart.status !== "idle"} onClick={() => cart.charge()}>
          {cart.status === "done" ? "Paid ✓" : "Charge"}
        </button>
      </div>
    </div>
  );
}
