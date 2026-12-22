import { Instrument, Kline, Timeframe } from '../types';
import { INITIAL_INSTRUMENTS, METAL_DERIVED_FROM_GOLD } from '../utils/instrumentsData';

export type TickerUpdateCallback = (updated: Record<string, Partial<Instrument>>) => void;

export type FeedStatus = 'connecting' | 'live' | 'offline';

const KLINE_INTERVAL: Record<Timeframe, string> = {
  '15m': '15m',
  '1h': '1h',
  '4h': '4h',
  '1d': '1d',
};

/** Cache lifetime for candle data per timeframe. */
const KLINE_TTL_MS: Record<Timeframe, number> = {
  '15m': 60_000,
  '1h': 5 * 60_000,
  '4h': 15 * 60_000,
  '1d': 30 * 60_000,
};

const KLINE_LIMIT = 120;

interface KlineSet {
  timeframes: Partial<Record<Timeframe, Kline[]>>;
  updatedAt: Partial<Record<Timeframe, number>>;
}

type RawKline = [number, string, string, string, string, string, ...unknown[]];

class BinanceService {
  private ws: WebSocket | null = null;
  private subscribers: Set<TickerUpdateCallback> = new Set();
  private statusSubscribers: Set<(status: FeedStatus) => void> = new Set();
  private pollInterval: number | null = null;
  private reconnectTimer: number | null = null;
  private status: FeedStatus = 'connecting';
  private restFailures = 0;
  private klineCache = new Map<string, KlineSet>();
  private klineRequests = new Map<string, Promise<Kline[]>>();

  public getStatus(): FeedStatus {
    return this.status;
  }

  public subscribeStatus(cb: (status: FeedStatus) => void): () => void {
    this.statusSubscribers.add(cb);
    cb(this.status);
    return () => {
      this.statusSubscribers.delete(cb);
    };
  }

  private setStatus(next: FeedStatus): void {
    if (this.status === next) return;
    this.status = next;
    this.statusSubscribers.forEach((cb) => cb(next));
  }

  public subscribe(cb: TickerUpdateCallback): () => void {
    this.subscribers.add(cb);
    if (!this.ws && !this.pollInterval) {
      this.initConnection();
    }
    return () => {
      this.subscribers.delete(cb);
      if (this.subscribers.size === 0) {
        this.cleanup();
        this.setStatus('connecting');
      }
    };
  }

  private notify(updates: Record<string, Partial<Instrument>>): void {
    // If the gold token updated, also update the derived metal instruments.
    const gold = updates['PAXGUSDT'];
    if (gold && gold.price) {
      const goldPrice = gold.price;
      const goldChange = gold.change24h ?? 0;

      Object.entries(METAL_DERIVED_FROM_GOLD).forEach(([symbol, scale]) => {
        if (symbol === 'XAUUSDT') {
          updates[symbol] = {
            price: Number(goldPrice.toFixed(2)),
            change24h: goldChange,
            high24h: Number((goldPrice * 1.01).toFixed(2)),
            low24h: Number((goldPrice * 0.99).toFixed(2)),
            volume24h: 450000000,
            priceSource: 'derived',
          };
          return;
        }
        const derivedPrice = Number((goldPrice * scale).toFixed(scale < 0.01 ? 4 : 2));
        updates[symbol] = {
          price: derivedPrice,
          change24h: Number((goldChange * (symbol === 'XAGUSDT' ? 1.15 : 0.8)).toFixed(2)),
          high24h: Number((derivedPrice * 1.01).toFixed(scale < 0.01 ? 4 : 2)),
          low24h: Number((derivedPrice * 0.99).toFixed(scale < 0.01 ? 4 : 2)),
          volume24h: symbol === 'XAGUSDT' ? 190000000 : 75000000,
          priceSource: 'derived',
        };
      });
    }

    // Direct Binance pairs are live once the feed sends them.
    Object.keys(updates).forEach((symbol) => {
      if (!(symbol in METAL_DERIVED_FROM_GOLD) && updates[symbol].price !== undefined) {
        updates[symbol].priceSource = 'live';
      }
    });

    this.subscribers.forEach((cb) => cb(updates));
  }

