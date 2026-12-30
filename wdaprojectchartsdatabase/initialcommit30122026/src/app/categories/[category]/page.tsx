import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Breadcrumbs } from '@/components/shared/Breadcrumbs';
import { PILLAR_COLORS } from '@/config/brand';
import { CATEGORIES, getCategoryBySlug } from '@/config/categories';
import { ChartExplorerClient } from '@/features/chart-explorer/ChartExplorerClient';
import { getChartsByCategory } from '@/lib/data/catalogQueries';

export function generateStaticParams() {
  return CATEGORIES.map((c) => ({ category: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string }>;
}): Promise<Metadata> {
  const { category: slug } = await params;
  const category = getCategoryBySlug(slug);
  if (!category) return { title: 'Category Not Found' };
  return {
    title: category.name,
    description: category.description,
    alternates: { canonical: `/categories/${category.slug}` },
  };
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category: slug } = await params;
  const category = getCategoryBySlug(slug);
  if (!category) notFound();

  const charts = getChartsByCategory(category.slug);
  const pillar = PILLAR_COLORS[category.pillar];

  return (
    <div className="wda-container py-8 sm:py-10">
      <Breadcrumbs
        items={[
          { label: 'Home', href: '/' },
          { label: 'Categories', href: '/categories' },
          { label: category.name },
        ]}
      />

      <header className="mb-8">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span
            className="rounded px-2 py-0.5 font-semibold uppercase tracking-wide"
            style={{ backgroundColor: pillar.soft, color: pillar.text }}
          >
            {pillar.label}
          </span>
          <span className="wda-source-pill tabular-nums">
            {charts.length} {charts.length === 1 ? 'chart' : 'charts'} registered
          </span>
        </div>

        <h1 className="font-editorial mt-2 text-3xl font-bold sm:text-4xl" style={{ color: 'var(--ink)' }}>
          {category.name}
        </h1>
        <p className="mt-2 max-w-2xl text-sm sm:text-base" style={{ color: 'var(--ink-secondary)' }}>
          {category.description}
        </p>

        {/* Subcategory navigation */}
        <div className="mt-5 flex flex-wrap gap-2">
          {category.subcategories.map((sub) => (
            <Link
              key={sub.slug}
              href={`/categories/${category.slug}/${sub.slug}`}
              className="rounded-md border px-3 py-1.5 text-xs font-medium hover:opacity-85"
              style={{
                backgroundColor: 'var(--surface)',
                borderColor: 'var(--border)',
                color: 'var(--ink-secondary)',
              }}
            >
              {sub.name}
            </Link>
          ))}
        </div>
      </header>

      {charts.length > 0 ? (
        <ChartExplorerClient
          charts={charts}
          initialCategory={category.slug}
          hideCategoryFilter
        />
      ) : (
        <div className="wda-card p-8 text-center">
          <h2 className="font-editorial text-xl font-bold" style={{ color: 'var(--ink)' }}>
            No published charts in this category yet
          </h2>
          <p className="mt-2 text-sm" style={{ color: 'var(--ink-muted)' }}>
            This domain is registered in the WDA taxonomy and ready to accept datasets as the
            chart library expands.
          </p>
          <Link
            href="/charts"
            className="mt-4 inline-block rounded-md px-4 py-2 text-xs font-semibold text-white"
            style={{ backgroundColor: 'var(--wda-blue)' }}
          >
            Browse available charts
          </Link>
        </div>
      )}
    </div>
  );
}
