import type { ChartCategory } from '@/lib/types';

/**
 * Scalable category & subcategory taxonomy (16 initial knowledge domains).
 * Adding a new category or subcategory here automatically generates routes,
 * filters, navigation links, and sitemap entries without rewriting UI code.
 */
export const CATEGORIES: ChartCategory[] = [
  {
    slug: 'population',
    name: 'Population & Demographics',
    shortName: 'Population',
    description:
      'Global population growth, continental shares, country totals, urbanization, fertility, and age structure.',
    pillar: 'blue',
    iconName: 'users',
    subcategories: [
      {
        slug: 'world-population',
        name: 'World Population',
        description: 'Long-run global population counts, growth rates, and historical milestones.',
      },
      {
        slug: 'continental-population',
        name: 'Population by Continent',
        description: 'Regional distribution and demographic shifts across world continents.',
      },
      {
        slug: 'country-population',
        name: 'Country Population',
        description: 'Comparisons of national population trajectories across major economies.',
      },
      {
        slug: 'urbanization',
        name: 'Urbanization',
        description: 'Urban and rural population shares and global city expansion.',
      },
    ],
  },
  {
    slug: 'geography',
    name: 'Geography',
    shortName: 'Geography',
    description: 'Land area, continents, borders, coastline, elevation, and spatial distributions.',
    pillar: 'brown',
    iconName: 'globe',
    subcategories: [
      { slug: 'land-area', name: 'Land Area', description: 'National and continental land area metrics.' },
      { slug: 'regions', name: 'Regional Profiles', description: 'Cross-regional geographic indicators.' },
    ],
  },
  {
    slug: 'economics',
    name: 'Economics',
    shortName: 'Economics',
    description: 'GDP growth, GDP per capita, inflation, productivity, labor markets, and income.',
    pillar: 'brown',
    iconName: 'trending',
    subcategories: [
      { slug: 'gdp', name: 'GDP & Growth', description: 'Real and nominal economic output over time.' },
      { slug: 'gdp-per-capita', name: 'GDP per Capita', description: 'Average output per resident across economies.' },
      { slug: 'inflation', name: 'Inflation', description: 'Consumer price changes and macroeconomic stability.' },
    ],
  },
  {
    slug: 'finance',
    name: 'Finance',
    shortName: 'Finance',
    description: 'Public debt, banking, markets, foreign investment, currencies, and capital flows.',
    pillar: 'brown',
    iconName: 'coins',
    subcategories: [
      { slug: 'public-finance', name: 'Public Finance', description: 'Government debt, revenue, and fiscal balances.' },
      { slug: 'investment', name: 'Capital & Investment', description: 'Foreign direct investment and savings rates.' },
    ],
  },
  {
    slug: 'trade',
    name: 'Trade & Globalization',
    shortName: 'Trade',
    description: 'Merchandise and services trade, openness ratios, tariffs, and global supply chains.',
    pillar: 'blue',
    iconName: 'swap',
    subcategories: [
      { slug: 'global-trade', name: 'Global Trade Flows', description: 'Aggregate exports, imports, and trade shares of GDP.' },
      { slug: 'supply-chains', name: 'Supply Chains', description: 'Shipping, logistics, and manufacturing trade.' },
    ],
  },
  {
    slug: 'technology',
    name: 'Technology & AI',
    shortName: 'Technology & AI',
    description: 'Internet adoption, computing, AI research, semiconductors, and digital connectivity.',
    pillar: 'blue',
    iconName: 'cpu',
    subcategories: [
      { slug: 'connectivity', name: 'Connectivity', description: 'Broadband, mobile, and internet access metrics.' },
      { slug: 'artificial-intelligence', name: 'Artificial Intelligence', description: 'AI benchmarks, compute trends, and adoption.' },
    ],
  },
  {
    slug: 'environment',
    name: 'Environment & Climate',
    shortName: 'Environment',
    description: 'Greenhouse gas emissions, forests, biodiversity, air quality, and temperature anomalies.',
    pillar: 'green',
    iconName: 'leaf',
    subcategories: [
      { slug: 'emissions', name: 'CO₂ & Emissions', description: 'Carbon dioxide and greenhouse gas trajectories.' },
      { slug: 'biodiversity', name: 'Forests & Biodiversity', description: 'Land cover, deforestation, and conservation metrics.' },
    ],
  },
  {
    slug: 'energy',
    name: 'Energy',
    shortName: 'Energy',
    description: 'Renewable electricity, solar and wind capacity, fossil fuels, and energy intensity.',
    pillar: 'green',
    iconName: 'bolt',
    subcategories: [
      { slug: 'renewables', name: 'Renewable Energy', description: 'Solar, wind, hydro, and geothermal generation growth.' },
      { slug: 'electricity', name: 'Electricity Mix', description: 'Power generation sources and grid access.' },
    ],
  },
  {
    slug: 'education',
    name: 'Education',
    shortName: 'Education',
    description: 'Literacy rates, school enrollment, educational attainment, and research spending.',
    pillar: 'blue',
    iconName: 'book',
    subcategories: [
      { slug: 'attainment', name: 'Attainment & Literacy', description: 'Global literacy and years of schooling.' },
    ],
  },
  {
    slug: 'healthcare',
    name: 'Healthcare',
    shortName: 'Healthcare',
    description: 'Life expectancy, vaccination coverage, mortality indicators, and health expenditure.',
    pillar: 'green',
    iconName: 'heart',
    subcategories: [
      { slug: 'life-expectancy', name: 'Life Expectancy', description: 'Long-term health and longevity indicators.' },
    ],
  },
  {
    slug: 'agriculture',
    name: 'Agriculture',
    shortName: 'Agriculture',
    description: 'Crop yields, food supply, irrigation, land use, and agricultural productivity.',
    pillar: 'green',
    iconName: 'sprout',
    subcategories: [
      { slug: 'food-production', name: 'Food Production', description: 'Cereal yields and agricultural output.' },
    ],
  },
  {
    slug: 'transportation',
    name: 'Transportation',
    shortName: 'Transportation',
    description: 'Aviation, rail networks, maritime shipping, electric vehicles, and road infrastructure.',
    pillar: 'brown',
    iconName: 'compass',
    subcategories: [
      { slug: 'mobility', name: 'Global Mobility', description: 'Transit volume, infrastructure, and fleet transitions.' },
    ],
  },
  {
    slug: 'space',
    name: 'Space & Astronomy',
    shortName: 'Space',
    description: 'Orbital launches, active satellites, space exploration milestones, and astronomy data.',
    pillar: 'blue',
    iconName: 'orbit',
    subcategories: [
      { slug: 'launches', name: 'Orbital Launches', description: 'Annual launch cadence and satellite constellations.' },
    ],
  },
  {
    slug: 'meteorology',
    name: 'Meteorology',
    shortName: 'Meteorology',
    description: 'Weather patterns, precipitation records, extreme events, and atmospheric indices.',
    pillar: 'blue',
    iconName: 'cloud',
    subcategories: [
      { slug: 'weather-records', name: 'Weather Records', description: 'Historical rainfall, wind, and storm patterns.' },
    ],
  },
  {
    slug: 'science',
    name: 'Science & Research',
    shortName: 'Science',
    description: 'R&D expenditure, scientific publications, patents, and global innovation indexes.',
    pillar: 'blue',
    iconName: 'flask',
    subcategories: [
      { slug: 'innovation', name: 'R&D & Patents', description: 'Research investment and scientific output.' },
    ],
  },
  {
    slug: 'society',
    name: 'Society & Development',
    shortName: 'Society',
    description: 'Human development, poverty reduction, governance indicators, and social equity.',
    pillar: 'brown',
    iconName: 'layers',
    subcategories: [
      { slug: 'development', name: 'Human Development', description: 'Multidimensional development progress.' },
    ],
  },
];

export function getCategoryBySlug(slug: string): ChartCategory | undefined {
  return CATEGORIES.find((c) => c.slug === slug);
}

export function getSubcategoryBySlug(categorySlug: string, subcategorySlug: string) {
  const category = getCategoryBySlug(categorySlug);
  const subcategory = category?.subcategories.find((s) => s.slug === subcategorySlug);
  return { category, subcategory };
}
