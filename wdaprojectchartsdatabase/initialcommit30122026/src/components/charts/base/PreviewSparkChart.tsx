'use client';

import { useMemo } from 'react';
import { max, min } from 'd3-array';
import { scaleLinear } from 'd3-scale';
import { area as d3Area, line as d3Line, curveMonotoneX } from 'd3-shape';

interface PreviewSparkChartProps {
  points: number[];
  kind: 'line' | 'bar' | 'donut' | 'area' | 'scatter';
  color: string;
  label: string;
  height?: number;
}

/**
 * Lightweight D3.js SVG chart thumbnail for cards.
 * Avoids rendering full interactive axes/tooltips/listeners inside grids
 * so browsing hundreds of charts stays fast on mobile devices.
 */
export function PreviewSparkChart({
  points,
  kind,
  color,
  label,
  height = 56,
}: PreviewSparkChartProps) {
  const width = 240;
  const padX = 6;
  const padY = 6;

  const geometry = useMemo(() => {
    if (!points.length) return null;
    const minV = Math.min(0, min(points) ?? 0);
    const maxV = max(points) ?? 1;
    const span = maxV - minV || 1;
    const x = scaleLinear().domain([0, Math.max(1, points.length - 1)]).range([padX, width - padX]);
    const y = scaleLinear().domain([minV, maxV + span * 0.08]).range([height - padY, padY]);

    const lineGen = d3Line<number>()
      .x((_, i) => x(i))
      .y((d) => y(d))
      .curve(curveMonotoneX);

    const areaGen = d3Area<number>()
      .x((_, i) => x(i))
      .y0(y(minV < 0 ? 0 : minV))
      .y1((d) => y(d))
      .curve(curveMonotoneX);

    return {
      x,
      y,
      zeroY: y(0),
      linePath: lineGen(points) ?? '',
      areaPath: areaGen(points) ?? '',
    };
  }, [points, height]);

  if (!geometry) return null;

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="h-14 w-full overflow-visible"
      role="img"
      aria-label={`${label} preview chart`}
    >
      {kind === 'bar' && (
        <g>
          {points.map((v, idx) => {
            const barW = (width - padX * 2) / points.length - 4;
            const bx = padX + idx * ((width - padX * 2) / points.length) + 2;
            const by = Math.min(geometry.y(v), geometry.zeroY);
            const bh = Math.max(2, Math.abs(geometry.zeroY - geometry.y(v)));
            return (
              <rect
                key={idx}
                x={bx}
                y={by}
                width={Math.max(4, barW)}
                height={bh}
                rx={1.5}
                fill={color}
                fillOpacity={idx === 0 ? 0.95 : 0.72}
              />
            );
          })}
        </g>
      )}

      {kind === 'scatter' && (
        <g>
          <line x1={padX} x2={width - padX} y1={height - padY} y2={height - padY} stroke="var(--chart-grid)" />
          {points.map((v, idx) => (
            <circle
              key={idx}
              cx={geometry.x(idx)}
              cy={geometry.y(v)}
              r={4 + (idx % 3) * 1.5}
              fill={color}
              fillOpacity={0.78}
            />
          ))}
        </g>
      )}

      {(kind === 'line' || kind === 'area' || kind === 'donut') && (
        <g>
          {kind === 'area' && <path d={geometry.areaPath} fill={color} fillOpacity={0.14} />}
          <path d={geometry.linePath} fill="none" stroke={color} strokeWidth={2.2} strokeLinecap="round" />
          <circle
            cx={geometry.x(points.length - 1)}
            cy={geometry.y(points[points.length - 1])}
            r={3}
            fill={color}
          />
        </g>
      )}
    </svg>
  );
}
