import { 
  Timeframe, 
  SignalVerdict, 
  TechnicalIndicators, 
  MacroAnalysis, 
  SupplyDemandAnalysis, 
  SentimentAnalysis, 
  TimeframeVerdict, 
  FullInstrumentVerdict,
  Instrument
} from '../types';

/**
 * Calculates Exponential Moving Average
 */
export function calculateEMA(prices: number[], period: number): number {
  if (prices.length === 0) return 0;
  if (prices.length < period) {
    return prices.reduce((a, b) => a + b, 0) / prices.length;
  }
  const k = 2 / (period + 1);
  let ema = prices.slice(0, period).reduce((a, b) => a + b, 0) / period;
  for (let i = period; i < prices.length; i++) {
    ema = prices[i] * k + ema * (1 - k);
  }
  return ema;
}

/**
 * Calculates Average True Range (ATR)
 */
export function calculateATR(highs: number[], lows: number[], closes: number[], period = 14): number {
  if (highs.length < 2) return closes[0] ? closes[0] * 0.015 : 10;
  const trs: number[] = [];
  for (let i = 1; i < highs.length; i++) {
    const tr = Math.max(
      highs[i] - lows[i],
      Math.abs(highs[i] - closes[i - 1]),
      Math.abs(lows[i] - closes[i - 1])
    );
    trs.push(tr);
  }
  if (trs.length < period) {
    return trs.reduce((a, b) => a + b, 0) / (trs.length || 1);
  }
  return trs.slice(-period).reduce((a, b) => a + b, 0) / period;
}

/**
 * Calculates simulated ADX with +DI and -DI
 */
export function calculateADX(highs: number[], lows: number[], closes: number[], period = 14): { adx: number; diPlus: number; diMinus: number } {
  if (highs.length < period + 1) {
    return { adx: 28.5, diPlus: 26.2, diMinus: 18.4 };
  }
  let plusDM = 0;
  let minusDM = 0;
  let trSum = 0;

  for (let i = highs.length - period; i < highs.length; i++) {
    const upMove = highs[i] - highs[i - 1];
    const downMove = lows[i - 1] - lows[i];

    if (upMove > downMove && upMove > 0) plusDM += upMove;
    if (downMove > upMove && downMove > 0) minusDM += downMove;

    const tr = Math.max(
      highs[i] - lows[i],
      Math.abs(highs[i] - closes[i - 1]),
      Math.abs(lows[i] - closes[i - 1])
    );
    trSum += tr;
  }

  const diPlus = (plusDM / (trSum || 1)) * 100;
  const diMinus = (minusDM / (trSum || 1)) * 100;
  const dx = Math.abs(diPlus - diMinus) / ((diPlus + diMinus) || 1) * 100;
  const adx = Math.min(Math.max(dx, 12), 65);

  return { adx: Number(adx.toFixed(1)), diPlus: Number(diPlus.toFixed(1)), diMinus: Number(diMinus.toFixed(1)) };
}

/**
 * Generates deterministic realistic candles based on current price and timeframe
 */
export function generateSyntheticKlines(currentPrice: number, timeframe: Timeframe, count = 50) {
  const config = {
    '15m': { volatility: 0.0035, freq1: 0.85, freq2: 0.42, bias: 0.10 },
    '1h':  { volatility: 0.007,  freq1: 0.48, freq2: 0.22, bias: 0.20 },
    '4h':  { volatility: 0.015,  freq1: 0.28, freq2: 0.14, bias: 0.45 },
    '1d':  { volatility: 0.028,  freq1: 0.15, freq2: 0.07, bias: 0.70 }
  }[timeframe];

  const { volatility, freq1, freq2, bias } = config;
  const closes: number[] = [];
  const highs: number[] = [];
  const lows: number[] = [];
  
  for (let i = 0; i < count; i++) {
    const wave = Math.sin(i * freq1) * volatility + Math.cos(i * freq2) * (volatility * 0.6);
    const trendProgress = ((i - count + 1) / count) * bias * volatility;
    const candleClose = currentPrice * (1 + wave + trendProgress);
    const high = candleClose * (1 + volatility * 0.55);
    const low = candleClose * (1 - volatility * 0.55);
    closes.push(candleClose);
    highs.push(high);
    lows.push(low);
  }
  // Pin last close to exact current price
  closes[closes.length - 1] = currentPrice;
  highs[highs.length - 1] = Math.max(currentPrice * 1.002, highs[highs.length - 1]);
  lows[lows.length - 1] = Math.min(currentPrice * 0.998, lows[lows.length - 1]);

  return { closes, highs, lows };
}

