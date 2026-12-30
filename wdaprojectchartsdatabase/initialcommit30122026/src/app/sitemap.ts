import type { MetadataRoute } from 'next';
import { BRAND } from '@/config/brand';
import { CATEGORIES } from '@/config/categories';
import { CHART_CATALOG } from '@/lib/data/chartCatalog';

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes = [
    '',
    '/charts',
    '/categories',
    '/latest',
    '/popular',
    '/search',
    '/about',
    '/sources',
    '/contact',
    '/privacy',
    '/terms',
  ].map((route) => ({
    url: `${BRAND.siteUrl}${route}`,
    changeFrequency: 'weekly' as const,
    priority: route === '' ? 1 : 0.8,
  }));

  const categoryRoutes = CATEGORIES.map((c) => ({
    url: `${BRAND.siteUrl}/categories/${c.slug}`,
    changeFrequency: 'weekly' as const,
    priority: 0.75,
  }));

  const subcategoryRoutes = CATEGORIES.flatMap((c) =>
    c.subcategories.map((s) => ({
      url: `${BRAND.siteUrl}/categories/${c.slug}/${s.slug}`,
      changeFrequency: 'monthly' as const,
      priority: 0.65,
    })),
  );

  const chartRoutes = CHART_CATALOG.map((chart) => ({
    url: `${BRAND.siteUrl}/charts/${chart.slug}`,
    lastModified: chart.dataUpdatedAt,
    changeFrequency: 'monthly' as const,
    priority: 0.85,
  }));

  return [...staticRoutes, ...categoryRoutes, ...subcategoryRoutes, ...chartRoutes];
}
