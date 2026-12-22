import { NewsItem } from '../types';

/**
 * Editorial headlines. They are static and are not a live news feed.
 * The UI labels them as editorial content.
 */
export const INITIAL_NEWS: NewsItem[] = [
  {
    id: 'news-1',
    title: 'Central Banks Accelerate Gold Purchases for 8th Consecutive Month',
    source: 'GnC Market Desk',
    timestamp: 'Editorial',
    sentiment: 'BULLISH',
    summary: 'Global monetary authorities added 48 net tons of physical gold to reserves amid dedollarization and geopolitical hedging.',
    relatedAsset: 'Gold & Silver',
  },
  {
    id: 'news-2',
    title: 'Bitcoin Institutional ETF Inflows Cross $1.2B in Weekly Record',
    source: 'GnC Market Desk',
    timestamp: 'Editorial',
    sentiment: 'BULLISH',
    summary: 'Spot ETF vehicles saw substantial inflows driven by sovereign wealth allocations and hedge fund basis trades.',
    relatedAsset: 'Bitcoin',
  },
  {
    id: 'news-3',
    title: 'U.S. Dollar Index (DXY) Slips Below 104.2 Following Soft Wholesale Data',
    source: 'GnC Market Desk',
    timestamp: 'Editorial',
    sentiment: 'MACRO_ALERT',
    summary: 'Treasury yields decline across the curve as traders price in a 92% probability of a rate cut at the upcoming FOMC gathering.',
    relatedAsset: 'Macro / DXY',
  },
  {
    id: 'news-4',
    title: 'Silver Industrial Demand Surges on Global Photovoltaic Solar Installations',
    source: 'GnC Market Desk',
    timestamp: 'Editorial',
    sentiment: 'BULLISH',
    summary: 'Silver deficit widens for the fourth straight year as solar cell manufacturing absorbs 19% of total annual production.',
    relatedAsset: 'Silver',
  },
  {
    id: 'news-5',
    title: 'Binance Reports Record Derivatives Open Interest with Balanced Funding Rates',
    source: 'GnC Market Desk',
    timestamp: 'Editorial',
    sentiment: 'NEUTRAL',
    summary: 'Funding rates across perpetual swaps hover near neutral 0.01%, indicating healthy spot-driven price expansion without excessive leverage.',
    relatedAsset: 'Crypto Derivatives',
  },
  {
    id: 'news-6',
    title: 'Fed Chair Affirms Balanced Risk Outlook on Inflation and Employment Mandate',
    source: 'GnC Market Desk',
    timestamp: 'Editorial',
    sentiment: 'MACRO_ALERT',
    summary: 'Policymakers signal readiness to adjust liquidity policy dynamically as real rates achieve restrictive targets.',
    relatedAsset: 'Fed / Rates',
  },
];

/** Returns the editorial headlines. This is not a live feed. */
export function getEditorialHeadlines(): NewsItem[] {
  return INITIAL_NEWS;
}
