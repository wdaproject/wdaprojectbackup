import type { ChartDatasetPayload } from '@/lib/types';

/**
 * Clearly labelled development demonstration fixtures.
 * IMPORTANT: These figures are illustrative placeholder series used ONLY
 * while the shared WDA Node.js / Django APIs and official GitHub datasets
 * (`wdaprojectdatasets`) are not yet populated. They must NEVER be presented
 * as verified official statistical releases.
 */
export interface DemoFixtureEntry {
  version: string;
  lastUpdated: string;
  data: ChartDatasetPayload;
}

export const DEMO_FIXTURES: Record<string, DemoFixtureEntry> = {
  'world-population-1960-2025': {
    version: '0.1.0-demo',
    lastUpdated: '2026-11-15',
    data: {
      kind: 'time-series',
      unit: 'billion people',
      xLabel: 'Year',
      yLabel: 'Total Population (Billions)',
      series: [
        {
          id: 'world',
          label: 'World Population',
          region: 'World',
          points: [
            { year: 1960, value: 3.03 },
            { year: 1965, value: 3.33 },
            { year: 1970, value: 3.7 },
            { year: 1975, value: 4.07 },
            { year: 1980, value: 4.44 },
            { year: 1985, value: 4.86 },
            { year: 1990, value: 5.31 },
            { year: 1995, value: 5.73 },
            { year: 2000, value: 6.13 },
            { year: 2005, value: 6.54 },
            { year: 2010, value: 6.96 },
            { year: 2015, value: 7.38 },
            { year: 2020, value: 7.8 },
            { year: 2022, value: 7.95 },
            { year: 2025, value: 8.12 },
          ],
        },
      ],
    },
  },

  'population-by-continent': {
    version: '0.1.0-demo',
    lastUpdated: '2026-11-12',
    data: {
      kind: 'categorical',
      unit: 'billion people',
      categoryLabel: 'Continent',
      valueLabel: 'Population (Billions)',
      items: [
        { id: 'asia', label: 'Asia', value: 4.78, region: 'Asia' },
        { id: 'africa', label: 'Africa', value: 1.49, region: 'Africa' },
        { id: 'europe', label: 'Europe', value: 0.74, region: 'Europe' },
        { id: 'north-america', label: 'North America', value: 0.61, region: 'North America' },
        { id: 'south-america', label: 'South America', value: 0.44, region: 'South America' },
        { id: 'oceania', label: 'Oceania', value: 0.05, region: 'Oceania' },
      ],
      groups: ['1990', '2005', '2025'],
      groupedItems: [
        { category: 'Asia', region: 'Asia', values: { '1990': 3.21, '2005': 3.96, '2025': 4.78 } },
        { category: 'Africa', region: 'Africa', values: { '1990': 0.64, '2005': 0.92, '2025': 1.49 } },
        { category: 'Europe', region: 'Europe', values: { '1990': 0.72, '2005': 0.73, '2025': 0.74 } },
        { category: 'North America', region: 'North America', values: { '1990': 0.43, '2005': 0.52, '2025': 0.61 } },
        { category: 'South America', region: 'South America', values: { '1990': 0.3, '2005': 0.37, '2025': 0.44 } },
        { category: 'Oceania', region: 'Oceania', values: { '1990': 0.03, '2005': 0.03, '2025': 0.05 } },
      ],
    },
  },

  'population-selected-countries': {
    version: '0.1.0-demo',
    lastUpdated: '2026-11-18',
    data: {
      kind: 'time-series',
      unit: 'million people',
      xLabel: 'Year',
      yLabel: 'Population (Millions)',
      series: [
        {
          id: 'IND',
          label: 'India',
          region: 'Asia',
          points: [
            { year: 1960, value: 446 },
            { year: 1970, value: 558 },
            { year: 1980, value: 697 },
            { year: 1990, value: 870 },
            { year: 2000, value: 1059 },
            { year: 2010, value: 1240 },
            { year: 2020, value: 1396 },
            { year: 2025, value: 1450 },
          ],
        },
        {
          id: 'CHN',
          label: 'China',
          region: 'Asia',
          points: [
            { year: 1960, value: 667 },
            { year: 1970, value: 818 },
            { year: 1980, value: 981 },
            { year: 1990, value: 1135 },
            { year: 2000, value: 1263 },
            { year: 2010, value: 1338 },
            { year: 2020, value: 1411 },
            { year: 2025, value: 1409 },
          ],
        },
        {
          id: 'USA',
          label: 'United States',
          region: 'North America',
          points: [
            { year: 1960, value: 181 },
            { year: 1970, value: 205 },
            { year: 1980, value: 227 },
            { year: 1990, value: 250 },
            { year: 2000, value: 282 },
            { year: 2010, value: 309 },
            { year: 2020, value: 332 },
            { year: 2025, value: 342 },
          ],
        },
        {
          id: 'NGA',
          label: 'Nigeria',
          region: 'Africa',
          points: [
            { year: 1960, value: 45 },
            { year: 1970, value: 56 },
            { year: 1980, value: 73 },
            { year: 1990, value: 95 },
            { year: 2000, value: 123 },
            { year: 2010, value: 161 },
            { year: 2020, value: 208 },
            { year: 2025, value: 232 },
          ],
        },
        {
          id: 'BRA',
          label: 'Brazil',
          region: 'South America',
          points: [
            { year: 1960, value: 73 },
            { year: 1970, value: 96 },
            { year: 1980, value: 122 },
            { year: 1990, value: 151 },
            { year: 2000, value: 176 },
            { year: 2010, value: 196 },
            { year: 2020, value: 213 },
            { year: 2025, value: 218 },
          ],
        },
        {
          id: 'KEN',
          label: 'Kenya',
          region: 'Africa',
          points: [
            { year: 1960, value: 8 },
            { year: 1970, value: 11 },
            { year: 1980, value: 16 },
            { year: 1990, value: 23 },
            { year: 2000, value: 31 },
            { year: 2010, value: 41 },
            { year: 2020, value: 52 },
            { year: 2025, value: 57 },
          ],
        },
      ],
    },
  },

  'world-gdp-growth': {
    version: '0.1.0-demo',
    lastUpdated: '2026-10-28',
    data: {
      kind: 'time-series',
      unit: '% annual change',
      xLabel: 'Year',
      yLabel: 'Real GDP Growth (%)',
      series: [
        {
          id: 'world-gdp-growth',
          label: 'World Real GDP Growth',
          region: 'World',
          points: [
            { year: 2000, value: 4.5 },
            { year: 2003, value: 3.1 },
            { year: 2006, value: 4.4 },
            { year: 2009, value: -1.3 },
            { year: 2010, value: 4.5 },
            { year: 2013, value: 2.8 },
            { year: 2016, value: 2.8 },
            { year: 2019, value: 2.6 },
            { year: 2020, value: -3.0 },
            { year: 2021, value: 6.1 },
            { year: 2022, value: 3.1 },
            { year: 2023, value: 2.7 },
            { year: 2024, value: 2.8 },
            { year: 2025, value: 2.9 },
          ],
        },
      ],
    },
  },

  'gdp-per-capita-comparison': {
    version: '0.1.0-demo',
    lastUpdated: '2026-11-04',
    data: {
      kind: 'categorical',
      unit: 'USD per capita',
      categoryLabel: 'Economy',
      valueLabel: 'GDP per Capita (USD)',
      items: [
        { id: 'SGP', label: 'Singapore', value: 84700, region: 'Asia' },
        { id: 'USA', label: 'United States', value: 81600, region: 'North America' },
        { id: 'DEU', label: 'Germany', value: 52800, region: 'Europe' },
        { id: 'JPN', label: 'Japan', value: 33900, region: 'Asia' },
        { id: 'CHN', label: 'China', value: 12700, region: 'Asia' },
        { id: 'BRA', label: 'Brazil', value: 10300, region: 'South America' },
        { id: 'IND', label: 'India', value: 2650, region: 'Asia' },
        { id: 'KEN', label: 'Kenya', value: 2150, region: 'Africa' },
      ],
    },
  },

  'global-inflation-trends': {
    version: '0.1.0-demo',
    lastUpdated: '2026-10-19',
    data: {
      kind: 'time-series',
      unit: '% annual CPI',
      xLabel: 'Year',
      yLabel: 'Consumer Price Inflation (%)',
      series: [
        {
          id: 'global',
          label: 'Global Average',
          region: 'World',
          points: [
            { year: 2015, value: 1.5 },
            { year: 2017, value: 2.2 },
            { year: 2019, value: 2.4 },
            { year: 2020, value: 1.9 },
            { year: 2021, value: 3.5 },
            { year: 2022, value: 8.0 },
            { year: 2023, value: 5.7 },
            { year: 2024, value: 4.1 },
            { year: 2025, value: 3.2 },
          ],
        },
        {
          id: 'advanced',
          label: 'Advanced Economies',
          region: 'World',
          points: [
            { year: 2015, value: 0.3 },
            { year: 2017, value: 1.7 },
            { year: 2019, value: 1.4 },
            { year: 2020, value: 0.7 },
            { year: 2021, value: 3.1 },
            { year: 2022, value: 7.3 },
            { year: 2023, value: 4.6 },
            { year: 2024, value: 2.6 },
            { year: 2025, value: 2.1 },
          ],
        },
        {
          id: 'emerging',
          label: 'Emerging & Developing',
          region: 'World',
          points: [
            { year: 2015, value: 2.9 },
            { year: 2017, value: 2.8 },
            { year: 2019, value: 3.4 },
            { year: 2020, value: 3.1 },
            { year: 2021, value: 3.9 },
            { year: 2022, value: 8.6 },
            { year: 2023, value: 6.7 },
            { year: 2024, value: 5.3 },
            { year: 2025, value: 4.2 },
          ],
        },
      ],
    },
  },

  'world-urbanization': {
    version: '0.1.0-demo',
    lastUpdated: '2026-10-30',
    data: {
      kind: 'time-series',
      unit: '% urban share',
      xLabel: 'Year',
      yLabel: 'Population Living in Urban Areas (%)',
      series: [
        {
          id: 'world-urban',
          label: 'World Urban Share',
          region: 'World',
          points: [
            { year: 1960, value: 33.6 },
            { year: 1970, value: 36.5 },
            { year: 1980, value: 39.4 },
            { year: 1990, value: 43.0 },
            { year: 2000, value: 46.7 },
            { year: 2010, value: 51.6 },
            { year: 2020, value: 56.1 },
            { year: 2025, value: 57.6 },
          ],
        },
        {
          id: 'africa-urban',
          label: 'Sub-Saharan Africa',
          region: 'Africa',
          points: [
            { year: 1960, value: 14.8 },
            { year: 1970, value: 18.2 },
            { year: 1980, value: 22.4 },
            { year: 1990, value: 27.1 },
            { year: 2000, value: 31.4 },
            { year: 2010, value: 36.4 },
            { year: 2020, value: 41.3 },
            { year: 2025, value: 43.9 },
          ],
        },
        {
          id: 'asia-urban',
          label: 'East Asia & Pacific',
          region: 'Asia',
          points: [
            { year: 1960, value: 22.6 },
            { year: 1970, value: 25.0 },
            { year: 1980, value: 28.4 },
            { year: 1990, value: 33.9 },
            { year: 2000, value: 41.5 },
            { year: 2010, value: 51.4 },
            { year: 2020, value: 60.4 },
            { year: 2025, value: 63.4 },
          ],
        },
      ],
    },
  },

  'global-co2-emissions': {
    version: '0.1.0-demo',
    lastUpdated: '2026-11-08',
    data: {
      kind: 'time-series',
      unit: 'Gt CO₂',
      xLabel: 'Year',
      yLabel: 'Annual CO₂ Emissions (Gt)',
      series: [
        {
          id: 'world-co2',
          label: 'Global Total',
          region: 'World',
          points: [
            { year: 1990, value: 22.7 },
            { year: 1995, value: 23.4 },
            { year: 2000, value: 25.4 },
            { year: 2005, value: 29.6 },
            { year: 2010, value: 33.1 },
            { year: 2015, value: 35.5 },
            { year: 2019, value: 36.7 },
            { year: 2020, value: 34.8 },
            { year: 2021, value: 36.4 },
            { year: 2023, value: 37.1 },
            { year: 2025, value: 37.4 },
          ],
        },
      ],
    },
  },

  'renewable-energy-growth': {
    version: '0.1.0-demo',
    lastUpdated: '2026-11-10',
    data: {
      kind: 'time-series',
      unit: 'TWh',
      xLabel: 'Year',
      yLabel: 'Electricity Generation (TWh)',
      series: [
        {
          id: 'hydro',
          label: 'Hydropower',
          region: 'World',
          points: [
            { year: 2000, value: 2620 },
            { year: 2005, value: 2920 },
            { year: 2010, value: 3430 },
            { year: 2015, value: 3890 },
            { year: 2020, value: 4320 },
            { year: 2025, value: 4510 },
          ],
        },
        {
          id: 'wind',
          label: 'Wind Power',
          region: 'World',
          points: [
            { year: 2000, value: 31 },
            { year: 2005, value: 104 },
            { year: 2010, value: 342 },
            { year: 2015, value: 831 },
            { year: 2020, value: 1590 },
            { year: 2025, value: 2540 },
          ],
        },
        {
          id: 'solar',
          label: 'Solar PV',
          region: 'World',
          points: [
            { year: 2000, value: 1 },
            { year: 2005, value: 4 },
            { year: 2010, value: 33 },
            { year: 2015, value: 256 },
            { year: 2020, value: 855 },
            { year: 2025, value: 1920 },
          ],
        },
      ],
    },
  },

  'international-trade-trends': {
    version: '0.1.0-demo',
    lastUpdated: '2026-10-22',
    data: {
      kind: 'scatter',
      unitX: '% of GDP',
      unitY: 'USD per capita',
      xLabel: 'Trade Openness (Exports + Imports, % GDP)',
      yLabel: 'GDP per Capita (USD)',
      sizeLabel: 'Population (Millions)',
      points: [
        { id: 'SGP', label: 'Singapore', x: 318, y: 84700, size: 6, region: 'Asia' },
        { id: 'DEU', label: 'Germany', x: 89, y: 52800, size: 84, region: 'Europe' },
        { id: 'NLD', label: 'Netherlands', x: 162, y: 62500, size: 18, region: 'Europe' },
        { id: 'JPN', label: 'Japan', x: 44, y: 33900, size: 123, region: 'Asia' },
        { id: 'USA', label: 'United States', x: 25, y: 81600, size: 342, region: 'North America' },
        { id: 'CHN', label: 'China', x: 37, y: 12700, size: 1409, region: 'Asia' },
        { id: 'IND', label: 'India', x: 45, y: 2650, size: 1450, region: 'Asia' },
        { id: 'BRA', label: 'Brazil', x: 36, y: 10300, size: 218, region: 'South America' },
        { id: 'KEN', label: 'Kenya', x: 31, y: 2150, size: 57, region: 'Africa' },
        { id: 'NGA', label: 'Nigeria', x: 23, y: 1650, size: 232, region: 'Africa' },
      ],
    },
  },
};
