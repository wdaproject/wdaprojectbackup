import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ChartCard } from '@/components/cards/ChartCard';
import { Breadcrumbs } from '@/components/shared/Breadcrumbs';
import { CATEGORIES, getSubcategoryBySlug } from '@/config/categories';
import { getChartsBySubcategory } from '@/lib/data/catalogQueries';

export function generateStaticParams() {
  return CATEGORIES.flatMap((cat) =>
    cat.subcategories.map((sub) => ({
      category: cat.slug,
      subcategory: sub.slug,
    })),
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string; subcategory: string }>;
}): Promise<Metadata> {
  const { category: catSlug, subcategory: subSlug } = await params;
  const { category, subcategory } = getSubcategoryBySlug(catSlug, subSlug);
  if (!category || !subcategory) return { title: 'Subcategory Not Found' };
  return {
    title: `${subcategory.name} — ${category.name}`,
    description: subcategory.description,
    alternates: { canonical: `/categories/${category.slug}/${subcategory.slug}` },
  };
}

export default async function SubcategoryPage({
  params,
}: {
  params: Promise<{ category: string; subcategory: string }>;
}) {
  const { category: catSlug, subcategory: subSlug } = await params;
  const { category, subcategory } = getSubcategoryBySlug(catSlug, subSlug);
  if (!category || !subcategory) notFound();

  const charts = getChartsBySubcategory(category.slug, subcategory.slug);

  return (
    <div className="wda-container py-8 sm:py-10">
      <Breadcrumbs
        items={[
          { label: 'Home', href: '/' },
          { label: 'Categories', href: '/categories' },
          { label: category.shortName, href: `/categories/${category.slug}` },
          { label: subcategory.name },
        ]}
      />

      <header className="mb-8">
        <h1 className="font-editorial text-3xl font-bold sm:text-4xl" style={{ color: 'var(--ink)' }}>
          {subcategory.name}
        </h1>
        <p className="mt-2 max-w-2xl text-sm sm:text-base" style={{ color: 'var(--ink-secondary)' }}>
          {subcategory.description}
        </p>
      </header>

      {charts.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {charts.map((chart) => (
            <ChartCard key={chart.id} chart={chart} />
          ))}
        </div>
      ) : (
        <div className="wda-card p-8 text-center">
          <h2 className="font-editorial text-xl font-bold" style={{ color: 'var(--ink)' }}>
            Subcategory awaiting dataset ingestion
          </h2>
          <p className="mt-2 text-sm" style={{ color: 'var(--ink-muted)' }}>
            No charts are currently assigned to {subcategory.name}. Explore the parent category or
            browse the full library.
          </p>
          <Link
            href={`/categories/${category.slug}`}
            className="mt-4 inline-block rounded-md px-4 py-2 text-xs font-semibold text-white"
            style={{ backgroundColor: 'var(--wda-blue)' }}
          >
            Back to {category.name}
          </Link>
        </div>
      )}
    </div>
  );
}
