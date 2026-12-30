import type { Metadata } from 'next';
import { ChartCard } from '@/components/cards/ChartCard';
import { Breadcrumbs } from '@/components/shared/Breadcrumbs';
import { getLatestCharts, getRecentlyUpdatedCharts } from '@/lib/data/catalogQueries';

export const metadata: Metadata = {
  title: 'Latest Charts',
  description:
    'Recently published and recently updated visualizations in the WDA Charts Database.',
};

export default function LatestChartsPage() {
  const latest = getLatestCharts(12);
  const updated = getRecentlyUpdatedCharts(6);

  return (
    <div className="wda-container py-8 sm:py-10">
      <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Latest Charts' }]} />

      <header className="mb-8">
        <h1 className="font-editorial text-3xl font-bold sm:text-4xl" style={{ color: 'var(--ink)' }}>
          Latest Charts
        </h1>
        <p className="mt-2 max-w-2xl text-sm sm:text-base" style={{ color: 'var(--ink-secondary)' }}>
          Publication date and dataset update date are tracked separately so you always know
          whether a chart is newly published or freshly revised.
        </p>
      </header>

      <section>
        <h2 className="font-editorial mb-4 text-2xl font-bold" style={{ color: 'var(--ink)' }}>
          Newly Published
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {latest.map((chart) => (
            <ChartCard key={chart.id} chart={chart} />
          ))}
        </div>
      </section>

      <section className="mt-12">
        <h2 className="font-editorial mb-4 text-2xl font-bold" style={{ color: 'var(--ink)' }}>
          Recently Updated Datasets
        </h2>
        <div className="space-y-3">
          {updated.map((chart) => (
            <ChartCard key={chart.id} chart={chart} mode="list" showUpdatedDate />
          ))}
        </div>
      </section>
    </div>
  );
}
