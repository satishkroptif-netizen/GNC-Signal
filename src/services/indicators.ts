import {
  Timeframe,
  SignalVerdict,
  TechnicalIndicators,
  MacroAnalysis,
  SupplyDemandAnalysis,
  SentimentAnalysis,
  TimeframeVerdict,
  FullInstrumentVerdict,
  Instrument,
  Kline,
} from '../types';

/** Rounds a price to a sensible number of decimals for its size. */
export function roundPrice(value: number): number {
  if (!Number.isFinite(value)) return 0;
  const abs = Math.abs(value);
  const digits = abs >= 100 ? 2 : abs >= 1 ? 3 : 5;
  return Number(value.toFixed(digits));
}

/** Exponential Moving Average. */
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

/** Average True Range. */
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

/** Wilder's Relative Strength Index (0-100). */
export function calculateRSI(closes: number[], period = 14): number {
  if (closes.length < period + 1) return 50;
  let gainSum = 0;
  let lossSum = 0;
  for (let i = 1; i <= period; i++) {
    const change = closes[i] - closes[i - 1];
    if (change >= 0) gainSum += change;
    else lossSum -= change;
  }
  let avgGain = gainSum / period;
  let avgLoss = lossSum / period;

  for (let i = period + 1; i < closes.length; i++) {
    const change = closes[i] - closes[i - 1];
    avgGain = (avgGain * (period - 1) + Math.max(change, 0)) / period;
    avgLoss = (avgLoss * (period - 1) + Math.max(-change, 0)) / period;
  }

  if (avgLoss === 0) return avgGain === 0 ? 50 : 100;
  const rs = avgGain / avgLoss;
  return 100 - 100 / (1 + rs);
}

