import type { Metadata } from 'next';
import { Breadcrumbs } from '@/components/shared/Breadcrumbs';
import { ChartExplorerClient } from '@/features/chart-explorer/ChartExplorerClient';
import { CHART_CATALOG } from '@/lib/data/chartCatalog';

export const metadata: Metadata = {
  title: 'Explore Charts',
  description:
    'Browse, search, filter, and sort all interactive D3.js charts in the WDA Charts Database by category, chart type, region, and time period.',
};

export default function ExploreChartsPage() {
  return (
    <div className="wda-container py-8 sm:py-10">
      <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Explore Charts' }]} />

      <header className="mb-6">
        <h1 className="font-editorial text-3xl font-bold sm:text-4xl" style={{ color: 'var(--ink)' }}>
          Explore Charts
        </h1>
        <p className="mt-2 max-w-2xl text-sm sm:text-base" style={{ color: 'var(--ink-secondary)' }}>
          Discover interactive D3.js visualizations across population, economics, climate, energy,
          and global development. Switch between grid and list views or filter by dataset scope.
        </p>
      </header>

      <ChartExplorerClient charts={CHART_CATALOG} />
    </div>
  );
}