  public async fetch24hrTickers(): Promise<Record<string, Partial<Instrument>>> {
    try {
      const response = await fetch('https://api.binance.com/api/v3/ticker/24hr');
      if (!response.ok) throw new Error(`Binance REST error: ${response.status}`);
      const data: Array<Record<string, string>> = await response.json();

      const tickerMap: Record<string, Partial<Instrument>> = {};
      const knownSymbols = new Set(INITIAL_INSTRUMENTS.map((i) => i.symbol));

      for (const item of data) {
        if (knownSymbols.has(item.symbol)) {
          tickerMap[item.symbol] = {
            price: parseFloat(item.lastPrice),
            change24h: parseFloat(item.priceChangePercent),
            high24h: parseFloat(item.highPrice),
            low24h: parseFloat(item.lowPrice),
            volume24h: parseFloat(item.quoteVolume),
          };
        }
      }

      if (Object.keys(tickerMap).length === 0) throw new Error('No known tickers in Binance response');

      this.restFailures = 0;
      this.setStatus('live');
      this.notify(tickerMap);
      return tickerMap;
    } catch (err) {
      this.restFailures += 1;
      console.warn('Binance REST fetch error:', err);
      // Keep showing live if the websocket still delivers ticks.
      if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
        this.setStatus(this.restFailures >= 2 ? 'offline' : 'connecting');
      }
      return {};
    }
  }

  private initConnection(): void {
    this.setStatus('connecting');
    this.fetch24hrTickers();

    // REST polling keeps prices authoritative even if the websocket drops.
    this.pollInterval = window.setInterval(() => {
      this.fetch24hrTickers();
    }, 3500);

    this.connectWebSocket();
  }

  private connectWebSocket(): void {
    try {
      this.ws = new WebSocket('wss://stream.binance.com:9443/ws/!miniTicker@arr');

      this.ws.onopen = () => {
        this.restFailures = 0;
        this.setStatus('live');
      };

      this.ws.onmessage = (event) => {
        try {
          const list = JSON.parse(event.data) as Array<{
            s: string; c: string; o: string; h: string; l: string; q: string;
          }>;
          if (!Array.isArray(list)) return;

          const knownSymbols = new Set(INITIAL_INSTRUMENTS.map((i) => i.symbol));
          const updates: Record<string, Partial<Instrument>> = {};

          for (const item of list) {
            if (!knownSymbols.has(item.s)) continue;
            const currentClose = parseFloat(item.c);
            const open24h = parseFloat(item.o);
            updates[item.s] = {
              price: currentClose,
              change24h: open24h > 0 ? Number((((currentClose - open24h) / open24h) * 100).toFixed(2)) : 0,
              high24h: parseFloat(item.h),
              low24h: parseFloat(item.l),
              volume24h: parseFloat(item.q),
            };
          }

          if (Object.keys(updates).length > 0) {
            this.setStatus('live');
            this.notify(updates);
          }
        } catch {
          // Ignore a malformed websocket message.
        }
      };

      this.ws.onerror = () => {
        // REST polling continues. Status is updated from REST results.
      };

      this.ws.onclose = () => {
        this.ws = null;
        if (this.subscribers.size > 0) {
          this.reconnectTimer = window.setTimeout(() => this.connectWebSocket(), 5000);
        }
      };
    } catch {
      // WebSocket not available. REST polling still runs.
    }
  }

  private cleanup(): void {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    if (this.pollInterval) {
      clearInterval(this.pollInterval);
      this.pollInterval = null;
    }
  }

  /** Returns cached candles for an instrument without a network call. */
  public peekKlinesForInstrument(symbol: string): Partial<Record<Timeframe, Kline[]>> {
    const entry = this.klineCache.get(symbol);
    return entry ? { ...entry.timeframes } : {};
  }

  /**
   * Fetches OHLC candles for all timeframes of an instrument.
   * Crypto pairs use their Binance symbol. Derived metals use PAXG/USDT candles, scaled.
   * Failed timeframes are left out so the caller can label those timeframes as fallback candles.
   */
  public async fetchKlinesForInstrument(
    instrument: Pick<Instrument, 'symbol'>,
    timeframes: Timeframe[] = ['15m', '1h', '4h', '1d']
  ): Promise<Partial<Record<Timeframe, Kline[]>>> {
    const symbol = instrument.symbol;
    const derivedScale = METAL_DERIVED_FROM_GOLD[symbol];
    const upstreamSymbol = derivedScale !== undefined ? 'PAXGUSDT' : symbol;
    const scale = derivedScale ?? 1;

    const existing = this.klineCache.get(symbol) ?? { timeframes: {}, updatedAt: {} };
    const pending = timeframes.filter((tf) => {
      const cached = existing.timeframes[tf];
      const updatedAt = existing.updatedAt[tf] ?? 0;
      return !cached || cached.length === 0 || Date.now() - updatedAt >= KLINE_TTL_MS[tf];
    });

    if (pending.length > 0) {
      await Promise.all(
        pending.map(async (tf) => {
          try {
            const candles = await this.fetchKlines(upstreamSymbol, KLINE_INTERVAL[tf], KLINE_LIMIT, scale);
            if (candles.length > 0) {
              existing.timeframes[tf] = candles;
              existing.updatedAt[tf] = Date.now();
            }
          } catch (err) {
            console.warn(`Binance klines error for ${symbol} ${tf}:`, err);
          }
        })
      );
      this.klineCache.set(symbol, existing);
    }

    const result: Partial<Record<Timeframe, Kline[]>> = {};
    timeframes.forEach((tf) => {
      const candles = existing.timeframes[tf];
      if (candles && candles.length > 0) result[tf] = candles;
    });
    return result;
  }

  private async fetchKlines(
    symbol: string,
    interval: string,
    limit: number,
    scale: number
  ): Promise<Kline[]> {
    // Share one request when two views ask for the same candles at the same time.
    const key = `${symbol}:${interval}:${limit}:${scale}`;
    const inFlight = this.klineRequests.get(key);
    if (inFlight) return inFlight;

    const request = (async () => {
      const url = `https://api.binance.com/api/v3/klines?symbol=${encodeURIComponent(symbol)}&interval=${encodeURIComponent(
        interval
      )}&limit=${limit}`;
      const response = await fetch(url);
      if (!response.ok) throw new Error(`Binance klines error: ${response.status}`);
      const raw = (await response.json()) as RawKline[];
      if (!Array.isArray(raw)) throw new Error('Unexpected kline response');

      return raw.map((k) => ({
        time: Number(k[0]),
        open: parseFloat(k[1]) * scale,
        high: parseFloat(k[2]) * scale,
        low: parseFloat(k[3]) * scale,
        close: parseFloat(k[4]) * scale,
        volume: parseFloat(k[5]),
      }));
    })();

    this.klineRequests.set(key, request);
    try {
      return await request;
    } finally {
      this.klineRequests.delete(key);
    }
  }
}

export const binanceService = new BinanceService();