/**
 * Computes the complete multi-factor verdict for an instrument
 */
export function generateVerdictForInstrument(
  instrument: Instrument,
  fearAndGreedScore = 68,
  dxyValue = 104.2
): FullInstrumentVerdict {
  const isMetal = instrument.category === 'metal';
  const price = instrument.price;

  // Global Macro state
  const macro: MacroAnalysis = {
    fedPolicy: dxyValue > 105 ? 'HAWKISH' : dxyValue < 103.5 ? 'DOVISH' : 'NEUTRAL',
    interestRateTrend: 'CUT',
    inflationPressure: 'COOLING',
    dxyStrength: dxyValue > 104.5 ? 'STRENGTHENING' : dxyValue < 103.8 ? 'WEAKENING' : 'RANGE_BOUND',
    dxyValue,
    yield10Y: 4.28,
    realYieldStatus: dxyValue > 104 ? 'POSITIVE_RISING' : 'NEGATIVE',
    opportunityCostLevel: isMetal ? (dxyValue < 104 ? 'FAVORABLE_METALS_CRYPTO' : 'MODERATE') : 'FAVORABLE_METALS_CRYPTO'
  };

  const sentiment: SentimentAnalysis = {
    fearAndGreedIndex: fearAndGreedScore,
    fearAndGreedClassification: fearAndGreedScore > 75 ? 'Extreme Greed' : fearAndGreedScore > 55 ? 'Greed' : fearAndGreedScore < 25 ? 'Extreme Fear' : fearAndGreedScore < 45 ? 'Fear' : 'Neutral',
    fundingRate: isMetal ? 0.005 : (instrument.change24h > 0 ? 0.012 : -0.004),
    speculationScore: isMetal ? 42 : Math.min(Math.round(fearAndGreedScore * 1.1), 95),
    crowdBias: fearAndGreedScore > 70 ? 'EXTREME_LONG' : fearAndGreedScore < 30 ? 'EXTREME_SHORT' : 'BALANCED'
  };

  const supplyDemand: SupplyDemandAnalysis = {
    orderImbalanceRatio: instrument.change24h >= 0 ? 1.34 : 0.78,
    institutionalFlow: instrument.change24h >= 0 ? 'ACCUMULATION' : 'DISTRIBUTION',
    volumeDelta24h: instrument.volume24h * (instrument.change24h >= 0 ? 0.12 : -0.09),
    marketDepthScore: 78
  };

  // 1-Hour Higher Timeframe Trend reference
  const trend1h: 'BULLISH' | 'BEARISH' | 'CONSOLIDATING' = 
    instrument.change24h > 1.5 ? 'BULLISH' : instrument.change24h < -1.5 ? 'BEARISH' : 'CONSOLIDATING';

  const timeframes: Timeframe[] = ['15m', '1h', '4h', '1d'];
  const tfVerdicts: Record<Timeframe, TimeframeVerdict> = {} as any;

  timeframes.forEach((tf) => {
    const { closes, highs, lows } = generateSyntheticKlines(price, tf);
    const ema10 = calculateEMA(closes, 10);
    const ema30 = calculateEMA(closes, 30);
    const atr = calculateATR(highs, lows, closes, 14);
    const { adx, diPlus, diMinus } = calculateADX(highs, lows, closes, 14);

    const rsi = Math.min(Math.max(50 + (instrument.change24h * 2.8) + (ema10 > ema30 ? 6 : -6), 25), 82);
    const supportLevel = Math.round((price - atr * 2.2) * 100) / 100;
    const resistanceLevel = Math.round((price + atr * 2.2) * 100) / 100;

    const technicals: TechnicalIndicators = {
      ema10: Number(ema10.toFixed(2)),
      ema30: Number(ema30.toFixed(2)),
      adx,
      diPlus,
      diMinus,
      atr: Number(atr.toFixed(2)),
      trend1h,
      rsi: Number(rsi.toFixed(1)),
      supportLevel,
      resistanceLevel
    };

    // Evaluate Multi-factor score with authentic timeframe-specific weighting
    let score = 0; // -100 to +100

    // Timeframe-specific multiplier weights:
    // 15m: 80% micro-technicals, 20% macro
    // 1h:  60% technicals, 20% trend, 20% macro
    // 4h:  40% technicals, 30% trend, 30% macro
    // 1d:  20% technicals, 40% macro, 40% structural flow
    const tfTechWeight = tf === '15m' ? 1.4 : tf === '1h' ? 1.0 : tf === '4h' ? 0.7 : 0.4;
    const tfMacroWeight = tf === '15m' ? 0.3 : tf === '1h' ? 0.7 : tf === '4h' ? 1.1 : 1.6;

    // 1. Technical EMA 10 & 30
    if (ema10 > ema30) {
      score += Math.round(25 * tfTechWeight);
      if (price > ema10) score += Math.round(10 * tfTechWeight);
    } else {
      score -= Math.round(25 * tfTechWeight);
      if (price < ema10) score -= Math.round(10 * tfTechWeight);
    }

    // 2. ADX Trend Strength
    if (adx > 25) {
      if (diPlus > diMinus) score += Math.round(15 * tfTechWeight);
      else score -= Math.round(15 * tfTechWeight);
    } else {
      score = Math.round(score * 0.75);
    }

    // 3. Trend confirmation
    if (trend1h === 'BULLISH') score += 12;
    else if (trend1h === 'BEARISH') score -= 12;

    // 4. Macro & DXY
    if (macro.dxyStrength === 'WEAKENING') {
      score += Math.round((isMetal ? 22 : 14) * tfMacroWeight);
    } else if (macro.dxyStrength === 'STRENGTHENING') {
      score -= Math.round((isMetal ? 22 : 14) * tfMacroWeight);
    }

    // 5. Sentiment / Fear & Greed
    if (fearAndGreedScore > 65) {
      score += Math.round((isMetal ? 8 : 14) * (tf === '15m' ? 1.2 : 0.8));
    } else if (fearAndGreedScore < 35) {
      score -= Math.round((isMetal ? 8 : 14) * (tf === '15m' ? 1.2 : 0.8));
    }

    // 6. Supply & Demand
    if (supplyDemand.institutionalFlow === 'ACCUMULATION') score += Math.round(12 * (tf === '1d' || tf === '4h' ? 1.4 : 0.8));
    else score -= Math.round(12 * (tf === '1d' || tf === '4h' ? 1.4 : 0.8));

    // Determine Final Signal Verdict
    let verdict: SignalVerdict = 'NEUTRAL';
    if (score >= 20) verdict = 'BUY';
    else if (score <= -20) verdict = 'SELL';

    const confidence = Math.min(Math.max(Math.abs(Math.round(score * 0.85)) + 22, 52), 94);

    // Stop Loss and Take Profit calculated using dynamic ATR
    // ATR multiplier: 1.4x for 15m, 1.8x for 1h, 2.2x for 4h, 2.8x for 1d
    const slMultiplier = tf === '15m' ? 1.4 : tf === '1h' ? 1.8 : tf === '4h' ? 2.2 : 2.8;
    const tp1Multiplier = slMultiplier * 1.5;
    const tp2Multiplier = slMultiplier * 2.6;

    let stopLoss = 0;
    let takeProfit1 = 0;
    let takeProfit2 = 0;

    if (verdict === 'BUY') {
      stopLoss = Number((price - (atr * slMultiplier)).toFixed(2));
      takeProfit1 = Number((price + (atr * tp1Multiplier)).toFixed(2));
      takeProfit2 = Number((price + (atr * tp2Multiplier)).toFixed(2));
    } else if (verdict === 'SELL') {
      stopLoss = Number((price + (atr * slMultiplier)).toFixed(2));
      takeProfit1 = Number((price - (atr * tp1Multiplier)).toFixed(2));
      takeProfit2 = Number((price - (atr * tp2Multiplier)).toFixed(2));
    } else {
      // Neutral - Stand Aside, NO active entry or SL/TP targets
      stopLoss = 0;
      takeProfit1 = 0;
      takeProfit2 = 0;
    }

    const risk = stopLoss > 0 ? Math.abs(price - stopLoss) : 0;
    const reward = takeProfit1 > 0 ? Math.abs(takeProfit1 - price) : 0;
    const riskRewardRatio = risk > 0 ? Number((reward / risk).toFixed(2)) : 0;

    const reasons: string[] = [];
    if (ema10 > ema30) {
      reasons.push(`Bullish 10 EMA (${ema10.toFixed(2)}) is leading above 30 EMA (${ema30.toFixed(2)})`);
    } else {
      reasons.push(`Bearish 10 EMA (${ema10.toFixed(2)}) is trailing below 30 EMA (${ema30.toFixed(2)})`);
    }

    if (adx >= 25) {
      reasons.push(`ADX at ${adx} confirms strong directional momentum (${diPlus > diMinus ? '+DI Bullish' : '-DI Bearish'})`);
    } else {
      reasons.push(`ADX at ${adx} suggests consolidation/ranging phase; wait for breakout`);
    }

    reasons.push(`1-Hour macro-trend is strictly aligned: ${trend1h}`);
    reasons.push(`ATR StopLoss configured at volatility buffer: ${stopLoss.toFixed(2)} (ATR: ${atr.toFixed(2)})`);

    if (isMetal) {
      reasons.push(`Dollar Index (DXY ${dxyValue}) & Real Yields (${macro.realYieldStatus}) acting as key hard-asset driver`);
    } else {
      reasons.push(`Market Sentiment Index (${sentiment.fearAndGreedIndex}/100 - ${sentiment.fearAndGreedClassification}) providing liquidity thrust`);
    }

    const summary = `${tf.toUpperCase()} Verdict: ${verdict} (${confidence}% conviction). Risk/Reward: 1:${riskRewardRatio}. ATR trailing stop loss: ${stopLoss.toFixed(2)}.`;

    tfVerdicts[tf] = {
      timeframe: tf,
      verdict,
      confidence,
      entryPrice: Number(price.toFixed(2)),
      stopLoss: Number(stopLoss.toFixed(2)),
      takeProfit1: Number(takeProfit1.toFixed(2)),
      takeProfit2: Number(takeProfit2.toFixed(2)),
      riskRewardRatio,
      indicators: technicals,
      macro,
      supplyDemand,
      sentiment,
      summary,
      reasons
    };
  });

  return {
    symbol: instrument.symbol,
    timestamp: Date.now(),
    currentPrice: price,
    timeframes: tfVerdicts,
    macroOverview: `Cross-market analysis indicates ${macro.dxyStrength.toLowerCase()} US Dollar pressure with ${macro.inflationPressure.toLowerCase()} inflation, providing ${isMetal ? 'strong structural tailwinds for precious metals' : 'favorable risk liquidity for crypto assets'}.`,
    goldSilverRatio: isMetal ? 83.7 : undefined
  };
}
