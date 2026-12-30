import type { Metadata } from 'next';
import Link from 'next/link';
import { Breadcrumbs } from '@/components/shared/Breadcrumbs';
import { BRAND } from '@/config/brand';

export const metadata: Metadata = {
  title: 'About',
  description:
    'Learn about the WDA Charts Database, its relationship with DataStatViz, and its D3.js visualization architecture.',
};

export default function AboutPage() {
  return (
    <div className="wda-container max-w-4xl py-8 sm:py-10">
      <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'About' }]} />

      <h1 className="font-editorial text-3xl font-bold sm:text-4xl" style={{ color: 'var(--ink)' }}>
        About {BRAND.name}
      </h1>
      <p className="mt-3 text-base leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
        The {BRAND.name} is the dedicated chart repository of the {BRAND.parentName} ({BRAND.acronym}).
        While <a href={BRAND.flagshipUrl} target="_blank" rel="noopener noreferrer" className="underline" style={{ color: 'var(--wda-blue-text)' }}>{BRAND.flagshipName}</a>{' '}
        focuses on in-depth research, analysis, and editorial storytelling, this platform organizes,
        renders, and distributes interactive visualizations covering every major domain of global
        knowledge.
      </p>

      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="wda-card p-5">
          <h2 className="font-editorial text-xl font-bold" style={{ color: 'var(--ink)' }}>
            100% D3.js Engine
          </h2>
          <p className="mt-2 text-sm leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
            Every chart is crafted exclusively with modular D3.js components — no Chart.js, Recharts,
            ECharts, Highcharts, or ApexCharts wrappers. This delivers full control over precision,
            accessibility, theme adaptation, and clean PNG/SVG export.
          </p>
        </div>

        <div className="wda-card p-5">
          <h2 className="font-editorial text-xl font-bold" style={{ color: 'var(--ink)' }}>
            Backend-First Resilience
          </h2>
          <p className="mt-2 text-sm leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
            Requests target the shared WDA Node.js and Django REST APIs first with a configurable
            timeout and circuit breaker, automatically falling back to GitHub-hosted CSV/JSON
            datasets and validated cached snapshots during outages or cold starts.
          </p>
        </div>
      </div>

      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/charts" className="rounded-md px-4 py-2 text-sm font-semibold text-white" style={{ backgroundColor: 'var(--wda-blue)' }}>
          Explore Charts
        </Link>
        <Link href="/sources" className="rounded-md border px-4 py-2 text-sm font-semibold" style={{ borderColor: 'var(--border-strong)', color: 'var(--ink)' }}>
          Sources &amp; Methodology
        </Link>
      </div>
    </div>
  );
}
