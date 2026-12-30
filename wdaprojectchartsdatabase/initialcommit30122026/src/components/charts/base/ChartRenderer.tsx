'use client';

import type { RefObject } from 'react';
import { CategoricalBarChart } from '@/components/charts/visualizations/CategoricalBarChart';
import { DonutChart } from '@/components/charts/visualizations/DonutChart';
import { ScatterBubbleChart } from '@/components/charts/visualizations/ScatterBubbleChart';
import { TimeSeriesChart } from '@/components/charts/visualizations/TimeSeriesChart';
import { resolveRendererKey } from '@/lib/d3/chartRegistry';
import type { ChartDatasetPayload, ChartTypeId } from '@/lib/types';

interface ChartRendererProps {
  payload: ChartDatasetPayload;
  chartType: ChartTypeId;
  height?: number;
  scaleMode?: 'linear' | 'log';
  regionFilter?: string;
  yearRange?: [number, number];
  ariaLabel: string;
  svgRef?: RefObject<SVGSVGElement | null>;
}

/**
 * Unified D3 visualization dispatcher.
 * Maps a validated ChartDatasetPayload + selected ChartTypeId to the
 * appropriate modular D3 component via the central registry.
 */
export function ChartRenderer({
  payload,
  chartType,
  height = 350,
  scaleMode = 'linear',
  regionFilter = 'all',
  yearRange,
  ariaLabel,
  svgRef,
}: ChartRendererProps) {
  const renderer = resolveRendererKey(chartType);

  if (payload.kind === 'time-series') {
    return (
      <TimeSeriesChart
        series={payload.series}
        chartType={chartType}
        unit={payload.unit}
        height={height}
        scaleMode={scaleMode}
        regionFilter={regionFilter}
        yearRange={yearRange}
        ariaLabel={ariaLabel}
        svgRef={svgRef}
      />
    );
  }

  if (payload.kind === 'categorical') {
    if (renderer === 'donut') {
      return (
        <DonutChart
          items={payload.items}
          unit={payload.unit}
          height={Math.min(height, 320)}
          regionFilter={regionFilter}
          ariaLabel={ariaLabel}
          svgRef={svgRef}
        />
      );
    }
    return (
      <CategoricalBarChart
        items={payload.items}
        groups={payload.groups}
        groupedItems={payload.groupedItems}
        chartType={chartType}
        unit={payload.unit}
        height={height}
        regionFilter={regionFilter}
        ariaLabel={ariaLabel}
        svgRef={svgRef}
      />
    );
  }

  return (
    <ScatterBubbleChart
      points={payload.points}
      chartType={chartType}
      xLabel={payload.xLabel}
      yLabel={payload.yLabel}
      unitX={payload.unitX}
      unitY={payload.unitY}
      sizeLabel={payload.sizeLabel}
      height={height}
      scaleMode={scaleMode}
      regionFilter={regionFilter}
      ariaLabel={ariaLabel}
      svgRef={svgRef}
    />
  );
}
