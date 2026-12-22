import { useEffect, useMemo, useState } from 'react';
import { FullInstrumentVerdict, Instrument, Kline, Timeframe } from '../types';
import { generateVerdictForInstrument } from '../services/indicators';
import { binanceService } from '../services/binanceApi';

const TIMEFRAMES: Timeframe[] = ['15m', '1h', '4h', '1d'];
const REFRESH_MS = 30_000;
const MIN_REAL_CANDLES = 30;

export type CandleSummary = 'live' | 'mixed' | 'simulated' | 'loading';

export interface VerdictResult {
  verdict: FullInstrumentVerdict;
  /** Overall candle source across all four timeframes. */
  candleSummary: CandleSummary;
  /** Number of timeframes using live Binance candles. */
  liveTimeframes: number;
  /** True while the first candle request is running. */
  isLoadingCandles: boolean;
}

/**
 * Shared verdict hook. Both the chart and the verdict terminal use it, so they
 * always show the same verdict for the same instrument, timeframe, DXY and sentiment.
 * Candles come from Binance when available; otherwise simulated candles are used and marked.
 */
export function useVerdict(
  instrument: Instrument,
  fearAndGreedScore: number,
  dxyValue: number
): VerdictResult {
  const [klines, setKlines] = useState<Partial<Record<Timeframe, Kline[]>>>(() =>
    binanceService.peekKlinesForInstrument(instrument.symbol)
  );
  const [isLoadingCandles, setIsLoadingCandles] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setKlines(binanceService.peekKlinesForInstrument(instrument.symbol));

    const load = async () => {
      if (!cancelled) setIsLoadingCandles(true);
      const data = await binanceService.fetchKlinesForInstrument(
        { symbol: instrument.symbol },
        TIMEFRAMES
      );
      if (!cancelled) {
        setKlines(data);
        setIsLoadingCandles(false);
      }
    };

    void load();
    const timer = window.setInterval(() => void load(), REFRESH_MS);

    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [instrument.symbol]);

  const verdict = useMemo(
    () => generateVerdictForInstrument(instrument, fearAndGreedScore, dxyValue, klines),
    [instrument, fearAndGreedScore, dxyValue, klines]
  );

  const liveTimeframes = TIMEFRAMES.filter((tf) => (klines[tf]?.length ?? 0) >= MIN_REAL_CANDLES).length;

  let candleSummary: CandleSummary;
  if (liveTimeframes === TIMEFRAMES.length) candleSummary = 'live';
  else if (liveTimeframes > 0) candleSummary = 'mixed';
  else if (isLoadingCandles) candleSummary = 'loading';
  else candleSummary = 'simulated';

  return { verdict, candleSummary, liveTimeframes, isLoadingCandles };
}
