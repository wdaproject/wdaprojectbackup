'use client';

import { ASPECT_RATIO_PRESETS, CHART_TYPE_LABELS } from '@/config/brand';
import { ResetIcon } from '@/components/shared/Icons';
import type { AspectRatioPreset, ChartMetadata, ChartTypeId } from '@/lib/types';

interface ChartControlsBarProps {
  meta: ChartMetadata;
  chartType: ChartTypeId;
  onChartTypeChange: (next: ChartTypeId) => void;
  scaleMode: 'linear' | 'log';
  onScaleModeChange: (next: 'linear' | 'log') => void;
  regionFilter: string;
  onRegionFilterChange: (next: string) => void;
  startYear: number;
  endYear: number;
  onStartYearChange: (next: number) => void;
  onEndYearChange: (next: number) => void;
  aspectRatio: AspectRatioPreset;
  onAspectRatioChange: (next: AspectRatioPreset) => void;
  onReset: () => void;
}

/**
 * Contextual chart controls bar.
 * Displays ONLY controls relevant to the selected chart's metadata.
 */
export function ChartControlsBar({
  meta,
  chartType,
  onChartTypeChange,
  scaleMode,
  onScaleModeChange,
  regionFilter,
  onRegionFilterChange,
  startYear,
  endYear,
  onStartYearChange,
  onEndYearChange,
  aspectRatio,
  onAspectRatioChange,
  onReset,
}: ChartControlsBarProps) {
  const showTypeSelector = meta.supportedChartTypes.length > 1;
  const showRegionSelector = Boolean(meta.supportsRegionFilter && meta.regions.length > 1);
  const showTimeSelector = Boolean(
    meta.supportsTimeFilter && meta.timeRange[1] > meta.timeRange[0],
  );
  const showScaleSelector = meta.supportsLogScale;

  const yearOptions: number[] = [];
  if (showTimeSelector) {
    const [minY, maxY] = meta.timeRange;
    for (let y = minY; y <= maxY; y += 5) yearOptions.push(y);
    if (yearOptions[yearOptions.length - 1] !== maxY) yearOptions.push(maxY);
  }

  return (
    <div
      className="wda-hide-export mb-4 flex flex-wrap items-end gap-3 rounded-md border p-3 text-xs"
      style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border)' }}
    >
      {showTypeSelector && (
        <label className="flex flex-col gap-1">
          <span className="font-semibold uppercase tracking-wide" style={{ color: 'var(--ink-muted)' }}>
            Chart Type
          </span>
          <select
            value={chartType}
            onChange={(e) => onChartTypeChange(e.target.value as ChartTypeId)}
            className="cursor-pointer rounded border px-2.5 py-1.5 text-xs font-medium"
            style={{
              backgroundColor: 'var(--surface)',
              borderColor: 'var(--border)',
              color: 'var(--ink)',
            }}
          >
            {meta.supportedChartTypes.map((type) => (
              <option key={type} value={type}>
                {CHART_TYPE_LABELS[type]}
              </option>
            ))}
          </select>
        </label>
      )}

      {showRegionSelector && (
        <label className="flex flex-col gap-1">
          <span className="font-semibold uppercase tracking-wide" style={{ color: 'var(--ink-muted)' }}>
            Region
          </span>
          <select
            value={regionFilter}
            onChange={(e) => onRegionFilterChange(e.target.value)}
            className="cursor-pointer rounded border px-2.5 py-1.5 text-xs font-medium"
            style={{
              backgroundColor: 'var(--surface)',
              borderColor: 'var(--border)',
              color: 'var(--ink)',
            }}
          >
            <option value="all">All Regions</option>
            {meta.regions.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </label>
      )}

      {showTimeSelector && (
        <div className="flex items-end gap-1.5">
          <label className="flex flex-col gap-1">
            <span className="font-semibold uppercase tracking-wide" style={{ color: 'var(--ink-muted)' }}>
              From
            </span>
            <select
              value={startYear}
              onChange={(e) => {
                const v = Number(e.target.value);
                onStartYearChange(Math.min(v, endYear));
              }}
              className="cursor-pointer rounded border px-2 py-1.5 font-mono text-xs"
              style={{
                backgroundColor: 'var(--surface)',
                borderColor: 'var(--border)',
                color: 'var(--ink)',
              }}
            >
              {yearOptions.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </label>
          <span className="pb-1.5" style={{ color: 'var(--ink-muted)' }}>–</span>
          <label className="flex flex-col gap-1">
            <span className="font-semibold uppercase tracking-wide" style={{ color: 'var(--ink-muted)' }}>
              To
            </span>
            <select
              value={endYear}
              onChange={(e) => {
                const v = Number(e.target.value);
                onEndYearChange(Math.max(v, startYear));
              }}
              className="cursor-pointer rounded border px-2 py-1.5 font-mono text-xs"
              style={{
                backgroundColor: 'var(--surface)',
                borderColor: 'var(--border)',
                color: 'var(--ink)',
              }}
            >
              {yearOptions.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </label>
        </div>
      )}

      {showScaleSelector && (
        <div className="flex flex-col gap-1">
          <span className="font-semibold uppercase tracking-wide" style={{ color: 'var(--ink-muted)' }}>
            Scale
          </span>
          <div className="inline-flex rounded border" style={{ borderColor: 'var(--border)', backgroundColor: 'var(--surface)' }}>
            <button
              type="button"
              onClick={() => onScaleModeChange('linear')}
              className="cursor-pointer px-2.5 py-1.5 text-xs font-medium"
              style={{
                backgroundColor: scaleMode === 'linear' ? 'var(--wda-blue-soft)' : 'transparent',
                color: scaleMode === 'linear' ? 'var(--wda-blue-text)' : 'var(--ink-secondary)',
              }}
            >
              Linear
            </button>
            <button
              type="button"
              onClick={() => onScaleModeChange('log')}
              className="cursor-pointer border-l px-2.5 py-1.5 text-xs font-medium"
              style={{
                borderColor: 'var(--border)',
                backgroundColor: scaleMode === 'log' ? 'var(--wda-blue-soft)' : 'transparent',
                color: scaleMode === 'log' ? 'var(--wda-blue-text)' : 'var(--ink-secondary)',
              }}
            >
              Log
            </button>
          </div>
        </div>
      )}

      <label className="flex flex-col gap-1">
        <span className="font-semibold uppercase tracking-wide" style={{ color: 'var(--ink-muted)' }}>
          Frame Ratio
        </span>
        <select
          value={aspectRatio}
          onChange={(e) => onAspectRatioChange(e.target.value as AspectRatioPreset)}
          className="cursor-pointer rounded border px-2 py-1.5 font-mono text-xs"
          style={{
            backgroundColor: 'var(--surface)',
            borderColor: 'var(--border)',
            color: 'var(--ink)',
          }}
        >
          {ASPECT_RATIO_PRESETS.map((preset) => (
            <option key={preset.id} value={preset.id}>
              {preset.label} · {preset.hint}
            </option>
          ))}
        </select>
      </label>

      <button
        type="button"
        onClick={onReset}
        className="ml-auto inline-flex cursor-pointer items-center gap-1.5 rounded border px-2.5 py-1.5 font-medium hover:opacity-85"
        style={{
          backgroundColor: 'var(--surface)',
          borderColor: 'var(--border)',
          color: 'var(--ink-secondary)',
        }}
      >
        <ResetIcon size={13} />
        Reset
      </button>
    </div>
  );
}
