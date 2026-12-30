import type { Metadata } from 'next';
import { Breadcrumbs } from '@/components/shared/Breadcrumbs';
import { BRAND } from '@/config/brand';

export const metadata: Metadata = {
  title: 'Terms of Service',
  description: `Terms of service and dataset attribution rules for the ${BRAND.name}.`,
};

export default function TermsPage() {
  return (
    <div className="wda-container max-w-3xl py-8 sm:py-10">
      <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Terms of Service' }]} />
      <h1 className="font-editorial text-3xl font-bold sm:text-4xl" style={{ color: 'var(--ink)' }}>
        Terms of Service
      </h1>
      <div className="mt-4 space-y-3 text-sm leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
        <p>
          Charts marked as <strong>Demonstration Data</strong> are illustrative placeholders for
          platform preview and testing only. Do not cite demonstration fixtures in published
          research, journalism, or policy decisions.
        </p>
        <p>
          Once verified datasets are published, downloadable CSV/JSON exports remain subject to
          their respective original source licenses displayed on each chart page.
        </p>
      </div>
    </div>
  );
}
