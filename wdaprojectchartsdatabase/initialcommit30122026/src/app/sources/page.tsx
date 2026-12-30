import type { Metadata } from 'next';
import { Breadcrumbs } from '@/components/shared/Breadcrumbs';
import { CHART_CATALOG } from '@/lib/data/chartCatalog';

export const metadata: Metadata = {
  title: 'Data Sources & Methodology',
  description:
    'Transparency guide detailing the WDA backend-first retrieval pipeline, GitHub fallback architecture, and dataset registry.',
};

export default function SourcesPage() {
  return (
    <div className="wda-container py-8 sm:py-10">
      <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Sources & Methodology' }]} />

      <header className="mb-8 max-w-3xl">
        <h1 className="font-editorial text-3xl font-bold sm:text-4xl" style={{ color: 'var(--ink)' }}>
          Data Sources &amp; Methodology
        </h1>
        <p className="mt-2 text-sm leading-relaxed sm:text-base" style={{ color: 'var(--ink-secondary)' }}>
          Accuracy and transparency are foundational to the WDA Charts Database. Every chart links
          directly to its dataset identifier, backend target, GitHub fallback location, version,
          units, and limitations.
        </p>
      </header>

      <section className="wda-card mb-8 p-5">
        <h2 className="font-editorial text-xl font-bold" style={{ color: 'var(--ink)' }}>
          Retrieval Sequence
        </h2>
        <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-sm" style={{ color: 'var(--ink-secondary)' }}>
          <li>Request the designated shared WDA backend (<strong>Node.js</strong> for catalog/metadata, <strong>Django</strong> for statistical datasets) with a configurable 3-second timeout.</li>
          <li>Validate every response schema strictly. Corrupted backend responses fail loudly and are never silently replaced.</li>
          <li>If a backend times out, is sleeping, or is unreachable, fetch the matching CSV/JSON dataset from GitHub (<code>wdaprojectdatasets</code>).</li>
          <li>If both live sources fail, serve a previously validated cached snapshot marked with a visible stale-data notice.</li>
          <li>During preview development without connected APIs, render clearly labelled demonstration fixtures.</li>
        </ol>
      </section>

      <section className="wda-card overflow-hidden">
        <div className="wda-scroll-x">
          <table className="w-full min-w-[700px] text-left text-xs">
            <thead style={{ backgroundColor: 'var(--bg-subtle)', color: 'var(--ink-secondary)' }}>
              <tr>
                <th className="px-4 py-3 font-semibold">Chart</th>
                <th className="px-4 py-3 font-semibold">Dataset ID</th>
                <th className="px-4 py-3 font-semibold">Backend</th>
                <th className="px-4 py-3 font-semibold">GitHub Fallback Path</th>
                <th className="px-4 py-3 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
              {CHART_CATALOG.map((chart) => (
                <tr key={chart.id}>
                  <td className="px-4 py-3 font-semibold" style={{ color: 'var(--ink)' }}>
                    {chart.title}
                  </td>
                  <td className="px-4 py-3 font-mono" style={{ color: 'var(--ink-secondary)' }}>
                    {chart.dataSource.datasetId}
                  </td>
                  <td className="px-4 py-3 uppercase" style={{ color: 'var(--wda-blue-text)' }}>
                    {chart.dataSource.preferredBackend}
                  </td>
                  <td className="px-4 py-3 font-mono" style={{ color: 'var(--ink-muted)' }}>
                    {chart.dataSource.githubPath}
                  </td>
                  <td className="px-4 py-3">
                    {chart.isDemoData ? (
                      <span className="wda-demo-pill">Demo Fixture</span>
                    ) : (
                      <span className="wda-source-pill">Verified</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
