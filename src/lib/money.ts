import { useTenant } from "@/context/tenant-context";

const whole = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });
const exact = new Intl.NumberFormat("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** Formats an amount in minor units (paise) with the workshop's currency symbol. */
export function useMoney() {
  const symbol = useTenant().activeBusiness?.currency_symbol || "₹";
  return (minor: number) => symbol + (minor % 100 === 0 ? whole : exact).format(minor / 100);
}

/** Short form for tight spaces: 412000 → 4.12L. Takes whole currency units. */
export function compactAmount(value: number): string {
  const trim = (n: number) => String(Number(n.toFixed(2)));
  if (value >= 1e7) return `${trim(value / 1e7)}Cr`;
  if (value >= 1e5) return `${trim(value / 1e5)}L`;
  return whole.format(value);
}

/** Reads a typed amount into minor units; null when it is not a valid amount. */
export function parseMinor(text: string): number | null {
  const value = Number(text.replace(/[₹,\s]/g, ""));
  return text.trim() !== "" && Number.isFinite(value) && value >= 0 ? Math.round(value * 100) : null;
}
