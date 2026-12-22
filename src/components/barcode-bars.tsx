const BARS = [2, -1, 3, -1, 2, -2, 1, 3, -1, 2, 2, -1, 3];

/** Decorative bar pattern; negative widths are gaps. The scannable label comes from label-svg. */
export function BarcodeBars({ count = BARS.length }: { count?: number }) {
  return (
    <div className="bars" aria-hidden="true">
      {BARS.slice(0, count).map((w, i) => (
        <span key={i} style={{ flex: Math.abs(w), background: w < 0 ? "transparent" : undefined }} />
      ))}
    </div>
  );
}
