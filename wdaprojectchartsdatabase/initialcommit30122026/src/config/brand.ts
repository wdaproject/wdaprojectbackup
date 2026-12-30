import type { AspectRatioPreset, BrandPillar, ChartTypeId } from '@/lib/types';

export const BRAND = {
  name: 'WDA Charts Database',
  shortName: 'WDA Charts',
  parentName: 'World Data Analysis Project',
  acronym: 'WDA',
  flagshipName: 'DataStatViz',
  flagshipUrl: process.env.NEXT_PUBLIC_DATASTATVIZ_URL || 'https://datastatviz.org',
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || 'https://www.worlddataanalysis.com',
  headline: 'Explore Our World Through Data.',
  supporting:
    'Discover interactive D3.js charts revealing the patterns, trends, and insights shaping our world.',
  demoBannerText:
    'Preview Mode: Charts currently display clearly labelled demonstration fixtures until the shared WDA Node.js / Django APIs and official GitHub datasets are connected.',
} as const;

export const PILLAR_COLORS: Record<
  BrandPillar,
  { solid: string; soft: string; text: string; label: string; cssVar: string }
> = {
  green: {
    solid: '#1b6b45',
    soft: 'var(--wda-green-soft)',
    text: 'var(--wda-green-text)',
    label: 'Life & Environment',
    cssVar: 'var(--wda-green)',
  },
  brown: {
    solid: '#7c4d2b',
    soft: 'var(--wda-brown-soft)',
    text: 'var(--wda-brown-text)',
    label: 'Land & Economy',
    cssVar: 'var(--wda-brown)',
  },
  blue: {
    solid: '#145c8e',
    soft: 'var(--wda-blue-soft)',
    text: 'var(--wda-blue-text)',
    label: 'Water, Tech & Society',
    cssVar: 'var(--wda-blue)',
  },
};

export const CHART_PALETTE = [
  'var(--chart-series-1)',
  'var(--chart-series-2)',
  'var(--chart-series-3)',
  'var(--chart-series-4)',
  'var(--chart-series-5)',
  'var(--chart-series-6)',
  'var(--chart-series-7)',
  'var(--chart-series-8)',
] as const;

export const NAV_ITEMS = [
  { href: '/', label: 'Home' },
  { href: '/charts', label: 'Explore Charts' },
  { href: '/categories', label: 'Categories', hasDropdown: true },
  { href: '/latest', label: 'Latest' },
  { href: '/popular', label: 'Popular' },
  { href: '/about', label: 'About' },
] as const;

export const CHART_TYPE_LABELS: Record<ChartTypeId, string> = {
  line: 'Line Chart',
  'multi-line': 'Multi-Line Chart',
  area: 'Area Chart',
  'stacked-area': 'Stacked Area',
  'indexed-line': 'Indexed Line',
  bar: 'Bar Chart',
  'grouped-bar': 'Grouped Bar',
  'stacked-bar': 'Stacked Bar',
  'horizontal-bar': 'Horizontal Bar',
  donut: 'Donut Chart',
  scatter: 'Scatter Plot',
  bubble: 'Bubble Chart',
  choropleth: 'Choropleth Map',
};

export const ASPECT_RATIO_PRESETS: Array<{
  id: AspectRatioPreset;
  label: string;
  hint: string;
  ratio?: number;
}> = [
  { id: 'auto', label: 'Auto', hint: 'Responsive web layout' },
  { id: '16:9', label: '16:9', hint: 'YouTube / Desktop', ratio: 16 / 9 },
  { id: '4:5', label: '4:5', hint: 'Instagram Feed / LinkedIn', ratio: 4 / 5 },
  { id: '1:1', label: '1:1', hint: 'Square Social Post', ratio: 1 },
  { id: '9:16', label: '9:16', hint: 'Reels / Shorts / TikTok', ratio: 9 / 16 },
];

export const DATA_ORIGIN_LABELS: Record<
  'node' | 'django' | 'github' | 'cache' | 'demo',
  string
> = {
  node: 'Node.js API',
  django: 'Django API',
  github: 'GitHub Fallback',
  cache: 'Cached Snapshot',
  demo: 'Demonstration Fixture',
};

export const REGIONS = [
  'World',
  'Africa',
  'Asia',
  'Europe',
  'North America',
  'South America',
  'Oceania',
] as const;
