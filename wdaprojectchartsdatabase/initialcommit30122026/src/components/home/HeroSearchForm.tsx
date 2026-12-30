'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { SearchIcon } from '@/components/shared/Icons';

const SUGGESTED_QUERIES = [
  'Population',
  'GDP',
  'CO₂ Emissions',
  'Renewable Energy',
  'Urbanization',
  'Trade',
];

export function HeroSearchForm() {
  const [query, setQuery] = useState('');
  const router = useRouter();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const target = query.trim() ? `/search?q=${encodeURIComponent(query.trim())}` : '/charts';
    router.push(target);
  };

  return (
    <div className="mt-6 max-w-xl">
      <form onSubmit={handleSubmit} className="flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <label htmlFor="hero-chart-search" className="sr-only">
            Search the WDA Charts Database
          </label>
          <SearchIcon
            size={17}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 opacity-60"
          />
          <input
            id="hero-chart-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search population, GDP, emissions, countries..."
            className="w-full rounded-md border py-2.5 pl-10 pr-3 text-sm outline-none"
            style={{
              backgroundColor: 'var(--surface)',
              borderColor: 'var(--border-strong)',
              color: 'var(--ink)',
            }}
          />
        </div>
        <button
          type="submit"
          className="cursor-pointer rounded-md px-5 py-2.5 text-sm font-semibold text-white hover:opacity-90"
          style={{ backgroundColor: 'var(--wda-blue)' }}
        >
          Search Charts
        </button>
      </form>

      <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-xs" style={{ color: 'var(--ink-muted)' }}>
        <span>Popular topics:</span>
        {SUGGESTED_QUERIES.map((term) => (
          <button
            key={term}
            type="button"
            onClick={() => router.push(`/search?q=${encodeURIComponent(term)}`)}
            className="cursor-pointer rounded border px-2 py-0.5 font-medium hover:opacity-85"
            style={{
              backgroundColor: 'var(--surface)',
              borderColor: 'var(--border)',
              color: 'var(--ink-secondary)',
            }}
          >
            {term}
          </button>
        ))}
      </div>
    </div>
  );
}
