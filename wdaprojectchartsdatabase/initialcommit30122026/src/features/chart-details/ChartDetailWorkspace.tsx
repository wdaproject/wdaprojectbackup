'use client';

import { useMemo, useRef, useState } from 'react';
import { ChartRenderer } from '@/components/charts/base/ChartRenderer';
import { ChartControlsBar } from '@/components/charts/controls/ChartControlsBar';
import { DownloadIcon, ShareIcon } from '@/components/shared/Icons';
import { ASPECT_RATIO_PRESETS, DATA_ORIGIN_LABELS } from '@/config/brand';
import type {
  AspectRatioPreset,
  ChartDataResponse,
  ChartDatasetPayload,
  ChartMetadata,
  ChartTypeId,
} from '@/lib/types';
import {
  exportDatasetAsCsv,
  exportDatasetAsJson,
  exportSvgAsPng,
  exportSvgElement,
} from '@/lib/utilities/export';
import { formatDate } from '@/lib/utilities/format';

interface ChartDetailWorkspaceProps {
  meta: ChartMetadata;
  dataResponse: ChartDataResponse<ChartDatasetPayload>;
}

export function ChartDetailWorkspace({ meta, dataResponse }: ChartDetailWorkspaceProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [chartType, setChartType] = useState<ChartTypeId>(meta.defaultChartType);
  const [scaleMode, setScaleMode] = useState<'linear' | 'log'>('linear');
  const [regionFilter, setRegionFilter] = useState<string>('all');
  const [startYear, setStartYear] = useState<number>(meta.timeRange[0]);
  const [endYear, setEndYear] = useState<number>(meta.timeRange[1]);
  const [aspectRatio, setAspectRatio] = useState<AspectRatioPreset>('auto');
  const [exportMode, setExportMode] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const flashStatus = (msg: string) => {
    setStatusMessage(msg);
    setTimeout(() => setStatusMessage(null), 2600);
  };

  const handleReset = () => {
    setChartType(meta.defaultChartType);
    setScaleMode('linear');
    setRegionFilter('all');
    setStartYear(meta.timeRange[0]);
    setEndYear(meta.timeRange[1]);
    setAspectRatio('auto');
    flashStatus('Chart view reset to defaults.');
  };

  const frameStyle = useMemo(() => {
    const preset = ASPECT_RATIO_PRESETS.find((p) => p.id === aspectRatio);
    if (!preset?.ratio) return { height: 380, maxWidth: '100%' };
    if (aspectRatio === '9:16') return { height: 520, maxWidth: '340px' };
    if (aspectRatio === '4:5') return { height: 460, maxWidth: '420px' };
    if (aspectRatio === '1:1') return { height: 420, maxWidth: '460px' };
    return { height: 380, maxWidth: '760px' };
  }, [aspectRatio]);

  const handleCopyLink = async () => {
    const url = window.location.href;
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(url);
      flashStatus('Chart URL copied to clipboard.');
    }
  };

  const handleNativeShare = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: meta.title, text: meta.shortDescription, url });
        return;
      } catch {
        // User cancelled or unsupported
      }
    }
    await handleCopyLink();
  };

  const handleExportSvg = () => {
    const ok = exportSvgElement(svgRef.current, meta.slug, meta.title);
    flashStatus(ok ? 'SVG exported.' : 'Unable to export SVG.');
  };

  const handleExportPng = async () => {
    const ok = await exportSvgAsPng(svgRef.current, meta.slug, {
      title: meta.title,
      subtitle: `${meta.dataPeriod} · ${meta.units}`,
      source: meta.sourceName,
    });
    flashStatus(ok ? 'High-resolution PNG exported.' : 'Unable to export PNG.');
  };

  const shareUrl = typeof window !== 'undefined' ? window.location.href : '';

  return (
    <section
      className={exportMode ? 'wda-card mx-auto max-w-4xl p-6 shadow-md' : 'wda-card p-4 sm:p-6'}
      aria-label={`Interactive visualization: ${meta.title}`}
    >
      {/* Data status / fallback notices */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span className="wda-source-pill">
            Data origin: <strong>{DATA_ORIGIN_LABELS[dataResponse.source]}</strong>
          </span>
          <span className="wda-source-pill font-mono tabular-nums">
            v{dataResponse.version}
          </span>
          {dataResponse.isDemoData && (
            <span className="wda-demo-pill">Demonstration Data</span>
          )}
          {dataResponse.stale && (
            <span
              className="rounded border px-2 py-0.5 text-[11px] font-semibold"
              style={{
                backgroundColor: 'var(--demo-bg)',
                borderColor: 'var(--demo-border)',
                color: 'var(--demo-text)',
              }}
            >
              Cached Snapshot — Live sources temporarily unavailable
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => setExportMode((v) => !v)}
          className="cursor-pointer rounded border px-2.5 py-1 text-[11px] font-medium"
          style={{
            backgroundColor: exportMode ? 'var(--wda-blue-soft)' : 'var(--surface)',
            borderColor: exportMode ? 'var(--wda-blue)' : 'var(--border)',
            color: exportMode ? 'var(--wda-blue-text)' : 'var(--ink-secondary)',
          }}
        >
          {exportMode ? 'Exit Clean Export Frame' : 'Clean Export Frame'}
        </button>
      </div>

      {/* Controls (hidden in clean export frame mode) */}
      {!exportMode && (
        <ChartControlsBar
          meta={meta}
          chartType={chartType}
          onChartTypeChange={setChartType}
          scaleMode={scaleMode}
          onScaleModeChange={setScaleMode}
          regionFilter={regionFilter}
          onRegionFilterChange={setRegionFilter}
          startYear={startYear}
          endYear={endYear}
          onStartYearChange={setStartYear}
          onEndYearChange={setEndYear}
          aspectRatio={aspectRatio}
          onAspectRatioChange={setAspectRatio}
          onReset={handleReset}
        />
      )}

      {/* Visualization Canvas Frame (social-media aspect ratio friendly) */}
      <div
        className="mx-auto w-full rounded-md border p-3 sm:p-5"
        style={{
          maxWidth: frameStyle.maxWidth,
          borderColor: exportMode ? 'var(--border-strong)' : 'var(--border-subtle)',
          backgroundColor: 'var(--surface)',
        }}
      >
        {exportMode && (
          <div className="mb-4 border-b pb-3" style={{ borderColor: 'var(--border-subtle)' }}>
            <h2 className="font-editorial text-xl font-bold" style={{ color: 'var(--ink)' }}>
              {meta.title}
            </h2>
            <p className="mt-0.5 text-xs" style={{ color: 'var(--ink-muted)' }}>
              {meta.dataPeriod} · {meta.units} · {meta.geographicCoverage}
            </p>
          </div>
        )}

        <ChartRenderer
          payload={dataResponse.data}
          chartType={chartType}
          height={frameStyle.height}
          scaleMode={scaleMode}
          regionFilter={regionFilter}
          yearRange={meta.supportsTimeFilter ? [startYear, endYear] : undefined}
          ariaLabel={`${meta.title}. ${meta.shortDescription}`}
          svgRef={svgRef}
        />

        {exportMode && (
          <div
            className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t pt-2 text-[11px]"
            style={{ borderColor: 'var(--border-subtle)', color: 'var(--ink-muted)' }}
          >
            <span>Source: {meta.sourceName}</span>
            <span className="font-semibold" style={{ color: 'var(--ink-secondary)' }}>
              WDA Charts Database · worlddataanalysis.com
            </span>
          </div>
        )}
      </div>

      {/* Download & Share Action Strip */}
      <div
        className="wda-hide-export mt-5 flex flex-col gap-3 border-t pt-4 sm:flex-row sm:items-center sm:justify-between"
        style={{ borderColor: 'var(--border-subtle)' }}
      >
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-semibold" style={{ color: 'var(--ink-muted)' }}>Export:</span>
          <button
            type="button"
            onClick={handleExportPng}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded border px-2.5 py-1.5 font-medium hover:opacity-85"
            style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-subtle)', color: 'var(--ink)' }}
          >
            <DownloadIcon size={13} /> PNG
          </button>
          <button
            type="button"
            onClick={handleExportSvg}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded border px-2.5 py-1.5 font-medium hover:opacity-85"
            style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-subtle)', color: 'var(--ink)' }}
          >
            <DownloadIcon size={13} /> SVG
          </button>
          {meta.allowDataDownload && (
            <>
              <button
                type="button"
                onClick={() => exportDatasetAsCsv(meta.slug, dataResponse.data)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded border px-2.5 py-1.5 font-medium hover:opacity-85"
                style={{ borderColor: 'var(--border)', backgroundColor: 'var(--wda-blue-soft)', color: 'var(--wda-blue-text)' }}
              >
                <DownloadIcon size={13} /> CSV
              </button>
              <button
                type="button"
                onClick={() =>
                  exportDatasetAsJson(meta.slug, {
                    id: meta.id,
                    title: meta.title,
                    version: dataResponse.version,
                    source: meta.sourceName,
                    isDemoData: dataResponse.isDemoData,
                    data: dataResponse.data,
                  })
                }
                className="inline-flex cursor-pointer items-center gap-1.5 rounded border px-2.5 py-1.5 font-medium hover:opacity-85"
                style={{ borderColor: 'var(--border)', backgroundColor: 'var(--wda-green-soft)', color: 'var(--wda-green-text)' }}
              >
                <DownloadIcon size={13} /> JSON
              </button>
            </>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-semibold" style={{ color: 'var(--ink-muted)' }}>Share:</span>
          <button
            type="button"
            onClick={handleNativeShare}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded border px-2.5 py-1.5 font-medium hover:opacity-85"
            style={{ borderColor: 'var(--border)', backgroundColor: 'var(--surface)', color: 'var(--ink-secondary)' }}
          >
            <ShareIcon size={13} /> Copy / Share
          </button>
          {shareUrl && (
            <>
              <a
                href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(meta.title)}&url=${encodeURIComponent(shareUrl)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded border px-2.5 py-1.5 font-medium hover:opacity-85"
                style={{ borderColor: 'var(--border)', color: 'var(--ink-secondary)' }}
              >
                X
              </a>
              <a
                href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded border px-2.5 py-1.5 font-medium hover:opacity-85"
                style={{ borderColor: 'var(--border)', color: 'var(--ink-secondary)' }}
              >
                LinkedIn
              </a>
            </>
          )}
        </div>
      </div>

      {statusMessage && (
        <p
          role="status"
          aria-live="polite"
          className="mt-2 text-xs font-medium"
          style={{ color: 'var(--wda-green-text)' }}
        >
          {statusMessage}
        </p>
      )}

      <p className="mt-3 text-[11px]" style={{ color: 'var(--ink-muted)' }}>
        Dataset last updated: <strong className="tabular-nums">{formatDate(dataResponse.lastUpdated)}</strong> ·
        Engine: <strong>D3.js v7</strong> (SVG responsive rendering)
      </p>
    </section>
  );
}
