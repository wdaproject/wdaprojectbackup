'use client';

import { useMemo, useState, type RefObject } from 'react';
import { arc as d3Arc, pie as d3Pie, type PieArcDatum } from 'd3-shape';
import { CHART_PALETTE } from '@/config/brand';
import { useContainerWidth } from '@/hooks/useContainerWidth';
import type { CategoryBarDatum } from '@/lib/types';
import { formatByUnit } from '@/lib/utilities/format';

interface DonutChartProps {
  items: CategoryBarDatum[];
  unit: string;
  height?: number;
  regionFilter?: string;
  ariaLabel?: string;
  svgRef?: RefObject<SVGSVGElement | null>;
}

export function DonutChart({
  items,
  unit,
  height = 310,
  regionFilter = 'all',
  ariaLabel = 'Interactive D3 donut chart',
  svgRef,
}: DonutChartProps) {
  const { ref, width } = useContainerWidth(560);
  const [hovered, setHovered] = useState<CategoryBarDatum | null>(null);

  const visibleItems = useMemo(
    () =>
      regionFilter === 'all'
        ? items
        : items.filter((d) => !d.region || d.region === regionFilter),
    [items, regionFilter],
  );

  const total = useMemo(() => visibleItems.reduce((sum, d) => sum + d.value, 0), [visibleItems]);
  const size = Math.min(height, Math.max(210, width < 400 ? width - 24 : height));
  const outerR = size * 0.43;
  const innerR = outerR * 0.62;

  const arcs = useMemo(() => {
    const pieGen = d3Pie<CategoryBarDatum>()
      .value((d) => d.value)
      .sort(null)
      .padAngle(0.014);
    const arcGen = d3Arc<PieArcDatum<CategoryBarDatum>>()
      .innerRadius(innerR)
      .outerRadius(outerR)
      .cornerRadius(2);
    return pieGen(visibleItems).map((p, idx) => ({
      datum: p.data,
      path: arcGen(p) ?? '',
      color: p.data.color ?? CHART_PALETTE[idx % CHART_PALETTE.length],
    }));
  }, [visibleItems, innerR, outerR]);

  return (
    <div ref={ref} className="flex flex-col items-center gap-6 sm:flex-row sm:justify-center">
      <svg
        ref={svgRef}
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        role="img"
        aria-label={ariaLabel}
        className="block shrink-0 select-none"
      >
        <g transform={`translate(${size / 2},${size / 2})`}>
          {arcs.map((a) => {
            const active = hovered?.id === a.datum.id;
            return (
              <path
                key={a.datum.id}
                d={a.path}
                fill={a.color}
                fillOpacity={hovered && !active ? 0.42 : 0.94}
                onMouseEnter={() => setHovered(a.datum)}
                onMouseLeave={() => setHovered(null)}
              />
            );
          })}
          <text y={-8} textAnchor="middle" fontSize="11" fill="var(--ink-muted)">
            {hovered ? hovered.label : 'Total'}
          </text>
          <text
            y={14}
            textAnchor="middle"
            fontSize="18"
            fontWeight={700}
            fill="var(--ink)"
            className="tabular-nums"
          >
            {hovered ? formatByUnit(hovered.value, unit) : formatByUnit(total, unit)}
          </text>
          <text y={32} textAnchor="middle" fontSize="10" fill="var(--ink-subtle)" className="tabular-nums">
            {hovered && total > 0 ? `${((hovered.value / total) * 100).toFixed(1)}% share` : unit}
          </text>
        </g>
      </svg>

      <ul className="w-full max-w-xs space-y-1.5 text-xs">
        {arcs.map((a) => {
          const share = total > 0 ? (a.datum.value / total) * 100 : 0;
          return (
            <li
              key={a.datum.id}
              onMouseEnter={() => setHovered(a.datum)}
              onMouseLeave={() => setHovered(null)}
              className="flex cursor-pointer items-center justify-between gap-3 rounded px-2 py-1"
              style={{
                backgroundColor: hovered?.id === a.datum.id ? 'var(--bg-subtle)' : 'transparent',
              }}
            >
              <span className="inline-flex items-center gap-2" style={{ color: 'var(--ink-secondary)' }}>
                <span className="h-2.5 w-2.5 shrink-0 rounded-xs" style={{ backgroundColor: a.color }} />
                <span>{a.datum.label}</span>
              </span>
              <span className="font-mono font-semibold tabular-nums" style={{ color: 'var(--ink)' }}>
                {share.toFixed(1)}%
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
