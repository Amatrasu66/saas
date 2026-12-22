const KEY_ENABLED = "bhogal_gst_enabled";
const KEY_RATE = "bhogal_gst_rate";

/** Last GST settings seen on this device. The server's business settings are the source. */
export function getGstSettings(): { enabled: boolean; rate: number } {
  if (typeof window === "undefined") return { enabled: true, rate: 18 };
  return {
    enabled: localStorage.getItem(KEY_ENABLED) !== "false",
    rate: Number(localStorage.getItem(KEY_RATE) ?? 18),
  };
}

export function saveGstSettings(enabled: boolean, rate: number): void {
  localStorage.setItem(KEY_ENABLED, String(enabled));
  localStorage.setItem(KEY_RATE, String(rate));
}
