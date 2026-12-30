'use client';

import { useMemo, useState, type RefObject } from 'react';
import { max, min } from 'd3-array';
import { scaleSqrt } from 'd3-scale';
import { HorizontalGridAndYAxis, NumericXAxis } from '@/components/charts/axes/CartesianAxes';
import { ChartLegend } from '@/components/charts/legends/ChartLegend';
import { ChartTooltip } from '@/components/charts/tooltips/ChartTooltip';
import { CHART_PALETTE } from '@/config/brand';
import { useContainerWidth } from '@/hooks/useContainerWidth';
import { createNumericScale, getTickStepCount } from '@/lib/d3/scales';
import type { ChartTypeId, ScatterDatum } from '@/lib/types';
import { formatByUnit } from '@/lib/utilities/format';

interface ScatterBubbleChartProps {
  points: ScatterDatum[];
  chartType: ChartTypeId;
  xLabel: string;
  yLabel: string;
  unitX: string;
  unitY: string;
  sizeLabel?: string;
  height?: number;
  scaleMode?: 'linear' | 'log';
  regionFilter?: string;
  ariaLabel?: string;
  svgRef?: RefObject<SVGSVGElement | null>;
}

export function ScatterBubbleChart({
  points,
  chartType,
  xLabel,
  yLabel,
  unitX,
  unitY,
  sizeLabel,
  height = 360,
  scaleMode = 'linear',
  regionFilter = 'all',
  ariaLabel = 'Interactive D3 scatter plot',
  svgRef,
}: ScatterBubbleChartProps) {
  const { ref, width } = useContainerWidth(720);
  const [hovered, setHovered] = useState<ScatterDatum | null>(null);

  const isBubble = chartType === 'bubble';
  const isMobile = width < 460;
  const margin = useMemo(
    () => ({
      top: 20,
      right: isMobile ? 16 : 28,
      bottom: 46,
      left: isMobile ? 48 : 64,
    }),
    [isMobile],
  );
  const innerW = Math.max(120, width - margin.left - margin.right);
  const innerH = Math.max(180, height - margin.top - margin.bottom);

  const visiblePoints = useMemo(
    () =>
      regionFilter === 'all'
        ? points
        : points.filter((p) => !p.region || p.region === regionFilter),
    [points, regionFilter],
  );

  const regionColorMap = useMemo(() => {
    const map = new Map<string, string>();
    const regions = Array.from(new Set(points.map((p) => p.region || 'Other')));
    regions.forEach((r, idx) => map.set(r, CHART_PALETTE[idx % CHART_PALETTE.length]));
    return map;
  }, [points]);

  const { xScale, yScale, rScale } = useMemo(() => {
    const xMin = min(visiblePoints, (d) => d.x) ?? 0;
    const xMax = max(visiblePoints, (d) => d.x) ?? 100;
    const yMin = min(visiblePoints, (d) => d.y) ?? 0;
    const yMax = max(visiblePoints, (d) => d.y) ?? 100;
    const sMax = max(visiblePoints, (d) => d.size ?? 1) ?? 10;

    const { scale: xs } = createNumericScale([Math.max(0, xMin * 0.8), xMax * 1.1], [0, innerW], 'linear');
    const { scale: ys } = createNumericScale(
      [scaleMode === 'log' ? Math.max(1, yMin * 0.8) : 0, yMax * 1.12],
      [innerH, 0],
      scaleMode,
    );
    const rs = scaleSqrt().domain([0, sMax]).range([5, isMobile ? 16 : 26]);
    return { xScale: xs, yScale: ys, rScale: rs };
  }, [visiblePoints, innerW, innerH, scaleMode, isMobile]);

  return (
    <div ref={ref} className="w-full">
      <div className="mb-3">
        <ChartLegend
          items={Array.from(regionColorMap.entries()).map(([region, color]) => ({
            id: region,
            label: region,
            color,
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
            <HorizontalGridAndYAxis
              ticks={yScale.ticks(getTickStepCount(innerW, 'y'))}
              scale={yScale}
              width={innerW}
              format={(v) => formatByUnit(v, unitY)}
            />
            <NumericXAxis
              ticks={xScale.ticks(getTickStepCount(innerW, 'x'))}
              scale={xScale}
              height={innerH}
              format={(v) => `${Math.round(v)}%`}
            />

            {visiblePoints.map((pt) => {
              const cx = xScale(pt.x);
              const cy = yScale(pt.y);
              const r = isBubble ? rScale(pt.size ?? 1) : 6.5;
              const color = pt.color ?? regionColorMap.get(pt.region || 'Other') ?? CHART_PALETTE[0];
              const active = hovered?.id === pt.id;
              return (
                <g
                  key={pt.id}
                  onMouseEnter={() => setHovered(pt)}
                  onMouseLeave={() => setHovered(null)}
                  className="cursor-pointer"
                >
                  <circle
                    cx={cx}
                    cy={cy}
                    r={r}
                    fill={color}
                    fillOpacity={hovered && !active ? 0.35 : 0.72}
                    stroke={active ? 'var(--ink)' : color}
                    strokeWidth={active ? 2 : 1.2}
                  />
                  {(active || !isMobile) && (
                    <text
                      x={cx}
                      y={cy - r - 4}
                      textAnchor="middle"
                      fontSize="10"
                      fontWeight={active ? 700 : 500}
                      fill="var(--ink-secondary)"
                    >
                      {pt.label}
                    </text>
                  )}
                </g>
              );
            })}

            <text
              x={innerW / 2}
              y={innerH + 38}
              textAnchor="middle"
              fontSize="11"
              fill="var(--ink-muted)"
            >
              {xLabel}
            </text>
          </g>
        </svg>

        <ChartTooltip
          visible={Boolean(hovered)}
          x={hovered ? margin.left + xScale(hovered.x) : 0}
          y={hovered ? margin.top + yScale(hovered.y) : 0}
          containerWidth={width}
          title={hovered?.label}
        >
          {hovered && (
            <>
              <div>{unitX}: <strong>{hovered.x}</strong></div>
              <div>{yLabel}: <strong>{formatByUnit(hovered.y, unitY)}</strong></div>
              {isBubble && sizeLabel && hovered.size !== undefined && (
                <div>{sizeLabel}: <strong>{hovered.size}</strong></div>
              )}
            </>
          )}
        </ChartTooltip>
      </div>
    </div>
  );
}
