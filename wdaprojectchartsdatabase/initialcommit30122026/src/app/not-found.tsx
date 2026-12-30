import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="wda-container py-20 text-center">
      <p className="font-mono text-xs font-semibold uppercase tracking-widest" style={{ color: 'var(--wda-blue-text)' }}>
        404 · Page Not Found
      </p>
      <h1 className="font-editorial mt-2 text-4xl font-bold" style={{ color: 'var(--ink)' }}>
        We couldn&rsquo;t find that chart or page
      </h1>
      <p className="mx-auto mt-3 max-w-md text-sm" style={{ color: 'var(--ink-muted)' }}>
        It may have been moved, renamed, or is not yet published in the WDA Charts Database.
      </p>
      <div className="mt-6 flex justify-center gap-3">
        <Link href="/charts" className="rounded-md px-4 py-2 text-sm font-semibold text-white" style={{ backgroundColor: 'var(--wda-blue)' }}>
          Explore Charts
        </Link>
        <Link href="/" className="rounded-md border px-4 py-2 text-sm font-semibold" style={{ borderColor: 'var(--border-strong)', color: 'var(--ink)' }}>
          Return Home
        </Link>
      </div>
    </div>
  );
}
