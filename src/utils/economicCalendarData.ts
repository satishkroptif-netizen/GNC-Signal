import { EconomicEvent } from '../types';

/** Formats a date that is N days from today, so the sample calendar never shows past dates. */
function dateInDays(daysFromNow: number): string {
  const date = new Date();
  date.setDate(date.getDate() + daysFromNow);
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

/**
 * Sample economic calendar. These are illustrative events, not a live calendar.
 * Dates are generated relative to today. The UI labels this as sample data.
 */
export const ECONOMIC_EVENTS: EconomicEvent[] = [
  {
    id: 'eco-1',
    title: 'U.S. Consumer Price Index (CPI YoY)',
    country: 'United States',
    currency: 'USD',
    date: dateInDays(0),
    time: '13:30 UTC',
    impact: 'HIGH',
    actual: undefined,
    forecast: '2.3%',
    previous: '2.5%',
    cryptoImpact: 'Lower than expected inflation can lift BTC/ETH on expectations of easier Fed policy.',
    metalImpact: 'Lower real yields can help Gold and Silver.',
  },
  {
    id: 'eco-2',
    title: 'Federal Open Market Committee (FOMC) Rate Decision',
    country: 'United States',
    currency: 'USD',
    date: dateInDays(1),
    time: '19:00 UTC',
    impact: 'HIGH',
    actual: undefined,
    forecast: '4.75%',
    previous: '5.00%',
    cryptoImpact: 'A rate cut can add liquidity and support crypto inflows.',
    metalImpact: 'Rate cuts lower the opportunity cost of holding Gold.',
  },
  {
    id: 'eco-3',
    title: 'U.S. Non-Farm Payrolls (NFP)',
    country: 'United States',
    currency: 'USD',
    date: dateInDays(2),
    time: '13:30 UTC',
    impact: 'HIGH',
    actual: undefined,
    forecast: '165K',
    previous: '142K',
    cryptoImpact: 'Weak jobs data can raise expectations of easier policy and help high-beta crypto.',
    metalImpact: 'Weak jobs can weaken the US Dollar and support gold buying.',
  },
  {
    id: 'eco-4',
    title: 'U.S. Core Producer Price Index (PPI MoM)',
    country: 'United States',
    currency: 'USD',
    date: dateInDays(4),
    time: '13:30 UTC',
    impact: 'MED',
    actual: undefined,
    forecast: '0.2%',
    previous: '0.3%',
    cryptoImpact: 'A leading inflation signal. A mild reading supports risk appetite.',
    metalImpact: 'Cooling wholesale prices can support bullion demand.',
  },
  {
    id: 'eco-5',
    title: 'European Central Bank (ECB) Main Refinancing Rate',
    country: 'Eurozone',
    currency: 'EUR',
    date: dateInDays(7),
    time: '12:15 UTC',
    impact: 'HIGH',
    actual: undefined,
    forecast: '3.25%',
    previous: '3.50%',
    cryptoImpact: 'European easing can add global liquidity and support stablecoin flows.',
    metalImpact: 'Euro-denominated gold can rise when the euro weakens.',
  },
  {
    id: 'eco-6',
    title: 'U.S. Gross Domestic Product (GDP QoQ)',
    country: 'United States',
    currency: 'USD',
    date: dateInDays(9),
    time: '13:30 UTC',
    impact: 'HIGH',
    actual: undefined,
    forecast: '2.8%',
    previous: '3.0%',
    cryptoImpact: 'A soft-landing reading can sustain demand for risk assets.',
    metalImpact: 'Growth worries can prompt central-bank gold buying.',
  },
  {
    id: 'eco-7',
    title: 'University of Michigan Consumer Sentiment',
    country: 'United States',
    currency: 'USD',
    date: dateInDays(11),
    time: '15:00 UTC',
    impact: 'LOW',
    actual: undefined,
    forecast: '70.5',
    previous: '68.9',
    cryptoImpact: 'Higher retail optimism often matches higher spot volume.',
    metalImpact: 'Secondary indicator. Low direct impact on metals.',
  },
];
