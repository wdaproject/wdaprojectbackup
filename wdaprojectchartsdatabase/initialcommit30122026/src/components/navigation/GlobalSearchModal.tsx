'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { CloseIcon, SearchIcon } from '@/components/shared/Icons';
import { CHART_TYPE_LABELS, PILLAR_COLORS } from '@/config/brand';
import { CATEGORIES } from '@/config/categories';
import { CHART_CATALOG } from '@/lib/data/chartCatalog';
import { matchesChartQuery } from '@/lib/data/catalogQueries';

interface GlobalSearchModalProps {
  open: boolean;
  onClose: () => void;
}

export function GlobalSearchModal({ open, onClose }: GlobalSearchModalProps) {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  const handleClose = () => {
    setQuery('');
    onClose();
  };

  useEffect(() => {
    if (!open) return;
    const timer = setTimeout(() => inputRef.current?.focus(), 20);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setQuery('');
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  const matchingCharts = useMemo(
    () => CHART_CATALOG.filter((c) => matchesChartQuery(c, query)).slice(0, 6),
    [query],
  );

  const matchingCategories = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return CATEGORIES.slice(0, 4);
    return CATEGORIES.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q) ||
        c.subcategories.some((s) => s.name.toLowerCase().includes(q)),
    ).slice(0, 4);
  }, [query]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const target = query.trim() ? `/search?q=${encodeURIComponent(query.trim())}` : '/charts';
    handleClose();
    router.push(target);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-16 sm:pt-24"
      style={{ backgroundColor: 'rgba(15, 20, 25, 0.55)' }}
      role="dialog"
      aria-modal="true"
      aria-label="Search WDA Charts Database"
      onClick={handleClose}
    >
      <div
        className="wda-card w-full max-w-2xl overflow-hidden shadow-2xl"
        style={{ backgroundColor: 'var(--surface)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <form
          onSubmit={handleSubmit}
          className="flex items-center gap-3 border-b px-4 py-3"
          style={{ borderColor: 'var(--border)' }}
        >
          <SearchIcon size={18} />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search charts, categories, countries, datasets, or chart types..."
            className="w-full bg-transparent text-sm outline-none sm:text-base"
            style={{ color: 'var(--ink)' }}
            aria-label="Search charts"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="cursor-pointer rounded px-2 py-1 text-xs font-medium"
              style={{ color: 'var(--ink-muted)' }}
            >
              Clear
            </button>
          )}
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close search"
            className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded border"
            style={{ borderColor: 'var(--border)', color: 'var(--ink-secondary)' }}
          >
            <CloseIcon size={16} />
          </button>
        </form>

        <div className="max-h-[65vh] overflow-y-auto p-4">
          <div>
            <div className="mb-2 flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--ink-muted)' }}>
              <span>{query ? `Charts (${matchingCharts.length})` : 'Featured & Recent Charts'}</span>
              <Link href="/charts" onClick={onClose} className="hover:underline" style={{ color: 'var(--wda-blue-text)' }}>
                View all charts →
              </Link>
            </div>
            {matchingCharts.length === 0 ? (
              <p className="rounded border px-3 py-4 text-center text-sm" style={{ borderColor: 'var(--border-subtle)', color: 'var(--ink-muted)' }}>
                No charts matched &ldquo;{query}&rdquo;. Try searching &ldquo;population&rdquo;, &ldquo;gdp&rdquo;, &ldquo;co2&rdquo;, or &ldquo;renewable&rdquo;.
              </p>
            ) : (
              <ul className="space-y-1">
                {matchingCharts.map((chart) => (
                  <li key={chart.id}>
                    <Link
                      href={`/charts/${chart.slug}`}
                      onClick={onClose}
                      className="flex items-start justify-between gap-3 rounded-md px-3 py-2 text-sm transition-colors hover:opacity-90"
                      style={{ backgroundColor: 'var(--bg-subtle)' }}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span
                            className="h-2 w-2 shrink-0 rounded-full"
                            style={{ backgroundColor: PILLAR_COLORS[chart.pillar].cssVar }}
                          />
                          <span className="truncate font-semibold" style={{ color: 'var(--ink)' }}>
                            {chart.title}
                          </span>
                        </div>
                        <p className="mt-0.5 line-clamp-1 pl-4 text-xs" style={{ color: 'var(--ink-muted)' }}>
                          {chart.shortDescription}
                        </p>
                      </div>
                      <span className="shrink-0 font-mono text-[10px]" style={{ color: 'var(--ink-subtle)' }}>
                        {CHART_TYPE_LABELS[chart.defaultChartType]}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {matchingCategories.length > 0 && (
            <div className="mt-5">
              <div className="mb-2 text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--ink-muted)' }}>
                Categories
              </div>
              <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                {matchingCategories.map((cat) => (
                  <Link
                    key={cat.slug}
                    href={`/categories/${cat.slug}`}
                    onClick={onClose}
                    className="rounded-md border px-3 py-2 text-xs hover:opacity-90"
                    style={{ borderColor: 'var(--border)', color: 'var(--ink-secondary)' }}
                  >
                    <span className="block font-semibold" style={{ color: 'var(--ink)' }}>
                      {cat.name}
                    </span>
                    <span className="line-clamp-1" style={{ color: 'var(--ink-muted)' }}>
                      {cat.subcategories.map((s) => s.name).join(' · ')}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>

        <div
          className="flex items-center justify-between border-t px-4 py-2 text-[11px]"
          style={{ borderColor: 'var(--border-subtle)', color: 'var(--ink-muted)', backgroundColor: 'var(--bg-subtle)' }}
        >
          <span>Press Enter to open full search results</span>
          <span className="font-mono">Esc to close</span>
        </div>
      </div>
    </div>
  );
}
