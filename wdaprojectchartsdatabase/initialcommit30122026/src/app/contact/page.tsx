import type { Metadata } from 'next';
import { Breadcrumbs } from '@/components/shared/Breadcrumbs';
import { BRAND } from '@/config/brand';

export const metadata: Metadata = {
  title: 'Contact',
  description: `Contact the ${BRAND.name} team regarding datasets, chart corrections, or ecosystem collaboration.`,
};

export default function ContactPage() {
  return (
    <div className="wda-container max-w-3xl py-8 sm:py-10">
      <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Contact' }]} />
      <h1 className="font-editorial text-3xl font-bold sm:text-4xl" style={{ color: 'var(--ink)' }}>
        Contact
      </h1>
      <p className="mt-3 text-sm leading-relaxed sm:text-base" style={{ color: 'var(--ink-secondary)' }}>
        Have feedback on a visualization, noticed a dataset discrepancy, or want to suggest a new
        chart category? Contact details and the integrated submission form will connect via the
        shared WDA Node.js backend prior to public launch.
      </p>
      <div className="wda-card mt-6 p-5 text-sm" style={{ color: 'var(--ink-secondary)' }}>
        <p>
          <strong>Platform:</strong> {BRAND.name} ({BRAND.parentName})
        </p>
        <p className="mt-1">
          <strong>Flagship site:</strong>{' '}
          <a href={BRAND.flagshipUrl} target="_blank" rel="noopener noreferrer" className="underline" style={{ color: 'var(--wda-blue-text)' }}>
            {BRAND.flagshipUrl}
          </a>
        </p>
        <p className="mt-1">
          <strong>Official domain:</strong> {BRAND.siteUrl}
        </p>
      </div>
    </div>
  );
}
