import React, { useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { Timeframe } from '../types';
import { useVerdict } from '../hooks/useVerdict';
import { formatPrice } from '../utils/format';
import {
  TrendingUp,
  TrendingDown,
  Minus,
  Zap,
  Clock,
  Lock,
  ShieldCheck,
} from 'lucide-react';

interface TradingViewChartProps {
  heightClass?: string;
  showVerdictOverlay?: boolean;
}

interface TradingViewWidgetOptions {
  autosize: boolean;
  symbol: string;
  interval: string;
  timezone: string;
  theme: string;
  style: string;
  locale: string;
  toolbar_bg: string;
  enable_publishing: boolean;
  hide_top_toolbar: boolean;
  hide_legend: boolean;
  save_image: boolean;
  container_id: string;
  disabled_features: string[];
  studies: string[];
}

interface TradingViewWindow extends Window {
  TradingView?: {
    widget: new (options: TradingViewWidgetOptions) => unknown;
  };
}

const TV_INTERVAL: Record<Timeframe, string> = {
  '15m': '15',
  '1h': '60',
  '4h': '240',
  '1d': 'D',
};

export const TradingViewChart: React.FC<TradingViewChartProps> = ({
  heightClass = 'h-[360px] sm:h-[480px] lg:h-[540px]',
  showVerdictOverlay = true,
}) => {
  const {
    selectedInstrument,
    fearAndGreed,
    dxyInput,
    consent,
    grantConsent,
    triggerBotTrade,
    setActiveTab,
    activeTimeframe,
    setActiveTimeframe,
  } = useApp();

  const containerRef = useRef<HTMLDivElement>(null);
  const consentGranted = consent?.granted === true;

  // Same inputs as the verdict terminal, so both views always agree.
  const { verdict: verdictData } = useVerdict(selectedInstrument, fearAndGreed.value, dxyInput);
  const currentTfVerdict = verdictData.timeframes[activeTimeframe];

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    container.innerHTML = '';

    // TradingView is a third-party service. Load it only after consent.
    if (!consentGranted) return;

    const containerId = `tv_chart_${selectedInstrument.symbol}_${activeTimeframe}`;
    const widgetDiv = document.createElement('div');
    widgetDiv.id = containerId;
    widgetDiv.style.width = '100%';
    widgetDiv.style.height = '100%';
    container.appendChild(widgetDiv);

    const tvWindow = window as TradingViewWindow;
    const symbol = selectedInstrument.tradingViewSymbol || `BINANCE:${selectedInstrument.symbol}`;

    const initWidget = () => {
      if (tvWindow.TradingView) {
        new tvWindow.TradingView.widget({
          autosize: true,
          symbol,
          interval: TV_INTERVAL[activeTimeframe],
          timezone: 'Etc/UTC',
          theme: 'dark',
          style: '1',
          locale: 'en',
          toolbar_bg: '#0c121e',
          enable_publishing: false,
          hide_top_toolbar: false,
          hide_legend: false,
          save_image: false,
          container_id: containerId,
          disabled_features: ['header_resolutions', 'header_interval_dialog_button'],
          studies: ['MASimple@tv-basicstudies', 'ATR@tv-basicstudies'],
        });
      }
    };

    if (tvWindow.TradingView) {
      initWidget();
    } else {
      const script = document.createElement('script');
      script.src = 'https://s3.tradingview.com/tv.js';
      script.async = true;
      script.onload = initWidget;
      container.appendChild(script);
    }

    // Fallback iframe when the script is blocked.
    const timer = window.setTimeout(() => {
      const activeWidget = document.getElementById(containerId);
      if (activeWidget && activeWidget.childNodes.length === 0) {
        const symbolEncoded = encodeURIComponent(symbol);
        const iframe = document.createElement('iframe');
        iframe.src = `https://s.tradingview.com/widgetembed/?frameElementId=tradingview_widget&symbol=${symbolEncoded}&interval=${TV_INTERVAL[activeTimeframe]}&hidesidetoolbar=0&symboledit=1&saveimage=0&toolbarbg=0c121e&studies=%5B%5D&theme=dark&style=1&timezone=Etc%2FUTC`;
        iframe.title = `TradingView chart for ${selectedInstrument.displaySymbol}`;
        iframe.style.width = '100%';
        iframe.style.height = '100%';
        iframe.style.border = 'none';
        activeWidget.innerHTML = '';
        activeWidget.appendChild(iframe);
      }
    }, 2200);

    // Keep the timeframe in sync if it is changed inside the TradingView widget.
    const handleMessage = (e: MessageEvent) => {
      try {
        if (!e.data) return;
        const data = typeof e.data === 'string' ? JSON.parse(e.data) : e.data;
        const interval: string | undefined = data?.interval || data?.data?.interval;
        if (!interval) return;
        if (interval === '15' || interval === '15m') setActiveTimeframe('15m');
        else if (interval === '60' || interval === '1h') setActiveTimeframe('1h');
        else if (interval === '240' || interval === '4h') setActiveTimeframe('4h');
        else if (interval === 'D' || interval === '1D') setActiveTimeframe('1d');
      } catch {
        // Ignore messages that are not JSON.
      }
    };
    window.addEventListener('message', handleMessage);

    return () => {
      clearTimeout(timer);
      window.removeEventListener('message', handleMessage);
    };
  }, [
    consentGranted,
    selectedInstrument.symbol,
    selectedInstrument.tradingViewSymbol,
    selectedInstrument.displaySymbol,
    activeTimeframe,
    setActiveTimeframe,
  ]);

  const isBuy = currentTfVerdict.verdict === 'BUY';
  const isSell = currentTfVerdict.verdict === 'SELL';
  const isNeutral = currentTfVerdict.verdict === 'NEUTRAL';
  const changePositive = selectedInstrument.change24h >= 0;

  const handleExecuteBot = () => {
    if (isNeutral) return;
    triggerBotTrade(
      selectedInstrument.symbol,
      activeTimeframe,
      currentTfVerdict.verdict,
      currentTfVerdict.stopLoss,
      currentTfVerdict.takeProfit1
    );
  };

  return (
    <section
      className="bg-[#0e1524] rounded-2xl border border-[#1d2a42] overflow-hidden shadow-2xl flex flex-col"
      aria-label={`Market chart and verdict for ${selectedInstrument.displaySymbol}`}
    >
      {/* Chart header */}
      <div className="px-3 sm:px-4 py-2.5 sm:py-3 bg-[#11192b] border-b border-[#1c2940] flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <span className="font-extrabold text-sm sm:text-base text-white font-mono tracking-tight">
              {selectedInstrument.displaySymbol}
            </span>
            <span className="text-xs text-gray-300 font-medium hidden md:inline">
              ({selectedInstrument.name})
            </span>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 font-mono text-xs sm:text-sm">
            <span className="font-bold text-white">${formatPrice(selectedInstrument.price)}</span>
            <span
              className={`text-[11px] sm:text-xs font-semibold px-1.5 sm:px-2 py-0.5 rounded ${
                changePositive
                  ? 'bg-[#00E676]/20 text-[#4ADE80]'
                  : 'bg-[#FF3366]/20 text-[#FF8099]'
              }`}
            >
              {changePositive ? '+' : ''}
              {selectedInstrument.change24h.toFixed(2)}%
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border ${
              selectedInstrument.category === 'metal'
                ? 'bg-[#FFB800]/15 text-[#FFB800] border-[#FFB800]/30'
                : 'bg-[#00E5FF]/15 text-[#00E5FF] border-[#00E5FF]/30'
            }`}
          >
            {selectedInstrument.category === 'metal' ? 'BULLION / METAL' : 'CRYPTO PAIR'}
          </span>

          {selectedInstrument.priceSource === 'derived' && (
            <span
              className="text-[10px] font-mono font-bold px-2 py-0.5 rounded border bg-[#FFB800]/10 text-[#FFC94D] border-[#FFB800]/30"
              title="Price is calculated from the PAXG/USDT gold price."
            >
              DERIVED PRICE
            </span>
          )}
          {selectedInstrument.priceSource === 'sample' && (
            <span
              className="text-[10px] font-mono font-bold px-2 py-0.5 rounded border bg-[#FF3366]/10 text-[#FF8099] border-[#FF3366]/30"
              title="Live feed is not connected. This is a sample price."
            >
              SAMPLE PRICE
            </span>
          )}

          <span
            className={`text-[11px] font-mono hidden sm:inline-flex items-center gap-1.5 px-2 py-0.5 rounded border ${
              currentTfVerdict.klineSource === 'live'
                ? 'text-[#4ADE80] border-[#00E676]/30'
                : 'text-[#FFC94D] border-[#FFB800]/30'
            }`}
          >
            {currentTfVerdict.klineSource === 'live' ? 'Live candles' : 'Simulated candles'}
          </span>
        </div>
      </div>

      {/* Verdict overlay and timeframe switcher */}
      {showVerdictOverlay && (
        <div className="px-3 sm:px-4 py-2.5 bg-gradient-to-r from-[#121c32] via-[#0f172a] to-[#121c32] border-b border-[#21304d] flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex flex-wrap items-center gap-2.5">
            <div
              className="flex items-center gap-1 bg-[#090e18] p-1 rounded-xl border border-[#21314f]"
              role="group"
              aria-label="Chart timeframe"
            >
              <Clock className="w-3 h-3 text-[#9DB8FF] mx-1" aria-hidden="true" />
              {(['15m', '1h', '4h', '1d'] as Timeframe[]).map((tf) => (
                <button
                  type="button"
                  key={tf}
                  onClick={() => setActiveTimeframe(tf)}
                  aria-pressed={activeTimeframe === tf}
                  className={`px-2.5 py-1 text-xs font-mono font-bold rounded-lg transition-all ${
                    activeTimeframe === tf
                      ? 'bg-[#2962FF] text-white shadow-lg shadow-[#2962FF]/40 border border-[#4d7eff]'
                      : 'text-gray-300 hover:text-white hover:bg-[#141d30]'
                  }`}
                >
                  {tf.toUpperCase()}
                </button>
              ))}
            </div>

            <div
              role="status"
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-bold font-mono tracking-wide ${
                isBuy
                  ? 'bg-[#00E676]/20 border border-[#00E676]/60 text-[#4ADE80]'
                  : isSell
                  ? 'bg-[#FF3366]/20 border border-[#FF3366]/60 text-[#FF8099]'
                  : 'bg-yellow-500/20 border border-yellow-500/50 text-yellow-300'
              }`}
            >
              {isBuy ? (
                <TrendingUp className="w-4 h-4" aria-hidden="true" />
              ) : isSell ? (
                <TrendingDown className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Minus className="w-4 h-4" aria-hidden="true" />
              )}
              <span>
                {activeTimeframe.toUpperCase()} VERDICT: {currentTfVerdict.verdict}
              </span>
              <span className="text-[11px] font-normal opacity-90">
                ({currentTfVerdict.confidence}% conviction)
              </span>
            </div>

            {!isNeutral && (
              <div className="hidden lg:flex items-center gap-1 text-gray-300 font-mono text-xs">
                <span>R:R</span>
                <span className="font-bold text-[#00E5FF]">1:{currentTfVerdict.riskRewardRatio}</span>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
            {isNeutral ? (
              <div className="flex items-center gap-2 bg-[#0d1424] px-3 py-1.5 rounded-xl border border-yellow-500/40 text-yellow-300">
                <span className="w-2 h-2 rounded-full bg-yellow-400" aria-hidden="true" />
                <span className="font-bold tracking-wide">STAND ASIDE</span>
                <span className="text-gray-200 font-sans text-xs">No active setup</span>
              </div>
            ) : (
              <>
                <div className="flex items-center gap-1 bg-[#152037] px-2.5 py-1 rounded-lg border border-[#233352]">
                  <span className="text-gray-300 text-[11px]">Entry</span>
                  <span className="text-white font-semibold">${formatPrice(currentTfVerdict.entryPrice)}</span>
                </div>
                <div className="flex items-center gap-1 bg-[#00E676]/10 px-2.5 py-1 rounded-lg border border-[#00E676]/30">
                  <span className="text-[#4ADE80] text-[11px] font-bold">TP</span>
                  <span className="text-white font-semibold">${formatPrice(currentTfVerdict.takeProfit1)}</span>
                </div>
                <div className="flex items-center gap-1 bg-[#FF3366]/10 px-2.5 py-1 rounded-lg border border-[#FF3366]/30">
                  <span className="text-[#FF8099] text-[11px] font-bold">SL</span>
                  <span className="text-white font-semibold">${formatPrice(currentTfVerdict.stopLoss)}</span>
                </div>

                <button
                  type="button"
                  onClick={handleExecuteBot}
                  title="Add this simulated paper trade to the trading bot"
                  className="flex items-center gap-1.5 bg-[#2962FF] hover:bg-[#1e4bd8] text-white px-3 py-1.5 rounded-lg font-semibold transition-all shadow-md shadow-[#2962FF]/20"
                >
                  <Zap className="w-3.5 h-3.5 text-[#FFB800]" aria-hidden="true" />
                  <span>Bot trade</span>
                </button>
              </>
            )}

            <button
              type="button"
              onClick={() => setActiveTab('verdict')}
              className="text-[#00E5FF] hover:underline text-xs font-sans font-medium hidden sm:inline ml-1"
            >
              Full analysis →
            </button>
          </div>
        </div>
      )}

      {/* Chart body */}
      <div className={`relative w-full ${heightClass} bg-[#0b101c]`}>
        {consentGranted ? (
          <div
            ref={containerRef}
            className="w-full h-full"
            role="region"
            aria-label={`TradingView chart for ${selectedInstrument.displaySymbol}, ${activeTimeframe} timeframe`}
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center gap-4 px-6 text-center">
            <div className="w-12 h-12 rounded-2xl bg-[#00E5FF]/10 border border-[#00E5FF]/30 flex items-center justify-center text-[#00E5FF]">
              <Lock className="w-6 h-6" aria-hidden="true" />
            </div>
            <div className="max-w-md space-y-1">
              <h2 className="text-base font-bold text-white">Market chart needs your consent</h2>
              <p className="text-sm text-gray-200 leading-relaxed">
                The live chart is loaded from TradingView, a third-party service. It may set its own
                cookies. We load it only after you accept storage consent. The verdict above works
                without it.
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={grantConsent}
                className="px-4 py-2.5 rounded-xl bg-[#2962FF] hover:bg-[#1f4cdb] text-white text-sm font-bold flex items-center gap-2"
              >
                <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                Allow and load chart
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('privacy')}
                className="px-4 py-2.5 rounded-xl bg-[#16223b] hover:bg-[#203052] border border-[#263a61] text-gray-100 text-sm font-bold"
              >
                Read privacy notice
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
