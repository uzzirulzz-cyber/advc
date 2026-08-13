"use client";

import { useMemo, useId } from "react";

interface SparklineProps {
  data: number[];
  width?: number;
  height?: number;
  color?: string;
  fill?: boolean;
  strokeWidth?: number;
}

export function Sparkline({
  data,
  width = 80,
  height = 24,
  color,
  fill = true,
  strokeWidth = 1.5,
}: SparklineProps) {
  const reactId = useId();
  const gradId = `spark-${reactId.replace(/:/g, "")}`;

  const { path, areaPath, stroke } = useMemo(() => {
    if (!data || data.length < 2) {
      return { path: "", areaPath: "", stroke: color || "#6b7280" };
    }
    const min = Math.min(...data);
    const max = Math.max(...data);
    const range = max - min || 1;
    const stepX = width / (data.length - 1);
    const points = data.map((v, i) => {
      const x = i * stepX;
      const y = height - ((v - min) / range) * (height - strokeWidth * 2) - strokeWidth;
      return [x, y] as const;
    });
    const d = points.map(([x, y], i) => `${i === 0 ? "M" : "L"}${x.toFixed(2)},${y.toFixed(2)}`).join(" ");
    const area = `${d} L${width},${height} L0,${height} Z`;
    const isUp = data[data.length - 1] >= data[0];
    const c = color || (isUp ? "#16c784" : "#ea3943");
    return { path: d, areaPath: area, stroke: c };
  }, [data, width, height, color, strokeWidth]);

  if (!path) {
    return <div style={{ width, height }} className="bg-muted/20 rounded animate-pulse" />;
  }

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className="overflow-visible">
      {fill && (
        <>
          <defs>
            <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={stroke} stopOpacity="0.3" />
              <stop offset="100%" stopColor={stroke} stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d={areaPath} fill={`url(#${gradId})`} />
        </>
      )}
      <path
        d={path}
        fill="none"
        stroke={stroke}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
