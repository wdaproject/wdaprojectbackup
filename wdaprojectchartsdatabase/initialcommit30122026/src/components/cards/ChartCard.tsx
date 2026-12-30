import Link from 'next/link';
import { PreviewSparkChart } from '@/components/charts/base/PreviewSparkChart';
import { CHART_TYPE_LABELS, PILLAR_COLORS } from '@/config/brand';
import { getCategoryBySlug } from '@/config/categories';
import type { ChartMetadata } from '@/lib/types';
import { formatDate } from '@/lib/utilities/format';

interface ChartCardProps {
  chart: ChartMetadata;
  mode?: 'grid' | 'list';
  showUpdatedDate?: boolean;
}

export function ChartCard({ chart, mode = 'grid', showUpdatedDate = false }: ChartCardProps) {
  const category = getCategoryBySlug(chart.categorySlug);
  const pillar = PILLAR_COLORS[chart.pillar];

  if (mode === 'list') {
    return (
      <Link
        href={`/charts/${chart.slug}`}
        className="wda-card-interactive flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
      >
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2 text-[11px]">
            <span className="font-semibold uppercase tracking-wide" style={{ color: pillar.text }}>
              {category?.shortName ?? chart.categorySlug}
            </span>
            <span className="wda-source-pill">{CHART_TYPE_LABELS[chart.defaultChartType]}</span>
            {chart.isDemoData && <span className="wda-demo-pill">Demo</span>}
            {chart.publicationStatus === 'development' && (
              <span className="wda-source-pill">In Dev</span>
            )}
          </div>
          <h3 className="font-editorial mt-1 text-lg font-bold leading-snug" style={{ color: 'var(--ink)' }}>
            {chart.title}
          </h3>
          <p className="mt-0.5 line-clamp-1 text-sm" style={{ color: 'var(--ink-muted)' }}>
            {chart.shortDescription}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-5 text-xs tabular-nums" style={{ color: 'var(--ink-muted)' }}>
          <div className="hidden w-28 sm:block">
            <PreviewSparkChart
              points={chart.previewPoints}
              kind={chart.previewKind}
              color={pillar.cssVar}
              label={chart.title}
              height={40}
            />
          </div>
          <div className="text-right">
            <div className="font-semibold" style={{ color: 'var(--ink-secondary)' }}>
              {chart.dataPeriod}
            </div>
            <div>
              {showUpdatedDate
                ? `Updated ${formatDate(chart.dataUpdatedAt)}`
                : `Published ${formatDate(chart.publishedAt)}`}
            </div>
          </div>
        </div>
      </Link>
    );
  }

  return (
    <Link
      href={`/charts/${chart.slug}`}
      className="wda-card-interactive flex h-full flex-col justify-between p-4"
    >
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
          <span className="font-semibold uppercase tracking-wide" style={{ color: pillar.text }}>
            {category?.shortName ?? chart.categorySlug}
          </span>
          <div className="flex items-center gap-1.5">
            {chart.publicationStatus === 'development' && (
              <span className="wda-source-pill">Dev</span>
            )}
            {chart.isDemoData && <span className="wda-demo-pill">Demo</span>}
          </div>
        </div>

        <div
          className="mt-3 rounded border px-2 py-2"
          style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border-subtle)' }}
        >
          <PreviewSparkChart
            points={chart.previewPoints}
            kind={chart.previewKind}
            color={pillar.cssVar}
            label={chart.title}
          />
        </div>

        <h3
          className="font-editorial mt-3 text-lg font-bold leading-snug"
          style={{ color: 'var(--ink)' }}
        >
          {chart.title}
        </h3>
        <p className="mt-1 line-clamp-2 text-xs leading-relaxed sm:text-sm" style={{ color: 'var(--ink-muted)' }}>
          {chart.shortDescription}
        </p>
      </div>

      <div
        className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t pt-2.5 text-[11px]"
        style={{ borderColor: 'var(--border-subtle)', color: 'var(--ink-muted)' }}
      >
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 tabular-nums">
          <span>{chart.dataPeriod}</span>
          <span>·</span>
          <span>
            {showUpdatedDate
              ? `Updated ${formatDate(chart.dataUpdatedAt)}`
              : formatDate(chart.publishedAt)}
          </span>
        </div>
        <span className="font-semibold" style={{ color: pillar.text }}>
          View Chart →
        </span>
      </div>
    </Link>
  );
}
