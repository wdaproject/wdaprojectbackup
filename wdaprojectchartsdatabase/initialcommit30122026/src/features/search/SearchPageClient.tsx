'use client';

import { useMemo } from 'react';
import { useSearchParams } from 'next/navigation';
import { ChartExplorerClient } from '@/features/chart-explorer/ChartExplorerClient';
import { CHART_CATALOG } from '@/lib/data/chartCatalog';
import { getSearchSuggestions } from '@/lib/data/catalogQueries';
import Link from 'next/link';

export function SearchPageClient() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get('q') ?? '';
  const suggestions = useMemo(() => getSearchSuggestions(initialQuery, 8), [initialQuery]);

  return (
    <div>
      {suggestions.length > 0 && (
        <div className="mb-4 flex flex-wrap items-center gap-1.5 text-xs" style={{ color: 'var(--ink-muted)' }}>
          <span>Suggestions:</span>
          {suggestions.map((term) => (
            <Link
              key={term}
              href={`/search?q=${encodeURIComponent(term)}`}
              className="rounded border px-2 py-0.5 font-medium hover:opacity-85"
              style={{
                backgroundColor: 'var(--surface)',
                borderColor: 'var(--border)',
                color: 'var(--ink-secondary)',
              }}
            >
              {term}
            </Link>
          ))}
        </div>
      )}

      <ChartExplorerClient
        key={initialQuery}
        charts={CHART_CATALOG}
        initialQuery={initialQuery}
      />
    </div>
  );
}
