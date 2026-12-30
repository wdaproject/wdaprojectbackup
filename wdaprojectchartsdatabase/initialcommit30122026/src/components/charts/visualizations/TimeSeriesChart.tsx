'use client';

import { useMemo, useState, type RefObject } from 'react';
import { max, min } from 'd3-array';
import { scaleLinear } from 'd3-scale';
import { area as d3Area, line as d3Line, stack as d3Stack, curveMonotoneX } from 'd3-shape';
import { HorizontalGridAndYAxis, NumericXAxis } from '@/components/charts/axes/CartesianAxes';
import { ChartLegend } from '@/components/charts/legends/ChartLegend';
import { ChartTooltip } from '@/components/charts/tooltips/ChartTooltip';
import { CHART_PALETTE } from '@/config/brand';
import { useContainerWidth } from '@/hooks/useContainerWidth';
import {
  createNumericScale,
  DASH_PATTERNS,
  getTickStepCount,
  indexSeriesTo100,
} from '@/lib/d3/scales';
import type { ChartSeries, ChartTypeId, TimeSeriesPoint } from '@/lib/types';
import { formatByUnit, formatNumber } from '@/lib/utilities/format';

interface TimeSeriesChartProps {
  series: ChartSeries[];
  chartType: ChartTypeId;
  unit: string;
  height?: number;
  scaleMode?: 'linear' | 'log';
  regionFilter?: string;
  yearRange?: [number, number];
  ariaLabel?: string;
  svgRef?: RefObject<SVGSVGElement | null>;
}