/** Directional Movement Index with +DI and -DI. */
export function calculateADX(
  highs: number[],
  lows: number[],
  closes: number[],
  period = 14
): { adx: number; diPlus: number; diMinus: number } {
  if (highs.length < period + 1) {
    return { adx: 20, diPlus: 20, diMinus: 20 };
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
  const dx = (Math.abs(diPlus - diMinus) / (diPlus + diMinus || 1)) * 100;
  const adx = Math.min(Math.max(dx, 12), 65);

  return {
    adx: Number(adx.toFixed(1)),
    diPlus: Number(diPlus.toFixed(1)),
    diMinus: Number(diMinus.toFixed(1)),
  };
}

/**
 * Fallback candles used only when the live Binance candle feed is not available.
 * The caller marks these as fallback candles in the UI.
 */
export function generateSyntheticKlines(currentPrice: number, timeframe: Timeframe, count = 60) {
  const config = {
    '15m': { volatility: 0.0035, freq1: 0.85, freq2: 0.42, bias: 0.1 },
    '1h': { volatility: 0.007, freq1: 0.48, freq2: 0.22, bias: 0.2 },
    '4h': { volatility: 0.015, freq1: 0.28, freq2: 0.14, bias: 0.45 },
    '1d': { volatility: 0.028, freq1: 0.15, freq2: 0.07, bias: 0.7 },
  }[timeframe];

  const { volatility, freq1, freq2, bias } = config;
  const closes: number[] = [];
  const highs: number[] = [];
  const lows: number[] = [];

  for (let i = 0; i < count; i++) {
    const wave = Math.sin(i * freq1) * volatility + Math.cos(i * freq2) * (volatility * 0.6);
    const trendProgress = ((i - count + 1) / count) * bias * volatility;
    const candleClose = currentPrice * (1 + wave + trendProgress);
    closes.push(candleClose);
    highs.push(candleClose * (1 + volatility * 0.55));
    lows.push(candleClose * (1 - volatility * 0.55));
  }
  // Pin the last close to the current price.
  closes[closes.length - 1] = currentPrice;
  highs[highs.length - 1] = Math.max(currentPrice * 1.002, highs[highs.length - 1]);
  lows[lows.length - 1] = Math.min(currentPrice * 0.998, lows[lows.length - 1]);

  return { closes, highs, lows };
}

const MIN_REAL_CANDLES = 30;

/**
 * Computes the multi-factor verdict for an instrument.
 * Uses real OHLC candles when given; otherwise falls back to fallback candles
 * and marks that timeframe with klineSource = 'fallback'.
 *
 * Macro inputs (10Y yield, rate cycle, inflation) are fixed model assumptions.
 * DXY is a manual input shared by all views.
 */
export function generateVerdictForInstrument(
  instrument: Instrument,
  fearAndGreedScore = 68,
  dxyValue = 104.2,
  klines?: Partial<Record<Timeframe, Kline[]>>
): FullInstrumentVerdict {
  const isMetal = instrument.category === 'metal';
  const price = instrument.price;

  const macro: MacroAnalysis = {
    fedPolicy: dxyValue > 105 ? 'HAWKISH' : dxyValue < 103.5 ? 'DOVISH' : 'NEUTRAL',
    interestRateTrend: 'CUT',
    inflationPressure: 'COOLING',
    dxyStrength: dxyValue > 104.5 ? 'STRENGTHENING' : dxyValue < 103.8 ? 'WEAKENING' : 'RANGE_BOUND',
    dxyValue,
    yield10Y: 4.28,
    realYieldStatus: dxyValue > 104 ? 'POSITIVE_RISING' : 'NEGATIVE',
    opportunityCostLevel: isMetal
      ? dxyValue < 104
        ? 'FAVORABLE_METALS_CRYPTO'
        : 'MODERATE'
      : 'FAVORABLE_METALS_CRYPTO',
  };

  const sentiment: SentimentAnalysis = {
    fearAndGreedIndex: fearAndGreedScore,
    fearAndGreedClassification:
      fearAndGreedScore > 75
        ? 'Extreme Greed'
        : fearAndGreedScore > 55
        ? 'Greed'
        : fearAndGreedScore < 25
        ? 'Extreme Fear'
        : fearAndGreedScore < 45
        ? 'Fear'
        : 'Neutral',
    fundingRate: isMetal ? 0.005 : instrument.change24h > 0 ? 0.012 : -0.004,
    speculationScore: isMetal ? 42 : Math.min(Math.round(fearAndGreedScore * 1.1), 95),
    crowdBias: fearAndGreedScore > 70 ? 'EXTREME_LONG' : fearAndGreedScore < 30 ? 'EXTREME_SHORT' : 'BALANCED',
  };

  const supplyDemand: SupplyDemandAnalysis = {
    orderImbalanceRatio: instrument.change24h >= 0 ? 1.34 : 0.78,
    institutionalFlow: instrument.change24h >= 0 ? 'ACCUMULATION' : 'DISTRIBUTION',
    volumeDelta24h: instrument.volume24h * (instrument.change24h >= 0 ? 0.12 : -0.09),
    marketDepthScore: 78,
  };

  const trend1h: 'BULLISH' | 'BEARISH' | 'CONSOLIDATING' =
    instrument.change24h > 1.5 ? 'BULLISH' : instrument.change24h < -1.5 ? 'BEARISH' : 'CONSOLIDATING';

  const timeframes: Timeframe[] = ['15m', '1h', '4h', '1d'];
  const tfVerdicts = {} as Record<Timeframe, TimeframeVerdict>;

  timeframes.forEach((tf) => {
    const realCandles = klines?.[tf];
    const useRealCandles = Boolean(realCandles && realCandles.length >= MIN_REAL_CANDLES);

    const series = useRealCandles && realCandles
      ? {
          closes: realCandles.map((k) => k.close),
          highs: realCandles.map((k) => k.high),
          lows: realCandles.map((k) => k.low),
        }
      : generateSyntheticKlines(price, tf);

    const { closes, highs, lows } = series;
    const ema10 = calculateEMA(closes, 10);
    const ema30 = calculateEMA(closes, 30);
    const atr = calculateATR(highs, lows, closes, 14);
    const { adx, diPlus, diMinus } = calculateADX(highs, lows, closes, 14);
    const rsi = calculateRSI(closes, 14);

    const supportLevel = roundPrice(price - atr * 2.2);
    const resistanceLevel = roundPrice(price + atr * 2.2);

    const technicals: TechnicalIndicators = {
      ema10: roundPrice(ema10),
      ema30: roundPrice(ema30),
      adx,
      diPlus,
      diMinus,
      atr: roundPrice(atr),
      trend1h,
      rsi: Number(rsi.toFixed(1)),
      supportLevel,
      resistanceLevel,
    };

    // Scores range from roughly -100 to +100.
    // Trend and supply/demand weights differ per timeframe.
    let score = 0;

    const tfTechWeight = tf === '15m' ? 1.4 : tf === '1h' ? 1.0 : tf === '4h' ? 0.7 : 0.4;
    const tfMacroWeight = tf === '15m' ? 0.3 : tf === '1h' ? 0.7 : tf === '4h' ? 1.1 : 1.6;

    // 1. EMA 10 / 30 cross
    if (ema10 > ema30) {
      score += Math.round(25 * tfTechWeight);
      if (price > ema10) score += Math.round(10 * tfTechWeight);
    } else {
      score -= Math.round(25 * tfTechWeight);
      if (price < ema10) score -= Math.round(10 * tfTechWeight);
    }

    // 2. ADX trend strength
    if (adx > 25) {
      if (diPlus > diMinus) score += Math.round(15 * tfTechWeight);
      else score -= Math.round(15 * tfTechWeight);
    } else {
      score = Math.round(score * 0.75);
    }

    // 3. 24h trend confirmation
    if (trend1h === 'BULLISH') score += 12;
    else if (trend1h === 'BEARISH') score -= 12;

    // 4. Macro and DXY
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

    // 6. Supply and demand
    if (supplyDemand.institutionalFlow === 'ACCUMULATION') {
      score += Math.round(12 * (tf === '1d' || tf === '4h' ? 1.4 : 0.8));
    } else {
      score -= Math.round(12 * (tf === '1d' || tf === '4h' ? 1.4 : 0.8));
    }

    let verdict: SignalVerdict = 'NEUTRAL';
    if (score >= 20) verdict = 'BUY';
    else if (score <= -20) verdict = 'SELL';

    const confidence = Math.min(Math.max(Math.abs(Math.round(score * 0.85)) + 22, 52), 94);

    const slMultiplier = tf === '15m' ? 1.4 : tf === '1h' ? 1.8 : tf === '4h' ? 2.2 : 2.8;
    const tp1Multiplier = slMultiplier * 1.5;
    const tp2Multiplier = slMultiplier * 2.6;

    let stopLoss = 0;
    let takeProfit1 = 0;
    let takeProfit2 = 0;

    if (verdict === 'BUY') {
      stopLoss = roundPrice(price - atr * slMultiplier);
      takeProfit1 = roundPrice(price + atr * tp1Multiplier);
      takeProfit2 = roundPrice(price + atr * tp2Multiplier);
    } else if (verdict === 'SELL') {
      stopLoss = roundPrice(price + atr * slMultiplier);
      takeProfit1 = roundPrice(price - atr * tp1Multiplier);
      takeProfit2 = roundPrice(price - atr * tp2Multiplier);
    }

    const risk = stopLoss > 0 ? Math.abs(price - stopLoss) : 0;
    const reward = takeProfit1 > 0 ? Math.abs(takeProfit1 - price) : 0;
    const riskRewardRatio = risk > 0 ? Number((reward / risk).toFixed(2)) : 0;

    const reasons: string[] = [];
    if (ema10 > ema30) {
      reasons.push(`Bullish 10 EMA (${roundPrice(ema10)}) is above 30 EMA (${roundPrice(ema30)}).`);
    } else {
      reasons.push(`Bearish 10 EMA (${roundPrice(ema10)}) is below 30 EMA (${roundPrice(ema30)}).`);
    }

    if (adx >= 25) {
      reasons.push(
        `ADX at ${adx} shows strong momentum (${diPlus > diMinus ? '+DI bullish' : '-DI bearish'}).`
      );
    } else {
      reasons.push(`ADX at ${adx} shows a range-bound market. Wait for a breakout.`);
    }

    reasons.push(`RSI (14) is ${rsi.toFixed(1)} (${rsi > 70 ? 'overbought' : rsi < 30 ? 'oversold' : 'neutral'}).`);
    reasons.push(`1-hour trend filter reads ${trend1h}.`);

    if (verdict === 'NEUTRAL') {
      reasons.push('Neutral verdict: no entry, stop loss or target levels are active.');
    } else {
      reasons.push(`ATR (${roundPrice(atr)}) sets the stop loss at ${stopLoss} and first target at ${takeProfit1}.`);
    }

    if (isMetal) {
      reasons.push(
        `DXY (${dxyValue}) and real yields (${macro.realYieldStatus}) are key drivers for this instrument.`
      );
    } else {
      reasons.push(
        `Fear & Greed (${sentiment.fearAndGreedIndex}/100, ${sentiment.fearAndGreedClassification}) shapes liquidity.`
      );
    }

    if (!useRealCandles) {
      reasons.push('Candle feed is unavailable. This timeframe uses fallback candles.');
    }

    const summary =
      verdict === 'NEUTRAL'
        ? `${tf.toUpperCase()} verdict: NEUTRAL (${confidence}% conviction). No active trade setup.`
        : `${tf.toUpperCase()} verdict: ${verdict} (${confidence}% conviction). Risk/reward 1:${riskRewardRatio}. Stop loss: ${stopLoss}.`;

    tfVerdicts[tf] = {
      timeframe: tf,
      verdict,
      confidence,
      entryPrice: roundPrice(price),
      stopLoss,
      takeProfit1,
      takeProfit2,
      riskRewardRatio,
      indicators: technicals,
      macro,
      supplyDemand,
      sentiment,
      summary,
      reasons,
      klineSource: useRealCandles ? 'live' : 'fallback',
    };
  });

  return {
    symbol: instrument.symbol,
    timestamp: Date.now(),
    currentPrice: price,
    timeframes: tfVerdicts,
    macroOverview: `Cross-market view: ${macro.dxyStrength.toLowerCase()} US Dollar pressure with ${macro.inflationPressure.toLowerCase()} inflation.`,
    goldSilverRatio: isMetal ? 84 : undefined,
  };
}
