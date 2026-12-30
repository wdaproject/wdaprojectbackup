import Link from 'next/link';
import { CategoryCard } from '@/components/cards/CategoryCard';
import { ChartCard } from '@/components/cards/ChartCard';
import { PreviewSparkChart } from '@/components/charts/base/PreviewSparkChart';
import { HeroSearchForm } from '@/components/home/HeroSearchForm';
import { ArrowRightIcon } from '@/components/shared/Icons';
import { BRAND } from '@/config/brand';
import { CATEGORIES } from '@/config/categories';
import {
  getCategoryCounts,
  getFeaturedCharts,
  getLatestCharts,
  getPopularCharts,
  getRecentlyUpdatedCharts,
} from '@/lib/data/catalogQueries';
import { CHART_CATALOG } from '@/lib/data/chartCatalog';

export default function HomePage() {
  const featured = getFeaturedCharts();
  const latest = getLatestCharts(6);
  const popular = getPopularCharts(6);
  const recentlyUpdated = getRecentlyUpdatedCharts(3);
  const categoryCounts = getCategoryCounts();
  const flagshipPop = CHART_CATALOG[0];

  return (
    <div>
      {/* 1. Hero Section */}
      <section
        className="border-b"
        style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border)' }}
      >
        <div className="wda-container py-10 sm:py-14 lg:py-16">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className="font-mono text-xs font-semibold uppercase tracking-widest"
                  style={{ color: 'var(--wda-blue-text)' }}
                >
                  WDA Project · Interactive D3.js Repository
                </span>
                <span className="wda-demo-pill">Preview Fixtures</span>
              </div>

              <h1
                className="font-editorial mt-3 text-3xl font-bold leading-[1.12] sm:text-5xl"
                style={{ color: 'var(--ink)' }}
              >
                {BRAND.headline}
              </h1>

              <p
                className="mt-3 max-w-xl text-base leading-relaxed sm:text-lg"
                style={{ color: 'var(--ink-secondary)' }}
              >
                {BRAND.supporting}
              </p>

              <HeroSearchForm />

              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  href="/charts"
                  className="inline-flex items-center gap-2 rounded-md px-5 py-2.5 text-sm font-semibold text-white hover:opacity-90"
                  style={{ backgroundColor: 'var(--wda-green)' }}
                >
                  Explore Charts <ArrowRightIcon size={15} />
                </Link>
                <Link
                  href="/categories"
                  className="inline-flex items-center gap-2 rounded-md border px-5 py-2.5 text-sm font-semibold hover:opacity-90"
                  style={{
                    backgroundColor: 'var(--surface)',
                    borderColor: 'var(--border-strong)',
                    color: 'var(--ink)',
                  }}
                >
                  Browse Categories
                </Link>
              </div>
            </div>

            {/* Tasteful chart-inspired spotlight card (lightweight D3 preview) */}
            <div className="lg:col-span-5">
              <Link
                href={`/charts/${flagshipPop.slug}`}
                className="wda-card-interactive block p-5"
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span
                    className="font-semibold uppercase tracking-wider"
                    style={{ color: 'var(--wda-blue-text)' }}
                  >
                    Spotlight Visualization
                  </span>
                  <span className="wda-demo-pill">Demo</span>
                </div>
                <h2 className="font-editorial mt-2 text-xl font-bold" style={{ color: 'var(--ink)' }}>
                  {flagshipPop.title}
                </h2>
                <p className="mt-1 text-xs leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
                  {flagshipPop.shortDescription}
                </p>

                <div
                  className="mt-4 rounded-md border p-3"
                  style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border-subtle)' }}
                >
                  <PreviewSparkChart
                    points={flagshipPop.previewPoints}
                    kind="area"
                    color="var(--wda-blue)"
                    label={flagshipPop.title}
                    height={84}
                  />
                  <div className="mt-2 flex items-center justify-between font-mono text-[11px] tabular-nums" style={{ color: 'var(--ink-muted)' }}>
                    <span>1960: 3.03B</span>
                    <span className="font-semibold" style={{ color: 'var(--ink)' }}>2025: 8.12B (demo)</span>
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between text-xs">
                  <span style={{ color: 'var(--ink-muted)' }}>Interactive D3.js · CSV/JSON/PNG export</span>
                  <span className="font-semibold" style={{ color: 'var(--wda-blue-text)' }}>
                    Open chart →
                  </span>
                </div>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Honest preview notice strip */}
      <div className="wda-container mt-6">
        <div
          className="rounded-md border px-4 py-2.5 text-xs leading-relaxed"
          style={{
            backgroundColor: 'var(--demo-bg)',
            borderColor: 'var(--demo-border)',
            color: 'var(--demo-text)',
          }}
        >
          {BRAND.demoBannerText}
        </div>
      </div>

      {/* 2. Featured Charts */}
      <section className="wda-container py-10 sm:py-12">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="font-editorial text-2xl font-bold" style={{ color: 'var(--ink)' }}>
              Featured Charts
            </h2>
            <p className="mt-0.5 text-sm" style={{ color: 'var(--ink-muted)' }}>
              Selected interactive visualizations built exclusively with D3.js.
            </p>
          </div>
          <Link
            href="/charts"
            className="inline-flex items-center gap-1 text-sm font-medium hover:underline"
            style={{ color: 'var(--wda-blue-text)' }}
          >
            View all charts <ArrowRightIcon size={14} />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((chart) => (
            <ChartCard key={chart.id} chart={chart} />
          ))}
        </div>
      </section>

      {/* 3. Explore Categories (16 scalable domains) */}
      <section
        className="border-y py-10 sm:py-12"
        style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border)' }}
      >
        <div className="wda-container">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="font-editorial text-2xl font-bold" style={{ color: 'var(--ink)' }}>
                Explore Categories
              </h2>
              <p className="mt-0.5 text-sm" style={{ color: 'var(--ink-muted)' }}>
                16 scalable domains designed to house hundreds and thousands of global charts.
              </p>
            </div>
            <Link
              href="/categories"
              className="inline-flex items-center gap-1 text-sm font-medium hover:underline"
              style={{ color: 'var(--wda-green-text)' }}
            >
              All categories <ArrowRightIcon size={14} />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
            {CATEGORIES.map((category) => (
              <CategoryCard
                key={category.slug}
                category={category}
                count={categoryCounts[category.slug] ?? 0}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 4. Latest Charts */}
      <section className="wda-container py-10 sm:py-12">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="font-editorial text-2xl font-bold" style={{ color: 'var(--ink)' }}>
              Latest Charts
            </h2>
            <p className="mt-0.5 text-sm" style={{ color: 'var(--ink-muted)' }}>
              Recently published visualizations ordered by publication date.
            </p>
          </div>
          <Link
            href="/latest"
            className="inline-flex items-center gap-1 text-sm font-medium hover:underline"
            style={{ color: 'var(--wda-blue-text)' }}
          >
            More latest charts <ArrowRightIcon size={14} />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {latest.map((chart) => (
            <ChartCard key={chart.id} chart={chart} />
          ))}
        </div>
      </section>

      {/* 5. Popular Charts & Recently Updated */}
      <section
        className="border-t py-10 sm:py-12"
        style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border)' }}
      >
        <div className="wda-container grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h2 className="font-editorial text-2xl font-bold" style={{ color: 'var(--ink)' }}>
              Popular Charts
            </h2>
            <p className="mt-0.5 text-sm" style={{ color: 'var(--ink-muted)' }}>
              Ranked strictly by real user view and interaction analytics.
            </p>

            {popular.length === 0 ? (
              <div className="wda-card mt-4 p-5 text-sm">
                <span className="wda-source-pill">Analytics Pending</span>
                <p className="mt-2 leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
                  Popularity rankings will appear here automatically once the shared WDA Node.js
                  analytics service is connected. In accordance with WDA data transparency policy,
                  view counts are never invented.
                </p>
                <Link
                  href="/popular"
                  className="mt-3 inline-flex items-center gap-1 text-xs font-semibold hover:underline"
                  style={{ color: 'var(--wda-blue-text)' }}
                >
                  About popularity tracking →
                </Link>
              </div>
            ) : (
              <div className="mt-4 space-y-3">
                {popular.map((chart) => (
                  <ChartCard key={chart.id} chart={chart} mode="list" />
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-7">
            <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
              <div>
                <h2 className="font-editorial text-2xl font-bold" style={{ color: 'var(--ink)' }}>
                  Recently Updated Charts
                </h2>
                <p className="mt-0.5 text-sm" style={{ color: 'var(--ink-muted)' }}>
                  Ordered by latest dataset update date (separate from publication date).
                </p>
              </div>
            </div>

            <div className="space-y-3">
              {recentlyUpdated.map((chart) => (
                <ChartCard key={chart.id} chart={chart} mode="list" showUpdatedDate />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 6. Call to Explore */}
      <section className="wda-container pt-12">
        <div
          className="wda-card flex flex-col items-start justify-between gap-6 p-6 sm:p-8 lg:flex-row lg:items-center"
          style={{ backgroundColor: 'var(--surface)' }}
        >
          <div className="max-w-2xl">
            <span
              className="font-mono text-xs font-semibold uppercase tracking-widest"
              style={{ color: 'var(--wda-green-text)' }}
            >
              Built for Research &amp; Sharing
            </span>
            <h2 className="font-editorial mt-2 text-2xl font-bold sm:text-3xl" style={{ color: 'var(--ink)' }}>
              Explore the complete WDA chart library
            </h2>
            <p className="mt-2 text-sm leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
              Filter by category, chart type, region, or time period. Export clean PNG, SVG, CSV,
              or JSON assets formatted for web, reports, and social media.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-3">
            <Link
              href="/charts"
              className="inline-flex items-center gap-2 rounded-md px-5 py-2.5 text-sm font-semibold text-white hover:opacity-90"
              style={{ backgroundColor: 'var(--wda-blue)' }}
            >
              Open Chart Explorer <ArrowRightIcon size={15} />
            </Link>
            <a
              href={BRAND.flagshipUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-md border px-5 py-2.5 text-sm font-semibold hover:opacity-90"
              style={{ borderColor: 'var(--border-strong)', color: 'var(--ink)' }}
            >
              Visit {BRAND.flagshipName} ↗
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
