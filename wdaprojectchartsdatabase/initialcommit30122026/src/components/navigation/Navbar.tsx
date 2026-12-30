'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTheme } from '@/components/layout/ThemeProvider';
import { GlobalSearchModal } from '@/components/navigation/GlobalSearchModal';
import {
  BrandLogo,
  ChevronDownIcon,
  CloseIcon,
  MenuIcon,
  MonitorIcon,
  MoonIcon,
  SearchIcon,
  SunIcon,
} from '@/components/shared/Icons';
import { BRAND, NAV_ITEMS, PILLAR_COLORS } from '@/config/brand';
import { CATEGORIES } from '@/config/categories';

export function Navbar() {
  const pathname = usePathname();
  const { preference, resolvedTheme, cycleTheme } = useTheme();
  const [mobileOpenForPath, setMobileOpenForPath] = useState<string | null>(null);
  const [categoriesOpenForPath, setCategoriesOpenForPath] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);

  const mobileOpen = mobileOpenForPath === pathname;
  const categoriesOpen = categoriesOpenForPath === pathname;
  const setMobileOpen = (next: boolean) => setMobileOpenForPath(next ? pathname : null);
  const setCategoriesOpen = (next: boolean) => setCategoriesOpenForPath(next ? pathname : null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const isActive = (href: string) =>
    href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`);

  const themeLabel =
    preference === 'system'
      ? `Theme: System (${resolvedTheme})`
      : `Theme: ${preference === 'dark' ? 'Dark' : 'Light'}`;

  return (
    <>
      <div className="wda-triad-rule" aria-hidden="true" />
      <header
        className="sticky top-0 z-40 border-b"
        style={{
          backgroundColor: 'var(--surface)',
          borderColor: 'var(--border)',
        }}
      >
        <div className="wda-container flex h-15 items-center justify-between gap-3">
          <Link href="/" className="shrink-0" aria-label={`${BRAND.name} home`}>
            <BrandLogo />
          </Link>

          {/* Desktop Navigation */}
          <nav aria-label="Main navigation" className="hidden items-center gap-0.5 lg:flex">
            {NAV_ITEMS.map((item) => {
              const active = isActive(item.href);
              if ('hasDropdown' in item && item.hasDropdown) {
                return (
                  <div
                    key={item.href}
                    className="relative"
                    onMouseEnter={() => setCategoriesOpen(true)}
                    onMouseLeave={() => setCategoriesOpen(false)}
                  >
                    <Link
                      href={item.href}
                      onFocus={() => setCategoriesOpen(true)}
                      className="inline-flex items-center gap-1 rounded px-2.5 py-1.5 text-[13px] font-medium"
                      style={{
                        color: active ? 'var(--wda-blue-text)' : 'var(--ink-secondary)',
                        backgroundColor: active ? 'var(--wda-blue-soft)' : 'transparent',
                      }}
                    >
                      {item.label}
                      <ChevronDownIcon size={13} />
                    </Link>

                    {categoriesOpen && (
                      <div className="absolute left-0 top-full z-50 w-[560px] pt-1.5">
                        <div
                          className="wda-card grid grid-cols-2 gap-1 p-3 shadow-lg"
                          style={{ backgroundColor: 'var(--surface)' }}
                        >
                          {CATEGORIES.slice(0, 12).map((cat) => (
                            <Link
                              key={cat.slug}
                              href={`/categories/${cat.slug}`}
                              onClick={() => setCategoriesOpen(false)}
                              className="flex items-start gap-2 rounded px-2.5 py-2 text-xs hover:opacity-85"
                            >
                              <span
                                className="mt-1 h-2 w-2 shrink-0 rounded-full"
                                style={{ backgroundColor: PILLAR_COLORS[cat.pillar].cssVar }}
                              />
                              <span>
                                <span className="block font-semibold" style={{ color: 'var(--ink)' }}>
                                  {cat.name}
                                </span>
                                <span className="line-clamp-1" style={{ color: 'var(--ink-muted)' }}>
                                  {cat.subcategories.map((s) => s.name).join(' · ')}
                                </span>
                              </span>
                            </Link>
                          ))}
                          <div
                            className="col-span-2 mt-1 flex items-center justify-between border-t px-2.5 pt-2 text-xs"
                            style={{ borderColor: 'var(--border-subtle)' }}
                          >
                            <span style={{ color: 'var(--ink-muted)' }}>
                              {CATEGORIES.length} scalable knowledge domains
                            </span>
                            <Link
                              href="/categories"
                              onClick={() => setCategoriesOpen(false)}
                              className="font-semibold hover:underline"
                              style={{ color: 'var(--wda-blue-text)' }}
                            >
                              All {CATEGORIES.length} categories →
                            </Link>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              }

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="rounded px-2.5 py-1.5 text-[13px] font-medium"
                  style={{
                    color: active ? 'var(--wda-blue-text)' : 'var(--ink-secondary)',
                    backgroundColor: active ? 'var(--wda-blue-soft)' : 'transparent',
                  }}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="inline-flex cursor-pointer items-center gap-2 rounded-md border px-2.5 py-1.5 text-xs font-medium"
              style={{
                borderColor: 'var(--border)',
                color: 'var(--ink-secondary)',
                backgroundColor: 'var(--bg-subtle)',
              }}
              aria-label="Open chart search"
            >
              <SearchIcon size={15} />
              <span className="hidden sm:inline">Search</span>
              <kbd
                className="hidden rounded border px-1 font-mono text-[10px] md:inline"
                style={{ borderColor: 'var(--border-strong)', color: 'var(--ink-subtle)' }}
              >
                ⌘K
              </kbd>
            </button>

            <button
              type="button"
              onClick={cycleTheme}
              aria-label={`${themeLabel}. Click to cycle light, dark, and system themes.`}
              title={themeLabel}
              className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-md border px-2 text-xs font-medium"
              style={{
                borderColor: 'var(--border)',
                color: 'var(--ink-secondary)',
                backgroundColor: 'var(--surface)',
              }}
            >
              {preference === 'system' ? (
                <MonitorIcon size={15} />
              ) : resolvedTheme === 'dark' ? (
                <MoonIcon size={15} />
              ) : (
                <SunIcon size={15} />
              )}
              <span className="hidden text-[11px] capitalize sm:inline">{preference}</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Toggle navigation menu"
              aria-expanded={mobileOpen}
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border lg:hidden"
              style={{
                borderColor: 'var(--border)',
                color: 'var(--ink)',
                backgroundColor: 'var(--surface)',
              }}
            >
              {mobileOpen ? <CloseIcon size={18} /> : <MenuIcon size={18} />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div
            className="border-t lg:hidden"
            style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
          >
            <nav aria-label="Mobile navigation" className="wda-container py-3">
              <ul className="grid grid-cols-1 gap-1 sm:grid-cols-2">
                {NAV_ITEMS.map((item) => {
                  const active = isActive(item.href);
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={() => setMobileOpen(false)}
                        className="block rounded px-3 py-2 text-sm font-medium"
                        style={{
                          backgroundColor: active ? 'var(--wda-blue-soft)' : 'transparent',
                          color: active ? 'var(--wda-blue-text)' : 'var(--ink)',
                        }}
                      >
                        {item.label}
                      </Link>
                    </li>
                  );
                })}
                <li>
                  <Link
                    href="/sources"
                    onClick={() => setMobileOpen(false)}
                    className="block rounded px-3 py-2 text-sm font-medium"
                    style={{ color: 'var(--ink-secondary)' }}
                  >
                    Sources &amp; Methodology
                  </Link>
                </li>
                <li>
                  <a
                    href={BRAND.flagshipUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block rounded px-3 py-2 text-sm font-medium"
                    style={{ color: 'var(--wda-green-text)' }}
                  >
                    DataStatViz Flagship ↗
                  </a>
                </li>
              </ul>
            </nav>
          </div>
        )}
      </header>

      <GlobalSearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}
