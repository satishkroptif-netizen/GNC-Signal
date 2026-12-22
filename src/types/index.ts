export type Timeframe = '15m' | '1h' | '4h' | '1d';

export type SignalVerdict = 'BUY' | 'SELL' | 'NEUTRAL';

export type AssetCategory = 'crypto' | 'metal';

/** Where an instrument's price comes from. 'derived' = calculated from another market. */
export type PriceSource = 'live' | 'derived' | 'sample';

export interface Instrument {
  symbol: string;           // e.g. BTCUSDT, PAXGUSDT
  displaySymbol: string;    // e.g. BTC/USDT, PAXG/USDT (Gold)
  name: string;             // e.g. Bitcoin, Paxos Gold
  category: AssetCategory;  // 'crypto' | 'metal'
  price: number;
  change24h: number;        // percentage
  high24h: number;
  low24h: number;
  volume24h: number;
  tradingViewSymbol: string;// e.g. BINANCE:BTCUSDT, BINANCE:PAXGUSDT, TVC:GOLD
  baseAsset: string;
  quoteAsset: string;
  priceSource?: PriceSource;
}

export interface Kline {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export type KlineSource = 'live' | 'simulated';

export interface TechnicalIndicators {
  ema10: number;
  ema30: number;
  adx: number;
  diPlus: number;
  diMinus: number;
  atr: number;
  trend1h: 'BULLISH' | 'BEARISH' | 'CONSOLIDATING';
  rsi: number;
  supportLevel: number;
  resistanceLevel: number;
}

export interface MacroAnalysis {
  fedPolicy: 'HAWKISH' | 'DOVISH' | 'NEUTRAL';
  interestRateTrend: 'PAUSE' | 'CUT' | 'HIKE';
  inflationPressure: 'COOLING' | 'STICKY' | 'SURGING';
  dxyStrength: 'STRENGTHENING' | 'WEAKENING' | 'RANGE_BOUND';
  dxyValue: number;
  yield10Y: number; // e.g. 4.25%
  realYieldStatus: 'NEGATIVE' | 'POSITIVE_RISING' | 'NEUTRAL';
  opportunityCostLevel: 'FAVORABLE_METALS_CRYPTO' | 'UNFAVORABLE' | 'MODERATE';
}

export interface SupplyDemandAnalysis {
  orderImbalanceRatio: number; // >1 bid heavier, <1 ask heavier
  institutionalFlow: 'ACCUMULATION' | 'DISTRIBUTION' | 'NEUTRAL';
  volumeDelta24h: number;
  marketDepthScore: number; // 0 - 100
}

export interface SentimentAnalysis {
  fearAndGreedIndex: number; // 0 - 100
  fearAndGreedClassification: string; // e.g. "Extreme Greed", "Fear"
  fundingRate: number; // %
  speculationScore: number; // 0 - 100
  crowdBias: 'EXTREME_LONG' | 'EXTREME_SHORT' | 'BALANCED';
}

export interface TimeframeVerdict {
  timeframe: Timeframe;
  verdict: SignalVerdict;
  confidence: number; // 0 - 100
  entryPrice: number;
  stopLoss: number;
  takeProfit1: number;
  takeProfit2: number;
  riskRewardRatio: number;
  indicators: TechnicalIndicators;
  macro: MacroAnalysis;
  supplyDemand: SupplyDemandAnalysis;
  sentiment: SentimentAnalysis;
  summary: string;
  reasons: string[];
  klineSource: KlineSource;
}

export interface FullInstrumentVerdict {
  symbol: string;
  timestamp: number;
  currentPrice: number;
  timeframes: Record<Timeframe, TimeframeVerdict>;
  macroOverview: string;
  goldSilverRatio?: number;
}

export interface EconomicEvent {
  id: string;
  title: string;
  country: string;
  currency: string;
  date: string;
  time: string;
  impact: 'HIGH' | 'MED' | 'LOW';
  actual?: string;
  forecast: string;
  previous: string;
  cryptoImpact: string;
  metalImpact: string;
}

export interface NewsItem {
  id: string;
  title: string;
  source: string;
  timestamp: string;
  sentiment: 'BULLISH' | 'BEARISH' | 'NEUTRAL' | 'MACRO_ALERT';
  url?: string;
  summary: string;
  relatedAsset: string;
}

export interface BotPosition {
  id: string;
  symbol: string;
  timeframe: Timeframe;
  side: 'BUY' | 'SELL';
  entryPrice: number;
  currentPrice: number;
  stopLoss: number;
  takeProfit: number;
  sizeUsd: number;
  unrealizedPnl: number;
  unrealizedPnlPercent: number;
  openTime: number;
  status: 'OPEN' | 'CLOSED';
  closePrice?: number;
  closeTime?: number;
  closeReason?: 'TP_HIT' | 'SL_HIT' | 'MANUAL';
  realizedPnl?: number;
  realizedPnlPercent?: number;
}

export interface BotMetrics {
  totalTrades: number;
  winCount: number;
  lossCount: number;
  winRate: number;
  totalPnlUsd: number;
  totalPnlPercent: number;
  profitFactor: number;
  currentEquity: number;
  startingBalance: number;
  timeframeStats: Record<Timeframe, {
    trades: number;
    winRate: number;
    pnlUsd: number;
  }>;
}

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  phone: string;
  isVerified: boolean;
  memberTier: 'free' | 'vip';
  createdAt: number;
}
