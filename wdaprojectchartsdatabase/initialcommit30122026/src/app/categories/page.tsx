import type { Metadata } from 'next';
import { CategoryCard } from '@/components/cards/CategoryCard';
import { Breadcrumbs } from '@/components/shared/Breadcrumbs';
import { CATEGORIES } from '@/config/categories';
import { getCategoryCounts } from '@/lib/data/catalogQueries';

export const metadata: Metadata = {
  title: 'Categories',
  description:
    'Explore all 16 domains in the WDA Charts Database, from population and economics to environment, energy, technology, and space.',
};

export default function CategoriesIndexPage() {
  const counts = getCategoryCounts();

  return (
    <div className="wda-container py-8 sm:py-10">
      <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Categories' }]} />

      <header className="mb-8">
        <h1 className="font-editorial text-3xl font-bold sm:text-4xl" style={{ color: 'var(--ink)' }}>
          Chart Categories
        </h1>
        <p className="mt-2 max-w-2xl text-sm sm:text-base" style={{ color: 'var(--ink-secondary)' }}>
          Our taxonomy scales cleanly to support unlimited future categories and subcategories
          without modifying frontend route code.
        </p>
      </header>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {CATEGORIES.map((category) => (
          <CategoryCard
            key={category.slug}
            category={category}
            count={counts[category.slug] ?? 0}
          />
        ))}
      </div>
    </div>
  );
}
