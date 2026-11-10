# GnC Signal | Crypto & Precious Metals Predictive Terminal

An institutional-grade prediction terminal and automated paper trading bot for Binance cryptocurrencies and precious metals (Gold & Silver).

---

## 🚀 Key Features

### 1. Live Price Ticker Ribbon
- Real-time continuous scrolling ribbon powered by **Binance Free Public API** and **Binance WebSocket miniTicker stream** (`wss://stream.binance.com:9443/ws/!miniTicker@arr`).
- Features top Binance crypto assets (BTC, ETH, SOL, BNB, XRP, DOGE, AVAX, LINK) and precious metals instruments (PAXG 1:1 physical gold ounce, Spot Gold XAU proxy, Spot Silver XAG proxy, Platinum).
- Clicking any ticker symbol instantly updates the entire terminal (TradingView chart, verdict engine, and bot focus).

### 2. Multi-Asset Search Bar
- Global search in the top navigation bar with auto-complete dropdown.
- Dedicated Asset Scanner tab with category filtering (All Assets, Precious Metals, Crypto Majors).

### 3. Always-On TradingView Chart
- Embedded interactive TradingView chart widget with symbol sync.
- Timeframe switchers: **15m**, **1h**, **4h**, and **1D**.
- **Verdict Marked on Chart**: Real-time HUD overlay on top of the chart showing:
  - Active Signal: **BUY / SELL / NEUTRAL**
  - Entry Price Level
  - Take Profit Targets (TP1 & TP2)
  - Dynamic ATR Stop Loss Level (SL)
  - Risk-to-Reward Ratio (e.g. 1:2.4)
  - 1-Click "Bot Auto-Trade" execution button.

### 4. Navigation Tabs & Free Quota Enforcement
- **Search (Main Terminal)**: Always-on chart + asset explorer catalog.
- **Verdict (Predictive Terminal)**: Deep quantitative analysis across 4 timeframes.
  - **Paywall Rule**: Allows **2 free verdicts**. View is barred after that with a high-conversion VIP prompt and 1-click test unlock.
- **Performance (Trading Bot)**: Automated bot analytics, win rate, PnL, open positions, and closed trades log.
- **Economic Calendar**: Upcoming macroeconomic releases (CPI, FOMC, NFP, GDP) with causal impact analysis for Crypto and Bullion.
- **Signup (Name, Phone, Email, Password)**: Form submission initiates the **Email OTP Authentication** step with a 6-digit verification code, countdown timer, and simulated instant email receipt.
- **Login**: Fast account sign-in + instant 1-click demo trader profile.

### 5. Multi-Factor Verdict Terminal
Quantitative analysis engine combining 6 distinct pillars:
1. **Technical Indicators**: 10 EMA & 30 EMA crossovers, ADX 14 trend strength (>25), 1-Hour Trend alignment, and dynamic ATR Stop Loss.
2. **Macroeconomic Shifts & Interest Rates**: Federal Reserve policy (Hawkish vs Dovish), interest rate cycles (Cuts vs Pauses), and CPI inflation trends.
3. **Supply & Demand Dynamics**: Order book bid/ask volume imbalance ratio, institutional accumulation vs distribution, and 24h volume delta.
4. **U.S. Dollar Strength (DXY)**: Dollar Index monitoring and inverse beta correlation on bullion and crypto.
5. **Market Sentiment & Speculation**: Live Fear & Greed Index from `Alternative.me` free API + derivatives funding rates.
6. **Interest Rates & Opportunity Cost**: 10-Year Treasury Yield and real yield opportunity cost for holding non-yielding physical metals.
- **World Monitor Live News Feed**: Real-time geopolitical and macroeconomic news stream with sentiment badges.

### 6. Inbuilt Trading Bot Engine
- Autonomous paper trading bot executing simulated trades based on verdicts across each timeframe (**15m Scalper**, **1h Trend Follower**, **4h Swing**, **1d Macro**).
- Continuously checks active positions against live Binance price updates.
- Automatically triggers Take Profit (TP) and Stop Loss (SL) exits.
- Tracks Win Rate %, Net Return ($ and %), Profit Factor, and closed trades history.

---

## 🛠️ Local Development

```bash
# Install dependencies
npm install

# Start Vite dev server
npm run dev

# Build for production
npm run build
```

Terminal is hosted on `http://localhost:3000`.
