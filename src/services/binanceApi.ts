import { Instrument } from '../types';
import { INITIAL_INSTRUMENTS } from '../utils/instrumentsData';

export type TickerUpdateCallback = (updated: Record<string, Partial<Instrument>>) => void;

class BinanceService {
  private ws: WebSocket | null = null;
  private subscribers: Set<TickerUpdateCallback> = new Set();
  private pollInterval: number | null = null;
  private isConnected = false;
  private latestPrices: Record<string, number> = {};

  public subscribe(cb: TickerUpdateCallback): () => void {
    this.subscribers.add(cb);
    if (!this.ws && !this.pollInterval) {
      this.initConnection();
    }
    return () => {
      this.subscribers.delete(cb);
      if (this.subscribers.size === 0) {
        this.cleanup();
      }
    };
  }

  private notify(updates: Record<string, Partial<Instrument>>) {
    // Store latest prices for consistency
    Object.entries(updates).forEach(([sym, data]) => {
      if (data.price !== undefined) {
        this.latestPrices[sym] = data.price;
      }
    });

    // If PAXG (Gold) updated, synchronize Spot Gold (XAU) and Spot Silver (XAG)
    if (updates['PAXGUSDT'] && updates['PAXGUSDT'].price) {
      const goldPrice = updates['PAXGUSDT'].price;
      const goldChange = updates['PAXGUSDT'].change24h ?? 0;
      
      updates['XAUUSDT'] = {
        price: goldPrice,
        change24h: goldChange,
        high24h: updates['PAXGUSDT'].high24h ?? goldPrice * 1.01,
        low24h: updates['PAXGUSDT'].low24h ?? goldPrice * 0.99,
        volume24h: 450000000
      };

      // Silver ratio ~84:1
      const silverPrice = Number((goldPrice / 84).toFixed(3));
      updates['XAGUSDT'] = {
        price: silverPrice,
        change24h: Number((goldChange * 1.15).toFixed(2)),
        high24h: Number((silverPrice * 1.015).toFixed(3)),
        low24h: Number((silverPrice * 0.985).toFixed(3)),
        volume24h: 190000000
      };

      const platPrice = Number((goldPrice * 0.345).toFixed(2));
      updates['XPTUSD'] = {
        price: platPrice,
        change24h: Number((goldChange * 0.8).toFixed(2)),
        high24h: Number((platPrice * 1.01).toFixed(2)),
        low24h: Number((platPrice * 0.99).toFixed(2)),
        volume24h: 75000000
      };
    }

    this.subscribers.forEach((cb) => cb(updates));
  }

  public async fetch24hrTickers(): Promise<Record<string, Partial<Instrument>>> {
    try {
      const response = await fetch('https://api.binance.com/api/v3/ticker/24hr');
      if (!response.ok) throw new Error('Binance REST response not ok');
      const data = await response.json();
      
      const tickerMap: Record<string, Partial<Instrument>> = {};
      const knownSymbols = new Set(INITIAL_INSTRUMENTS.map(i => i.symbol));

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

      this.notify(tickerMap);
      return tickerMap;
    } catch (err) {
      console.warn('Binance REST fetch error:', err);
      return {};
    }
  }

  private initConnection() {
    // 1. Initial REST fetch
    this.fetch24hrTickers();

    // 2. Continuous REST polling every 3.5 seconds to guarantee authoritative live prices
    this.pollInterval = window.setInterval(() => {
      this.fetch24hrTickers();
    }, 3500);

    // 3. Connect to Binance WebSocket for instant live ticks
    this.connectWebSocket();
  }

  private connectWebSocket() {
    try {
      // Connect to Binance multi-ticker stream
      this.ws = new WebSocket('wss://stream.binance.com:9443/ws/!miniTicker@arr');

      this.ws.onopen = () => {
        this.isConnected = true;
      };

      this.ws.onmessage = (event) => {
        try {
          const list = JSON.parse(event.data);
          if (!Array.isArray(list)) return;

          const knownSymbols = new Set(INITIAL_INSTRUMENTS.map(i => i.symbol));
          const updates: Record<string, Partial<Instrument>> = {};

          for (const item of list) {
            const sym = item.s;
            if (knownSymbols.has(sym)) {
              const currentClose = parseFloat(item.c);
              const open24h = parseFloat(item.o);
              const change24h = open24h > 0 
                ? Number((((currentClose - open24h) / open24h) * 100).toFixed(2)) 
                : 0;

              updates[sym] = {
                price: currentClose,
                change24h,
                high24h: parseFloat(item.h),
                low24h: parseFloat(item.l),
                volume24h: parseFloat(item.q),
              };
            }
          }

          if (Object.keys(updates).length > 0) {
            this.notify(updates);
          }
        } catch (e) {
          // ignore parsing error
        }
      };

      this.ws.onerror = () => {
        // WebSocket error; periodic REST polling continues running seamlessly
      };

      this.ws.onclose = () => {
        this.isConnected = false;
        // Attempt reconnect after 5 seconds
        setTimeout(() => {
          if (this.subscribers.size > 0) {
            this.connectWebSocket();
          }
        }, 5000);
      };
    } catch (e) {
      console.warn('WebSocket connection not available in this environment');
    }
  }

  private cleanup() {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    if (this.pollInterval) {
      clearInterval(this.pollInterval);
      this.pollInterval = null;
    }
    this.isConnected = false;
  }
}

export const binanceService = new BinanceService();
