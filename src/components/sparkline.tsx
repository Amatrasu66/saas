import { useId } from "react";

interface SparklineProps {
  /** One value per evenly spaced step, left to right. */
  values: number[];
  height: number;
  stroke: number;
  grid?: boolean;
  dot?: boolean;
  label: string;
}

const WIDTH = 320;

export function Sparkline({ values, height, stroke, grid, dot, label }: SparklineProps) {
  const gradient = useId();
  const series = values.length > 1 ? values : [0, 0];
  const top = 12;
  const bottom = height - 10;
  const max = Math.max(...series, 0);
  const points = series.map((value, i) => ({
    x: (i / (series.length - 1)) * WIDTH,
    y: max > 0 ? bottom - (value / max) * (bottom - top) : bottom,
  }));
  const last = points[points.length - 1];
  const line = points.reduce((path, point, i) => {
    if (i === 0) return `M${point.x} ${point.y}`;
    const previous = points[i - 1];
    const middle = (previous.x + point.x) / 2;
    return `${path} C${middle} ${previous.y}, ${middle} ${point.y}, ${point.x} ${point.y}`;
  }, "");

  return (
    <svg viewBox={`0 0 ${WIDTH} ${height}`} preserveAspectRatio="none" role="img" aria-label={label}>
      <defs>
        <linearGradient id={gradient} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#3074fe" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#3074fe" stopOpacity="0" />
        </linearGradient>
      </defs>
      {grid && <line x1="0" y1={height / 2} x2={WIDTH} y2={height / 2} stroke="rgba(0,0,0,0.05)" strokeDasharray="3 4" />}
      <path d={`${line} L${WIDTH} ${height} L0 ${height} Z`} fill={`url(#${gradient})`} />
      <path d={line} fill="none" stroke="#3074fe" strokeWidth={stroke} strokeLinecap="round" />
      {dot && <circle cx={last.x - 6} cy={last.y} r="4" fill="#3074fe" stroke="#fff" strokeWidth="2" />}
    </svg>
  );
}