export function TimeSeriesChart({
  series,
  chartType,
  unit,
  height = 340,
  scaleMode = 'linear',
  regionFilter = 'all',
  yearRange,
  ariaLabel = 'Interactive D3 time-series chart',
  svgRef,
}: TimeSeriesChartProps) {
  const { ref, width } = useContainerWidth(720);
  const [hiddenIds, setHiddenIds] = useState<Set<string>>(new Set());
  const [hoverYear, setHoverYear] = useState<number | null>(null);
  const [pointer, setPointer] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  const isIndexed = chartType === 'indexed-line';
  const isStackedArea = chartType === 'stacked-area';
  const isArea = chartType === 'area' || isStackedArea;

  const isMobile = width < 460;
  const margin = useMemo(
    () => ({
      top: 16,
      right: isMobile ? 12 : 24,
      bottom: 32,
      left: isMobile ? 46 : 60,
    }),
    [isMobile],
  );
  const innerW = Math.max(120, width - margin.left - margin.right);
  const innerH = Math.max(160, height - margin.top - margin.bottom);

  const preparedSeries = useMemo(() => {
    const filteredByRegion =
      regionFilter === 'all'
        ? series
        : series.filter((s) => !s.region || s.region === regionFilter || s.region === 'World');

    const sliced = filteredByRegion.map((s) => ({
      ...s,
      points: yearRange
        ? s.points.filter((p) => p.year >= yearRange[0] && p.year <= yearRange[1])
        : s.points,
    }));

    const transformed = isIndexed ? indexSeriesTo100(sliced) : sliced;

    return transformed.map((s, idx) => ({
      ...s,
      color: s.color ?? CHART_PALETTE[idx % CHART_PALETTE.length],
      dashArray:
        s.dashArray ?? (transformed.length > 1 ? DASH_PATTERNS[idx % DASH_PATTERNS.length] : undefined),
    }));
  }, [series, regionFilter, yearRange, isIndexed]);

  const visibleSeries = useMemo(
    () => preparedSeries.filter((s) => !hiddenIds.has(s.id) && s.points.length > 0),
    [preparedSeries, hiddenIds],
  );

  const allYears = useMemo(() => {
    const set = new Set<number>();
    for (const s of visibleSeries) {
      for (const p of s.points) set.add(p.year);
    }
    return Array.from(set).sort((a, b) => a - b);
  }, [visibleSeries]);

  const stackedData = useMemo(() => {
    if (!isStackedArea || !visibleSeries.length || !allYears.length) return null;
    const rows = allYears.map((year) => {
      const row: Record<string, number> = { year };
      for (const s of visibleSeries) {
        const pt = s.points.find((p) => p.year === year);
        row[s.id] = pt?.value ?? 0;
      }
      return row;
    });
    const keys = visibleSeries.map((s) => s.id);
    const generator = d3Stack<Record<string, number>>().keys(keys);
    return generator(rows);
  }, [isStackedArea, visibleSeries, allYears]);

  const { xScale, yScale, yTicks, xTicks, usedLog, showZeroLine } = useMemo(() => {
    const minYear = allYears[0] ?? 2000;
    const maxYear = allYears[allYears.length - 1] ?? 2025;
    const xs = scaleLinear()
      .domain([minYear, maxYear === minYear ? minYear + 1 : maxYear])
      .range([0, innerW]);

    const vals: number[] = [];
    if (stackedData) {
      for (const layer of stackedData) {
        for (const pair of layer) vals.push(pair[1]);
      }
    } else {
      for (const s of visibleSeries) {
        for (const p of s.points) {
          if (p.value !== null && Number.isFinite(p.value)) vals.push(p.value);
        }
      }
    }

    const rawMin = min(vals) ?? 0;
    const rawMax = max(vals) ?? 10;
    const hasNegative = rawMin < 0;
    const span = rawMax - rawMin || 1;
    const wantLog = scaleMode === 'log' && !isStackedArea && !hasNegative && rawMin > 0;
    const domainMin = wantLog
      ? Math.max(0.01, rawMin * 0.85)
      : hasNegative
        ? rawMin - span * 0.1
        : isArea && !isIndexed
          ? 0
          : Math.max(0, rawMin - span * 0.08);
    const domainMax = wantLog ? rawMax * 1.12 : rawMax + span * 0.1;

    const { scale: ys, usedLog: didLog } = createNumericScale(
      [domainMin, domainMax],
      [innerH, 0],
      wantLog ? 'log' : 'linear',
    );

    return {
      xScale: xs,
      yScale: ys,
      yTicks: ys.ticks(getTickStepCount(innerW, 'y')),
      xTicks: xs.ticks(getTickStepCount(innerW, 'x')),
      usedLog: didLog,
      showZeroLine: hasNegative,
    };
  }, [allYears, visibleSeries, stackedData, innerW, innerH, scaleMode, isStackedArea, isArea, isIndexed]);

  const displayUnit = isIndexed ? 'Index (base = 100)' : unit;
  const fmtVal = (v: number | null) =>
    isIndexed
      ? v === null
        ? 'No data'
        : `${formatNumber(v, 1)}`
      : formatByUnit(v, unit);

  const toggleSeries = (id: string) => {
    setHiddenIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else if (visibleSeries.length > 1) next.add(id);
      return next;
    });
  };

  const handlePointerMove = (e: React.MouseEvent<SVGRectElement>) => {
    if (!allYears.length) return;
    const bounds = e.currentTarget.getBoundingClientRect();
    const mx = e.clientX - bounds.left;
    const my = e.clientY - bounds.top;
    const yearEstimate = xScale.invert(mx);

    let nearest = allYears[0];
    let bestDist = Math.abs(allYears[0] - yearEstimate);
    for (const yr of allYears) {
      const d = Math.abs(yr - yearEstimate);
      if (d < bestDist) {
        bestDist = d;
        nearest = yr;
      }
    }
    setHoverYear(nearest);
    setPointer({ x: margin.left + xScale(nearest), y: margin.top + Math.max(12, my) });
  };

  const lineGenerator = useMemo(
    () =>
      d3Line<TimeSeriesPoint>()
        .defined((d) => d.value !== null && (!usedLog || (d.value ?? 0) > 0))
        .x((d) => xScale(d.year))
        .y((d) => yScale(d.value ?? 0))
        .curve(curveMonotoneX),
    [xScale, yScale, usedLog],
  );

  const areaGenerator = useMemo(
    () =>
      d3Area<TimeSeriesPoint>()
        .defined((d) => d.value !== null && (!usedLog || (d.value ?? 0) > 0))
        .x((d) => xScale(d.year))
        .y0(() => (usedLog ? innerH : yScale(Math.max(yScale.domain()[0], 0))))
        .y1((d) => yScale(d.value ?? 0))
        .curve(curveMonotoneX),
    [xScale, yScale, usedLog, innerH],
  );

  const stackedAreaGenerator = useMemo(
    () =>
      d3Area<[number, number] & { data: Record<string, number> }>()
        .x((d) => xScale(d.data.year))
        .y0((d) => yScale(d[0]))
        .y1((d) => yScale(d[1]))
        .curve(curveMonotoneX),
    [xScale, yScale],
  );

  const hoverRows = useMemo(() => {
    if (hoverYear === null) return [];
    return visibleSeries.map((s) => {
      const pt = s.points.find((p) => p.year === hoverYear);
      return {
        id: s.id,
        label: s.label,
        color: s.color,
        value: pt ? pt.value : null,
      };
    });
  }, [hoverYear, visibleSeries]);

  return (
    <div ref={ref} className="w-full">
      {preparedSeries.length > 1 && (
        <div className="mb-3">
          <ChartLegend
            items={preparedSeries.map((s) => ({
              id: s.id,
              label: s.label,
              color: s.color,
              dashArray: isStackedArea ? undefined : s.dashArray,
            }))}
            hiddenIds={hiddenIds}
            onToggle={toggleSeries}
          />
        </div>
      )}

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
            <HorizontalGridAndYAxis
              ticks={yTicks}
              scale={yScale}
              width={innerW}
              format={(v) => (isIndexed ? formatNumber(v, 0) : formatByUnit(v, unit))}
              showZeroLine={showZeroLine}
            />

            <NumericXAxis ticks={xTicks} scale={xScale} height={innerH} />

            {/* Stacked area layers */}
            {stackedData &&
              stackedData.map((layer, idx) => {
                const s = visibleSeries[idx];
                return (
                  <path
                    key={layer.key}
                    d={stackedAreaGenerator(layer as never) ?? ''}
                    fill={s.color}
                    fillOpacity={0.78}
                    stroke={s.color}
                    strokeWidth={1.2}
                  />
                );
              })}

            {/* Standard area / line / multi-line */}
            {!stackedData &&
              visibleSeries.map((s) => {
                if (chartType === 'bar' && visibleSeries.length === 1) {
                  const barW = Math.max(4, (innerW / Math.max(1, s.points.length)) * 0.68);
                  const zeroY = yScale(0);
                  return (
                    <g key={s.id}>
                      {s.points.map((p) => {
                        if (p.value === null) return null;
                        const py = yScale(p.value);
                        return (
                          <rect
                            key={p.year}
                            x={xScale(p.year) - barW / 2}
                            y={Math.min(py, zeroY)}
                            width={barW}
                            height={Math.max(2, Math.abs(zeroY - py))}
                            rx={1.5}
                            fill={p.value >= 0 ? s.color : 'var(--negative)'}
                            fillOpacity={0.85}
                          />
                        );
                      })}
                    </g>
                  );
                }

                return (
                  <g key={s.id}>
                    {isArea && (
                      <path
                        d={areaGenerator(s.points) ?? ''}
                        fill={s.color}
                        fillOpacity={visibleSeries.length > 1 ? 0.12 : 0.18}
                      />
                    )}
                    <path
                      d={lineGenerator(s.points) ?? ''}
                      fill="none"
                      stroke={s.color}
                      strokeWidth={visibleSeries.length === 1 ? 2.5 : 2.2}
                      strokeDasharray={s.dashArray}
                      strokeLinejoin="round"
                      strokeLinecap="round"
                    />
                  </g>
                );
              })}

            {/* Reference base-100 line in indexed mode */}
            {isIndexed && (
              <line
                x1={0}
                x2={innerW}
                y1={yScale(100)}
                y2={yScale(100)}
                stroke="var(--chart-axis)"
                strokeDasharray="4,4"
              />
            )}

            {/* Hover crosshair */}
            {hoverYear !== null && (
              <g pointerEvents="none">
                <line
                  x1={xScale(hoverYear)}
                  x2={xScale(hoverYear)}
                  y1={0}
                  y2={innerH}
                  stroke="var(--chart-axis)"
                  strokeDasharray="3,3"
                />
                {!stackedData &&
                  hoverRows.map((row) => {
                    if (row.value === null) return null;
                    return (
                      <circle
                        key={row.id}
                        cx={xScale(hoverYear)}
                        cy={yScale(row.value)}
                        r={4}
                        fill={row.color}
                        stroke="var(--surface)"
                        strokeWidth={1.5}
                      />
                    );
                  })}
              </g>
            )}

            <rect
              width={innerW}
              height={innerH}
              fill="transparent"
              onMouseMove={handlePointerMove}
              onMouseLeave={() => setHoverYear(null)}
            />
          </g>
        </svg>

        <ChartTooltip
          visible={hoverYear !== null && hoverRows.length > 0}
          x={pointer.x}
          y={pointer.y}
          containerWidth={width}
          title={hoverYear !== null ? `${hoverYear} · ${displayUnit}` : undefined}
        >
          {hoverRows.map((row) => (
            <div key={row.id} className="flex items-center justify-between gap-4">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: row.color }} />
                <span>{row.label}</span>
              </span>
              <span className="font-semibold">{fmtVal(row.value)}</span>
            </div>
          ))}
        </ChartTooltip>
      </div>

      {scaleMode === 'log' && !usedLog && (
        <p className="mt-1 text-[11px]" style={{ color: 'var(--ink-muted)' }}>
          Logarithmic scale requires strictly positive values; showing linear scale for this view.
        </p>
      )}
    </div>
  );
}
