'use client';

import { useMemo, useState } from 'react';
import { ChartCard } from '@/components/cards/ChartCard';
import { GridIcon, ListIcon, SearchIcon } from '@/components/shared/Icons';
import { CHART_TYPE_LABELS, REGIONS } from '@/config/brand';
import { CATEGORIES } from '@/config/categories';
import { filterAndSortCharts } from '@/lib/data/catalogQueries';
import type { ChartFilterState, ChartMetadata, ChartTypeId } from '@/lib/types';

interface ChartExplorerClientProps {
  charts: ChartMetadata[];
  initialCategory?: string;
  initialSubcategory?: string;
  initialQuery?: string;
  hideCategoryFilter?: boolean;
  pageSize?: number;
}

const CHART_TYPES_AVAILABLE = Object.keys(CHART_TYPE_LABELS) as ChartTypeId[];

export function ChartExplorerClient({
  charts,
  initialCategory = 'all',
  initialSubcategory = 'all',
  initialQuery = '',
  hideCategoryFilter = false,
  pageSize = 9,
}: ChartExplorerClientProps) {
  const [filters, setFilters] = useState<ChartFilterState>({
    query: initialQuery,
    category: initialCategory,
    subcategory: initialSubcategory,
    chartType: 'all',
    region: 'all',
    period: 'all',
    sort: 'latest',
    view: 'grid',
  });
  const [visibleCount, setVisibleCount] = useState(pageSize);

  const selectedCategory = useMemo(
    () => CATEGORIES.find((c) => c.slug === filters.category),
    [filters.category],
  );

  const filtered = useMemo(() => filterAndSortCharts(charts, filters), [charts, filters]);
  const displayed = filtered.slice(0, visibleCount);
  const hasMore = visibleCount < filtered.length;

  const update = <K extends keyof ChartFilterState>(key: K, value: ChartFilterState[K]) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value,
      ...(key === 'category' ? { subcategory: 'all' } : {}),
    }));
    setVisibleCount(pageSize);
  };

  const resetAll = () => {
    setFilters({
      query: '',
      category: initialCategory,
      subcategory: initialSubcategory,
      chartType: 'all',
      region: 'all',
      period: 'all',
      sort: 'latest',
      view: filters.view,
    });
    setVisibleCount(pageSize);
  };

  return (
    <div>
      {/* Filter Toolbar */}
      <div
        className="wda-card mb-6 p-4"
        style={{ backgroundColor: 'var(--surface)' }}
      >
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          <div className="relative md:col-span-5">
            <label htmlFor="explorer-search" className="sr-only">
              Search charts
            </label>
            <SearchIcon
              size={16}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 opacity-60"
            />
            <input
              id="explorer-search"
              type="search"
              value={filters.query}
              onChange={(e) => update('query', e.target.value)}
              placeholder="Search title, country, keyword, dataset..."
              className="w-full rounded-md border py-2 pl-9 pr-3 text-sm outline-none"
              style={{
                backgroundColor: 'var(--bg-subtle)',
                borderColor: 'var(--border)',
                color: 'var(--ink)',
              }}
            />
          </div>

          {!hideCategoryFilter && (
            <label className="md:col-span-3">
              <span className="sr-only">Category</span>
              <select
                value={filters.category}
                onChange={(e) => update('category', e.target.value)}
                className="w-full cursor-pointer rounded-md border px-3 py-2 text-sm"
                style={{
                  backgroundColor: 'var(--surface)',
                  borderColor: 'var(--border)',
                  color: 'var(--ink)',
                }}
              >
                <option value="all">All Categories</option>
                {CATEGORIES.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>
          )}

          <label className={hideCategoryFilter ? 'md:col-span-3' : 'md:col-span-2'}>
            <span className="sr-only">Chart Type</span>
            <select
              value={filters.chartType}
              onChange={(e) => update('chartType', e.target.value)}
              className="w-full cursor-pointer rounded-md border px-3 py-2 text-sm"
              style={{
                backgroundColor: 'var(--surface)',
                borderColor: 'var(--border)',
                color: 'var(--ink)',
              }}
            >
              <option value="all">All Chart Types</option>
              {CHART_TYPES_AVAILABLE.map((t) => (
                <option key={t} value={t}>
                  {CHART_TYPE_LABELS[t]}
                </option>
              ))}
            </select>
          </label>

          <label className={hideCategoryFilter ? 'md:col-span-4' : 'md:col-span-2'}>
            <span className="sr-only">Sort order</span>
            <select
              value={filters.sort}
              onChange={(e) => update('sort', e.target.value as ChartFilterState['sort'])}
              className="w-full cursor-pointer rounded-md border px-3 py-2 text-sm"
              style={{
                backgroundColor: 'var(--surface)',
                borderColor: 'var(--border)',
                color: 'var(--ink)',
              }}
            >
              <option value="latest">Latest first</option>
              <option value="oldest">Oldest first</option>
              <option value="popular">Most popular</option>
              <option value="alpha">Alphabetical</option>
            </select>
          </label>
        </div>

        {/* Secondary row */}
        <div
          className="mt-3 flex flex-wrap items-center gap-2 border-t pt-3 text-xs"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          {selectedCategory && selectedCategory.subcategories.length > 0 && (
            <select
              aria-label="Subcategory"
              value={filters.subcategory}
              onChange={(e) => update('subcategory', e.target.value)}
              className="cursor-pointer rounded border px-2.5 py-1.5"
              style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--ink)' }}
            >
              <option value="all">All subcategories</option>
              {selectedCategory.subcategories.map((sub) => (
                <option key={sub.slug} value={sub.slug}>
                  {sub.name}
                </option>
              ))}
            </select>
          )}

          <select
            aria-label="Region filter"
            value={filters.region}
            onChange={(e) => update('region', e.target.value)}
            className="cursor-pointer rounded border px-2.5 py-1.5"
            style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--ink)' }}
          >
            <option value="all">All regions</option>
            {REGIONS.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>

          <select
            aria-label="Time period filter"
            value={filters.period}
            onChange={(e) => update('period', e.target.value)}
            className="cursor-pointer rounded border px-2.5 py-1.5"
            style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--ink)' }}
          >
            <option value="all">Any time period</option>
            <option value="long-run">Long-run (30+ yrs)</option>
            <option value="recent">Since 2000</option>
            <option value="snapshot">Single-year snapshot</option>
          </select>

          <button
            type="button"
            onClick={resetAll}
            className="cursor-pointer rounded border px-2.5 py-1.5 font-medium hover:opacity-85"
            style={{ borderColor: 'var(--border)', color: 'var(--ink-secondary)' }}
          >
            Clear filters
          </button>

          <div className="ml-auto flex items-center gap-3">
            <span className="tabular-nums" style={{ color: 'var(--ink-muted)' }}>
              Showing <strong>{displayed.length}</strong> of <strong>{filtered.length}</strong> charts
            </span>
            <div className="inline-flex rounded border" style={{ borderColor: 'var(--border)' }}>
              <button
                type="button"
                onClick={() => update('view', 'grid')}
                aria-label="Grid view"
                aria-pressed={filters.view === 'grid'}
                className="inline-flex h-7 w-7 cursor-pointer items-center justify-center"
                style={{
                  backgroundColor: filters.view === 'grid' ? 'var(--wda-blue-soft)' : 'transparent',
                  color: filters.view === 'grid' ? 'var(--wda-blue-text)' : 'var(--ink-muted)',
                }}
              >
                <GridIcon size={14} />
              </button>
              <button
                type="button"
                onClick={() => update('view', 'list')}
                aria-label="List view"
                aria-pressed={filters.view === 'list'}
                className="inline-flex h-7 w-7 cursor-pointer items-center justify-center border-l"
                style={{
                  borderColor: 'var(--border)',
                  backgroundColor: filters.view === 'list' ? 'var(--wda-blue-soft)' : 'transparent',
                  color: filters.view === 'list' ? 'var(--wda-blue-text)' : 'var(--ink-muted)',
                }}
              >
                <ListIcon size={14} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Results */}
      {displayed.length === 0 ? (
        <div className="wda-card p-10 text-center">
          <h3 className="font-editorial text-xl font-bold" style={{ color: 'var(--ink)' }}>
            No matching charts found
          </h3>
          <p className="mt-1 text-sm" style={{ color: 'var(--ink-muted)' }}>
            Try adjusting your search keywords, category, or chart-type filter.
          </p>
          <button
            type="button"
            onClick={resetAll}
            className="mt-4 cursor-pointer rounded-md px-4 py-2 text-xs font-semibold text-white"
            style={{ backgroundColor: 'var(--wda-blue)' }}
          >
            Reset all filters
          </button>
        </div>
      ) : filters.view === 'grid' ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {displayed.map((chart) => (
            <ChartCard key={chart.id} chart={chart} mode="grid" />
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          {displayed.map((chart) => (
            <ChartCard key={chart.id} chart={chart} mode="list" />
          ))}
        </div>
      )}

      {hasMore && (
        <div className="mt-8 text-center">
          <button
            type="button"
            onClick={() => setVisibleCount((c) => c + pageSize)}
            className="cursor-pointer rounded-md border px-5 py-2.5 text-sm font-semibold hover:opacity-90"
            style={{
              backgroundColor: 'var(--surface)',
              borderColor: 'var(--border-strong)',
              color: 'var(--ink)',
            }}
          >
            Load more charts ({filtered.length - displayed.length} remaining)
          </button>
        </div>
      )}
    </div>
  );
}
