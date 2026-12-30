import Link from 'next/link';
import { BrandLogo } from '@/components/shared/Icons';
import { BRAND } from '@/config/brand';
import { CATEGORIES } from '@/config/categories';

export function Footer() {
  const topCategories = CATEGORIES.slice(0, 6);

  return (
    <footer
      className="mt-16 border-t"
      style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border)' }}
    >
      <div className="wda-container py-12">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <BrandLogo />
            <p className="mt-3 max-w-sm text-sm leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
              The dedicated interactive chart repository of the {BRAND.parentName} ({BRAND.acronym}).
              Every visualization is powered exclusively by D3.js with a resilient backend-first and
              GitHub fallback architecture.
            </p>
            <div className="mt-4 flex flex-wrap gap-2 text-[11px] font-medium">
              <span
                className="inline-flex items-center gap-1.5 rounded border px-2 py-0.5"
                style={{
                  borderColor: 'var(--border)',
                  color: 'var(--wda-green-text)',
                  backgroundColor: 'var(--wda-green-soft)',
                }}
              >
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: 'var(--wda-green)' }} />
                Green: Life
              </span>
              <span
                className="inline-flex items-center gap-1.5 rounded border px-2 py-0.5"
                style={{
                  borderColor: 'var(--border)',
                  color: 'var(--wda-brown-text)',
                  backgroundColor: 'var(--wda-brown-soft)',
                }}
              >
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: 'var(--wda-brown)' }} />
                Brown: Land
              </span>
              <span
                className="inline-flex items-center gap-1.5 rounded border px-2 py-0.5"
                style={{
                  borderColor: 'var(--border)',
                  color: 'var(--wda-blue-text)',
                  backgroundColor: 'var(--wda-blue-soft)',
                }}
              >
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: 'var(--wda-blue)' }} />
                Blue: Water &amp; Sky
              </span>
            </div>
          </div>

          <div>
            <h4 className="mb-3 text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--ink)' }}>
              Explore
            </h4>
            <ul className="space-y-2 text-sm" style={{ color: 'var(--ink-secondary)' }}>
              <li><Link href="/charts" className="hover:underline">Explore All Charts</Link></li>
              <li><Link href="/categories" className="hover:underline">Categories</Link></li>
              <li><Link href="/latest" className="hover:underline">Latest Charts</Link></li>
              <li><Link href="/popular" className="hover:underline">Popular Charts</Link></li>
              <li><Link href="/search" className="hover:underline">Search Library</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="mb-3 text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--ink)' }}>
              Categories
            </h4>
            <ul className="space-y-2 text-sm" style={{ color: 'var(--ink-secondary)' }}>
              {topCategories.map((cat) => (
                <li key={cat.slug}>
                  <Link href={`/categories/${cat.slug}`} className="hover:underline">
                    {cat.shortName}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="mb-3 text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--ink)' }}>
              WDA Ecosystem
            </h4>
            <ul className="space-y-2 text-sm" style={{ color: 'var(--ink-secondary)' }}>
              <li>
                <a
                  href={BRAND.flagshipUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium hover:underline"
                  style={{ color: 'var(--wda-green-text)' }}
                >
                  {BRAND.flagshipName} (Flagship) ↗
                </a>
              </li>
              <li><Link href="/sources" className="hover:underline">Sources &amp; Methodology</Link></li>
              <li><Link href="/about" className="hover:underline">About</Link></li>
              <li><Link href="/contact" className="hover:underline">Contact</Link></li>
              <li><Link href="/privacy" className="hover:underline">Privacy Policy</Link></li>
              <li><Link href="/terms" className="hover:underline">Terms of Service</Link></li>
            </ul>
          </div>
        </div>

        <div
          className="mt-10 flex flex-col gap-3 border-t pt-6 text-xs sm:flex-row sm:items-center sm:justify-between"
          style={{ borderColor: 'var(--border)', color: 'var(--ink-muted)' }}
        >
          <p>© 2026 {BRAND.name} — {BRAND.parentName} ({BRAND.acronym}).</p>
          <p className="max-w-lg sm:text-right">
            Charts currently render clearly labelled <strong>demonstration fixtures</strong> pending
            connection to verified WDA Django/Node.js APIs and GitHub datasets.
          </p>
        </div>
      </div>
      <div className="wda-triad-rule" aria-hidden="true" />
    </footer>
  );
}
