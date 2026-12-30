import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Breadcrumbs } from '@/components/shared/Breadcrumbs';
import { SearchPageClient } from '@/features/search/SearchPageClient';

export const metadata: Metadata = {
  title: 'Search Charts',
  description:
    'Search across chart titles, descriptions, categories, countries, datasets, indicators, and D3.js chart types.',
};

export default function SearchPage() {
  return (
    <div className="wda-container py-8 sm:py-10">
      <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Search' }]} />

      <header className="mb-6">
        <h1 className="font-editorial text-3xl font-bold sm:text-4xl" style={{ color: 'var(--ink)' }}>
          Search Charts Library
        </h1>
        <p className="mt-2 max-w-2xl text-sm sm:text-base" style={{ color: 'var(--ink-secondary)' }}>
          Find charts by topic, keyword, country, region, dataset identifier, or visualization type.
        </p>
      </header>

      <Suspense
        fallback={
          <div className="wda-card p-6 text-sm" style={{ color: 'var(--ink-muted)' }}>
            Loading search interface...
          </div>
        }
      >
        <SearchPageClient />
      </Suspense>
    </div>
  );
}
