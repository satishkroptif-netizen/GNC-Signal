# GnC Signal — Crypto & Precious Metals Analysis Demo

An educational demo terminal for crypto and precious-metal market analysis with a simulated paper-trading bot. It is not investment advice, it places no real trades, and it takes no payments.

## Features

- **Live price ribbon** — Binance public REST and WebSocket streams for BTC, ETH, SOL, BNB, XRP, DOGE, AVAX, LINK and PAXG (gold token). The ribbon shows "Feed offline — showing sample prices" when the feed fails.
- **Chart** — TradingView widget with timeframe sync (15m, 1h, 4h, 1D) and a verdict overlay. The widget loads only after storage consent.
- **Verdict terminal** — Four timeframes (15m, 1h, 4h, 1d) built from real Binance OHLC candles (EMA 10/30, ADX, ATR, RSI, 6-factor scoring). If the candle feed fails, the timeframe falls back to simulated candles and is labelled as such. The 15m/1h/4h/1d views share one DXY input, so the chart and verdict panel always agree.
- **Free verdict limit** — 2 free verdict views; a demo VIP switch unlocks all views without payment.
- **Simulated trading bot** — Paper positions marked to live prices, TP/SL exits at the TP/SL fill price, win rate and profit factor from closed trades.
- **Asset explorer** and **macro calendar** with sample events.
- **Account (demo)** — Name, phone, email with a browser-generated 6-digit verification code. No password, no email is sent.
- **Privacy & Data page** — DPDP Act, 2023 controls: consent banner, plain-language notice (English and Hindi), itemised data list, withdraw consent, download data, erase all data, grievance contact.

## Real vs simulated data

| Data | Source |
| --- | --- |
| Crypto prices, PAXG price, candles | Live Binance public API |
| XAU, XAG, XPT prices and candles | Derived from PAXG (labelled "Derived") |
| Fear & Greed index | Alternative.me API; sample fallback if the fetch fails (labelled) |
| 10-year yield, rate cycle, inflation, funding rate, order flow | Fixed sample assumptions (labelled) |
| DXY | Manual input shared by all views |
| News headlines, macro calendar, initial bot history | Sample content (labelled) |

## Privacy (DPDP Act, India)

- No backend. All personal data stays in the browser's `localStorage`.
- App data is saved only after the user accepts the consent banner. If the user declines, the app works in memory only.
- Consent is recorded with a notice version and timestamp. Withdrawing consent is one click in Privacy & Data and erases saved data.
- Third parties that load in the browser are listed in the notice: Binance API, Alternative.me, TradingView (only after consent), Google Fonts.
- The notice is available in English and Hindi. The consent choice must be read in English or a language in the Eighth Schedule; add more translations before a public launch.
- The grievance contact in the notice (`privacy@gncsignal.com`) and the "18 or older" signup check are placeholders for a real operator.

## Local development

```bash
npm install
npm run dev     # http://127.0.0.1:5173
npm run build   # TypeScript check + production build
```

Stack: React 18, Vite 5, TypeScript (strict, unused checks on), Tailwind CSS 3.
