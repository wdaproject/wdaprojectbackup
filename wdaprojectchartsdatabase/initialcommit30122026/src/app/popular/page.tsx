import type { Metadata } from 'next';
import Link from 'next/link';
import { ChartCard } from '@/components/cards/ChartCard';
import { Breadcrumbs } from '@/components/shared/Breadcrumbs';
import { getPopularCharts } from '@/lib/data/catalogQueries';

export const metadata: Metadata = {
  title: 'Popular Charts',
  description:
    'Most viewed interactive charts in the WDA Charts Database based on real analytics data.',
};

export default function PopularChartsPage() {
  const popular = getPopularCharts(12);

  return (
    <div className="wda-container py-8 sm:py-10">
      <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Popular Charts' }]} />

      <header className="mb-8">
        <h1 className="font-editorial text-3xl font-bold sm:text-4xl" style={{ color: 'var(--ink)' }}>
          Popular Charts
        </h1>
        <p className="mt-2 max-w-2xl text-sm sm:text-base" style={{ color: 'var(--ink-secondary)' }}>
          Rankings are calculated strictly from real visitor view and interaction metrics once the
          WDA Node.js analytics service is connected.
        </p>
      </header>

      {popular.length === 0 ? (
        <div className="wda-card max-w-2xl p-8">
          <span className="wda-source-pill">Analytics Not Yet Connected</span>
          <h2 className="font-editorial mt-3 text-2xl font-bold" style={{ color: 'var(--ink)' }}>
            No popularity metrics recorded yet
          </h2>
          <p className="mt-2 text-sm leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
            To uphold strict data transparency standards, the WDA Charts Database never displays
            fabricated view counts or simulated popularity rankings. Once live analytics from the
            shared Node.js backend flows in, the top charts will populate automatically here.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link
              href="/charts"
              className="rounded-md px-4 py-2 text-xs font-semibold text-white"
              style={{ backgroundColor: 'var(--wda-blue)' }}
            >
              Explore All Charts
            </Link>
            <Link
              href="/latest"
              className="rounded-md border px-4 py-2 text-xs font-semibold"
              style={{ borderColor: 'var(--border-strong)', color: 'var(--ink)' }}
            >
              View Latest Charts
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {popular.map((chart) => (
            <ChartCard key={chart.id} chart={chart} />
          ))}
        </div>
      )}
    </div>
  );
}
