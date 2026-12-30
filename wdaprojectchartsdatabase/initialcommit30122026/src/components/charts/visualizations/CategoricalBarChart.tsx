'use client';

import { useMemo, useState, type RefObject } from 'react';
import { max } from 'd3-array';
import { scaleBand, scaleLinear } from 'd3-scale';
import { ChartLegend } from '@/components/charts/legends/ChartLegend';
import { ChartTooltip } from '@/components/charts/tooltips/ChartTooltip';
import { CHART_PALETTE } from '@/config/brand';
import { useContainerWidth } from '@/hooks/useContainerWidth';
import type { CategoryBarDatum, ChartTypeId } from '@/lib/types';
import { formatByUnit } from '@/lib/utilities/format';

interface CategoricalBarChartProps {
  items: CategoryBarDatum[];
  groups?: string[];
  groupedItems?: Array<{
    category: string;
    region?: string;
    values: Record<string, number>;
  }>;
  chartType: ChartTypeId;
  unit: string;
  height?: number;
  regionFilter?: string;
  ariaLabel?: string;
  svgRef?: RefObject<SVGSVGElement | null>;
}

export function CategoricalBarChart({
  items,
  groups,
  groupedItems,
  chartType,
  unit,
  height = 340,
  regionFilter = 'all',
  ariaLabel = 'Interactive D3 bar chart',
  svgRef,
}: CategoricalBarChartProps) {
  const { ref, width } = useContainerWidth(720);
  const [hoverInfo, setHoverInfo] = useState<{
    title: string;
    rows: Array<{ label: string; value: string; color: string }>;
    x: number;
    y: number;
  } | null>(null);

  const isHorizontal = chartType === 'horizontal-bar';
  const isGrouped = chartType === 'grouped-bar' && Boolean(groups?.length && groupedItems?.length);
  const isStacked = chartType === 'stacked-bar' && Boolean(groups?.length && groupedItems?.length);
  const isMobile = width < 480;

  const filteredItems = useMemo(() => {
    const base =
      regionFilter === 'all'
        ? items
        : items.filter((d) => !d.region || d.region === regionFilter);
    return [...base].sort((a, b) => b.value - a.value);
  }, [items, regionFilter]);

  const filteredGrouped = useMemo(() => {
    if (!groupedItems) return [];
    return regionFilter === 'all'
      ? groupedItems
      : groupedItems.filter((d) => !d.region || d.region === regionFilter);
  }, [groupedItems, regionFilter]);

  const margin = useMemo(
    () =>
      isHorizontal
        ? { top: 14, right: isMobile ? 54 : 68, bottom: 28, left: isMobile ? 96 : 122 }
        : { top: 16, right: 16, bottom: isMobile ? 60 : 48, left: isMobile ? 46 : 58 },
    [isHorizontal, isMobile],
  );

  const innerW = Math.max(120, width - margin.left - margin.right);
  const innerH = Math.max(180, height - margin.top - margin.bottom);

  // Horizontal or vertical simple bar
  if (!isGrouped && !isStacked) {
    const maxVal = max(filteredItems, (d) => d.value) ?? 10;
    if (isHorizontal) {
      const yScale = scaleBand()
        .domain(filteredItems.map((d) => d.label))
        .range([0, innerH])
        .padding(0.28);
      const xScale = scaleLinear().domain([0, maxVal * 1.12]).nice(4).range([0, innerW]);

      return (
        <div ref={ref} className="relative w-full">
          <svg
            ref={svgRef}
            width={width}
            height={height}
            viewBox={`0 0 ${width} ${height}`}
            role="img"
            aria-label={ariaLabel}
            className="block w-full select-none"
          >
            <g transform={`translate(${margin.left},${margin.top})`}>
              {xScale.ticks(isMobile ? 3 : 5).map((t) => (
                <g key={t} transform={`translate(${xScale(t)},0)`}>
                  <line y2={innerH} stroke="var(--chart-grid)" />
                  <text y={innerH + 18} textAnchor="middle" fontSize="11" fill="var(--chart-text)" className="tabular-nums">
                    {formatByUnit(t, unit)}
                  </text>
                </g>
              ))}
              {filteredItems.map((d, idx) => {
                const bw = Math.max(2, xScale(d.value));
                const by = yScale(d.label) ?? 0;
                const bh = yScale.bandwidth();
                const color = d.color ?? CHART_PALETTE[idx % CHART_PALETTE.length];
                return (
                  <g
                    key={d.id}
                    onMouseEnter={(e) => {
                      const rect = ref.current?.getBoundingClientRect();
                      setHoverInfo({
                        title: d.label,
                        rows: [{ label: unit, value: formatByUnit(d.value, unit), color }],
                        x: rect ? e.clientX - rect.left : margin.left + bw,
                        y: margin.top + by + bh / 2,
                      });
                    }}
                    onMouseLeave={() => setHoverInfo(null)}
                  >
                    <text x={-10} y={by + bh / 2} dy="0.35em" textAnchor="end" fontSize="12" fill="var(--ink-secondary)">
                      {d.label}
                    </text>
                    <rect x={0} y={by} width={bw} height={bh} rx={3} fill={color} fillOpacity={0.9} />
                    <text
                      x={bw + 6}
                      y={by + bh / 2}
                      dy="0.35em"
                      fontSize="11"
                      fontWeight={600}
                      fill="var(--ink)"
                      className="tabular-nums"
                    >
                      {formatByUnit(d.value, unit)}
                    </text>
                  </g>
                );
              })}
            </g>
          </svg>
          <ChartTooltip
            visible={Boolean(hoverInfo)}
            x={hoverInfo?.x ?? 0}
            y={hoverInfo?.y ?? 0}
            containerWidth={width}
            title={hoverInfo?.title}
          >
            {hoverInfo?.rows.map((r) => (
              <div key={r.label} className="font-semibold">
                {r.value}
              </div>
            ))}
          </ChartTooltip>
        </div>
      );
    }

    const xScale = scaleBand()
      .domain(filteredItems.map((d) => d.label))
      .range([0, innerW])
      .padding(0.28);
    const yScale = scaleLinear().domain([0, maxVal * 1.12]).nice(5).range([innerH, 0]);

    return (
      <div ref={ref} className="relative w-full">
        <svg
          ref={svgRef}
          width={width}
          height={height}
          viewBox={`0 0 ${width} ${height}`}
          role="img"
          aria-label={ariaLabel}
          className="block w-full select-none"
        >
          <g transform={`translate(${margin.left},${margin.top})`}>
            {yScale.ticks(5).map((t) => (
              <g key={t} transform={`translate(0,${yScale(t)})`}>
                <line x2={innerW} stroke="var(--chart-grid)" />
                <text x={-8} dy="0.32em" textAnchor="end" fontSize="11" fill="var(--chart-text)" className="tabular-nums">
                  {formatByUnit(t, unit)}
                </text>
              </g>
            ))}
            <line x1={0} x2={innerW} y1={innerH} y2={innerH} stroke="var(--chart-axis)" />
            {filteredItems.map((d, idx) => {
              const bx = xScale(d.label) ?? 0;
              const bw = xScale.bandwidth();
              const by = yScale(d.value);
              const bh = Math.max(2, innerH - by);
              const color = d.color ?? CHART_PALETTE[idx % CHART_PALETTE.length];
              return (
                <g
                  key={d.id}
                  onMouseEnter={() =>
                    setHoverInfo({
                      title: d.label,
                      rows: [{ label: unit, value: formatByUnit(d.value, unit), color }],
                      x: margin.left + bx + bw / 2,
                      y: margin.top + by,
                    })
                  }
                  onMouseLeave={() => setHoverInfo(null)}
                >
                  <rect x={bx} y={by} width={bw} height={bh} rx={3} fill={color} fillOpacity={0.9} />
                  <text
                    x={bx + bw / 2}
                    y={innerH + 16}
                    textAnchor={isMobile ? 'end' : 'middle'}
                    transform={isMobile ? `rotate(-30 ${bx + bw / 2} ${innerH + 16})` : undefined}
                    fontSize="11"
                    fill="var(--ink-secondary)"
                  >
                    {d.label}
                  </text>
                </g>
              );
            })}
          </g>
        </svg>
        <ChartTooltip
          visible={Boolean(hoverInfo)}
          x={hoverInfo?.x ?? 0}
          y={hoverInfo?.y ?? 0}
          containerWidth={width}
          title={hoverInfo?.title}
        >
          {hoverInfo?.rows.map((r) => (
            <div key={r.label} className="font-semibold">
              {r.value}
            </div>
          ))}
        </ChartTooltip>
      </div>
    );
  }

  // Grouped or Stacked bar chart
  const activeGroups = groups ?? [];
  const x0 = scaleBand()
    .domain(filteredGrouped.map((d) => d.category))
    .range([0, innerW])
    .padding(0.24);
  const x1 = scaleBand()
    .domain(activeGroups)
    .range([0, x0.bandwidth()])
    .padding(0.12);

  const maxY = isStacked
    ? (max(filteredGrouped, (d) => activeGroups.reduce((s, g) => s + (d.values[g] ?? 0), 0)) ?? 10)
    : (max(filteredGrouped, (d) => max(activeGroups, (g) => d.values[g] ?? 0) ?? 0) ?? 10);
  const yScale = scaleLinear().domain([0, maxY * 1.12]).nice(5).range([innerH, 0]);

  return (
    <div ref={ref} className="w-full">
      <div className="mb-3">
        <ChartLegend
          items={activeGroups.map((g, i) => ({
            id: g,
            label: g,
            color: CHART_PALETTE[i % CHART_PALETTE.length],
          }))}
        />
      </div>
      <div className="relative w-full">
        <svg
          ref={svgRef}
          width={width}
          height={height}
          viewBox={`0 0 ${width} ${height}`}
          role="img"
          aria-label={ariaLabel}
          className="block w-full select-none"
        >
          <g transform={`translate(${margin.left},${margin.top})`}>
            {yScale.ticks(5).map((t) => (
              <g key={t} transform={`translate(0,${yScale(t)})`}>
                <line x2={innerW} stroke="var(--chart-grid)" />
                <text x={-8} dy="0.32em" textAnchor="end" fontSize="11" fill="var(--chart-text)" className="tabular-nums">
                  {formatByUnit(t, unit)}
                </text>
              </g>
            ))}
            <line x1={0} x2={innerW} y1={innerH} y2={innerH} stroke="var(--chart-axis)" />

            {filteredGrouped.map((row) => {
              const gx = x0(row.category) ?? 0;
              let cumulative = 0;
              return (
                <g
                  key={row.category}
                  transform={`translate(${gx},0)`}
                  onMouseEnter={() =>
                    setHoverInfo({
                      title: `${row.category} (${unit})`,
                      rows: activeGroups.map((g, i) => ({
                        label: g,
                        value: formatByUnit(row.values[g] ?? 0, unit),
                        color: CHART_PALETTE[i % CHART_PALETTE.length],
                      })),
                      x: margin.left + gx + x0.bandwidth() / 2,
                      y: margin.top + 28,
                    })
                  }
                  onMouseLeave={() => setHoverInfo(null)}
                >
                  {activeGroups.map((g, i) => {
                    const val = row.values[g] ?? 0;
                    const color = CHART_PALETTE[i % CHART_PALETTE.length];
                    if (isStacked) {
                      const y0 = yScale(cumulative);
                      cumulative += val;
                      const y1 = yScale(cumulative);
                      return (
                        <rect
                          key={g}
                          x={0}
                          y={y1}
                          width={x0.bandwidth()}
                          height={Math.max(1, y0 - y1)}
                          fill={color}
                          fillOpacity={0.9}
                        />
                      );
                    }
                    const bx = x1(g) ?? 0;
                    const by = yScale(val);
                    return (
                      <rect
                        key={g}
                        x={bx}
                        y={by}
                        width={x1.bandwidth()}
                        height={Math.max(1, innerH - by)}
                        rx={2}
                        fill={color}
                        fillOpacity={0.9}
                      />
                    );
                  })}
                  <text
                    x={x0.bandwidth() / 2}
                    y={innerH + 16}
                    textAnchor={isMobile ? 'end' : 'middle'}
                    transform={isMobile ? `rotate(-30 ${x0.bandwidth() / 2} ${innerH + 16})` : undefined}
                    fontSize="11"
                    fill="var(--ink-secondary)"
                  >
                    {row.category}
                  </text>
                </g>
              );
            })}
          </g>
        </svg>
        <ChartTooltip
          visible={Boolean(hoverInfo)}
          x={hoverInfo?.x ?? 0}
          y={hoverInfo?.y ?? 0}
          containerWidth={width}
          title={hoverInfo?.title}
        >
          {hoverInfo?.rows.map((r) => (
            <div key={r.label} className="flex items-center justify-between gap-4">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-xs" style={{ backgroundColor: r.color }} />
                <span>{r.label}</span>
              </span>
              <span className="font-semibold">{r.value}</span>
            </div>
          ))}
        </ChartTooltip>
      </div>
    </div>
  );
}
