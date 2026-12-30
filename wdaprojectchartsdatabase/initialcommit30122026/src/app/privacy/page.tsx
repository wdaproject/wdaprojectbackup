import type { Metadata } from 'next';
import { Breadcrumbs } from '@/components/shared/Breadcrumbs';
import { BRAND } from '@/config/brand';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: `Privacy policy for the ${BRAND.name}.`,
};

export default function PrivacyPage() {
  return (
    <div className="wda-container max-w-3xl py-8 sm:py-10">
      <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Privacy Policy' }]} />
      <h1 className="font-editorial text-3xl font-bold sm:text-4xl" style={{ color: 'var(--ink)' }}>
        Privacy Policy
      </h1>
      <div className="mt-4 space-y-3 text-sm leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
        <p>
          The {BRAND.name} respects visitor privacy. Theme preference (`light`, `dark`, or
          `system`) and validated chart dataset fallback snapshots are stored strictly in your
          browser&rsquo;s local storage and are never sold to third parties.
        </p>
        <p>
          When live analytics is enabled on the shared WDA Node.js backend, aggregated chart view
          counts will be collected solely to power the Popular Charts ranking without intrusive
          tracking.
        </p>
      </div>
    </div>
  );
}
