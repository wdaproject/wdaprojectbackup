import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ChartCard } from '@/components/cards/ChartCard';
import { Breadcrumbs } from '@/components/shared/Breadcrumbs';
import { getCategoryBySlug, getSubcategoryBySlug } from '@/config/categories';
import { ChartDetailWorkspace } from '@/features/chart-details/ChartDetailWorkspace';
import { getRelatedCharts } from '@/lib/data/catalogQueries';
import { CHART_CATALOG, getChartBySlug } from '@/lib/data/chartCatalog';
import { DEMO_FIXTURES } from '@/lib/data/demoFixtures';
import { fetchChartData } from '@/lib/data/fetchChartData';
import { formatDate } from '@/lib/utilities/format';

export function generateStaticParams() {
  return CHART_CATALOG.map((chart) => ({ slug: chart.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const chart = getChartBySlug(slug);
  if (!chart) return { title: 'Chart Not Found' };

  return {
    title: chart.title,
    description: chart.shortDescription,
    alternates: { canonical: `/charts/${chart.slug}` },
    openGraph: {
      title: chart.title,
      description: chart.shortDescription,
      type: 'article',
      url: `/charts/${chart.slug}`,
    },
    twitter: {
      card: 'summary_large_image',
      title: chart.title,
      description: chart.shortDescription,
    },
  };
}

export default async function ChartDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const chart = getChartBySlug(slug);
  if (!chart) notFound();

  const { category, subcategory } = getSubcategoryBySlug(chart.categorySlug, chart.subcategorySlug);
  const resolvedCategory = category ?? getCategoryBySlug(chart.categorySlug);
  const related = getRelatedCharts(chart, 3);

  const demoEntry = DEMO_FIXTURES[chart.dataSource.datasetId];
  let dataResponse = null;
  let loadError: string | null = null;

  try {
    dataResponse = await fetchChartData({
      dataSource: chart.dataSource,
      unit: chart.units,
      demoFixture: demoEntry,
      overrides: { silent: true },
    });
  } catch (err) {
    loadError = err instanceof Error ? err.message : 'Unable to load chart dataset.';
  }

  return (
    <div className="wda-container py-8 sm:py-10">
      <Breadcrumbs
        items={[
          { label: 'Home', href: '/' },
          { label: 'Charts', href: '/charts' },
          ...(resolvedCategory
            ? [{ label: resolvedCategory.shortName, href: `/categories/${resolvedCategory.slug}` }]
            : []),
          { label: chart.title },
        ]}
      />

      {/* A. Chart Heading */}
      <header className="mb-6">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          {resolvedCategory && (
            <Link
              href={`/categories/${resolvedCategory.slug}`}
              className="font-semibold uppercase tracking-wide hover:underline"
              style={{ color: 'var(--wda-blue-text)' }}
            >
              {resolvedCategory.name}
            </Link>
          )}
          {subcategory && resolvedCategory && (
            <>
              <span style={{ color: 'var(--ink-subtle)' }}>·</span>
              <Link
                href={`/categories/${resolvedCategory.slug}/${subcategory.slug}`}
                className="font-medium hover:underline"
                style={{ color: 'var(--ink-secondary)' }}
              >
                {subcategory.name}
              </Link>
            </>
          )}
          {chart.isDemoData && <span className="wda-demo-pill">Demonstration Data</span>}
          {chart.publicationStatus === 'development' && (
            <span className="wda-source-pill">Development Entry</span>
          )}
        </div>

        <h1
          className="font-editorial mt-2 text-3xl font-bold leading-tight sm:text-4xl"
          style={{ color: 'var(--ink)' }}
        >
          {chart.title}
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed sm:text-base" style={{ color: 'var(--ink-secondary)' }}>
          {chart.longDescription}
        </p>

        <dl className="wda-card mt-5 grid grid-cols-2 gap-4 p-4 text-xs sm:grid-cols-3 lg:grid-cols-6">
          <div>
            <dt style={{ color: 'var(--ink-muted)' }}>Data period</dt>
            <dd className="mt-0.5 font-semibold tabular-nums" style={{ color: 'var(--ink)' }}>
              {chart.dataPeriod}
            </dd>
          </div>
          <div>
            <dt style={{ color: 'var(--ink-muted)' }}>Published</dt>
            <dd className="mt-0.5 font-semibold tabular-nums" style={{ color: 'var(--ink)' }}>
              {formatDate(chart.publishedAt)}
            </dd>
          </div>
          <div>
            <dt style={{ color: 'var(--ink-muted)' }}>Data updated</dt>
            <dd className="mt-0.5 font-semibold tabular-nums" style={{ color: 'var(--ink)' }}>
              {formatDate(chart.dataUpdatedAt)}
            </dd>
          </div>
          <div>
            <dt style={{ color: 'var(--ink-muted)' }}>Coverage</dt>
            <dd className="mt-0.5 font-semibold" style={{ color: 'var(--ink)' }}>
              {chart.geographicCoverage}
            </dd>
          </div>
          <div>
            <dt style={{ color: 'var(--ink-muted)' }}>Units</dt>
            <dd className="mt-0.5 font-semibold" style={{ color: 'var(--ink)' }}>
              {chart.units}
            </dd>
          </div>
          <div>
            <dt style={{ color: 'var(--ink-muted)' }}>Version</dt>
            <dd className="mt-0.5 font-mono font-semibold tabular-nums" style={{ color: 'var(--ink)' }}>
              v{chart.datasetVersion}
            </dd>
          </div>
        </dl>
      </header>

      {/* B & C. Interactive D3 Visualization + Controls + Export/Share */}
      {dataResponse ? (
        <ChartDetailWorkspace meta={chart} dataResponse={dataResponse} />
      ) : (
        <div
          className="wda-card p-8 text-center"
          role="alert"
        >
          <h2 className="font-editorial text-xl font-bold" style={{ color: 'var(--ink)' }}>
            Dataset temporarily unavailable
          </h2>
          <p className="mt-2 text-sm" style={{ color: 'var(--ink-muted)' }}>
            {loadError}
          </p>
        </div>
      )}

      {/* D & E. Explanation + Data Source & Methodology */}
      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="wda-card p-5 lg:col-span-7">
          <h2 className="font-editorial text-xl font-bold" style={{ color: 'var(--ink)' }}>
            How to Interpret This Chart
          </h2>
          <p className="mt-2 text-sm leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
            {chart.shortDescription}
          </p>

          <h3 className="mt-5 text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--ink-muted)' }}>
            Reading Notes
          </h3>
          <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm" style={{ color: 'var(--ink-secondary)' }}>
            {chart.interpretationNotes.map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>

          <h3 className="mt-5 text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--ink-muted)' }}>
            Limitations
          </h3>
          <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm" style={{ color: 'var(--ink-secondary)' }}>
            {chart.limitations.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>

        <section className="wda-card p-5 lg:col-span-5">
          <h2 className="font-editorial text-xl font-bold" style={{ color: 'var(--ink)' }}>
            Data Source &amp; Methodology
          </h2>

          <dl className="mt-3 space-y-2.5 text-sm">
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--ink-muted)' }}>
                Source
              </dt>
              <dd style={{ color: 'var(--ink)' }}>{chart.sourceName}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--ink-muted)' }}>
                Dataset Identifier
              </dt>
              <dd className="font-mono text-xs" style={{ color: 'var(--ink-secondary)' }}>
                {chart.dataSource.datasetId} (fallback: {chart.dataSource.githubPath})
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--ink-muted)' }}>
                Preferred Backend
              </dt>
              <dd className="text-xs font-medium uppercase" style={{ color: 'var(--wda-blue-text)' }}>
                {chart.dataSource.preferredBackend} API → GitHub Fallback → Validated Cache
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--ink-muted)' }}>
                Methodology
              </dt>
              <dd className="leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
                {chart.methodology}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--ink-muted)' }}>
                License
              </dt>
              <dd className="text-xs" style={{ color: 'var(--ink-muted)' }}>
                {chart.licenseNote}
              </dd>
            </div>
          </dl>
        </section>
      </div>

      {/* F. Related Charts */}
      {related.length > 0 && (
        <section className="mt-10">
          <h2 className="font-editorial mb-4 text-2xl font-bold" style={{ color: 'var(--ink)' }}>
            Related Charts
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((item) => (
              <ChartCard key={item.id} chart={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
