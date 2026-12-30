import Link from 'next/link';
import { CategoryIcon } from '@/components/shared/Icons';
import { PILLAR_COLORS } from '@/config/brand';
import type { ChartCategory } from '@/lib/types';

interface CategoryCardProps {
  category: ChartCategory;
  count: number;
}

export function CategoryCard({ category, count }: CategoryCardProps) {
  const pillar = PILLAR_COLORS[category.pillar];

  return (
    <Link
      href={`/categories/${category.slug}`}
      className="wda-card-interactive flex h-full flex-col justify-between p-4"
    >
      <div>
        <div className="flex items-start justify-between gap-3">
          <span
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md"
            style={{ backgroundColor: pillar.soft, color: pillar.text }}
          >
            <CategoryIcon name={category.iconName} size={18} />
          </span>
          <span
            className="rounded px-2 py-0.5 font-mono text-[11px] font-semibold tabular-nums"
            style={{ backgroundColor: 'var(--bg-subtle)', color: 'var(--ink-secondary)' }}
          >
            {count} {count === 1 ? 'chart' : 'charts'}
          </span>
        </div>

        <h3 className="font-editorial mt-3 text-base font-bold leading-snug" style={{ color: 'var(--ink)' }}>
          {category.name}
        </h3>
        <p className="mt-1 line-clamp-2 text-xs leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
          {category.description}
        </p>
      </div>

      <div className="mt-3 text-[11px] font-semibold" style={{ color: pillar.text }}>
        Browse category →
      </div>
    </Link>
  );
}
