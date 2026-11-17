import React, { useEffect, useRef, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { Timeframe } from '../types';
import { generateVerdictForInstrument } from '../services/indicators';
import { 
  TrendingUp, 
  TrendingDown, 
  Minus, 
  Target, 
  ShieldAlert, 
  Zap, 
  Clock,
  ArrowRight
} from 'lucide-react';

interface TradingViewChartProps {
  heightClass?: string;
  showVerdictOverlay?: boolean;
}

export const TradingViewChart: React.FC<TradingViewChartProps> = ({ 
  heightClass = "h-[360px] sm:h-[480px] lg:h-[540px]", 
  showVerdictOverlay = true 
}) => {
  const { 
    selectedInstrument, 
    fearAndGreed, 
    triggerBotTrade, 
    setActiveTab, 
    activeTimeframe, 
    setActiveTimeframe 
  } = useApp();

  const containerRef = useRef<HTMLDivElement>(null);

  // Compute live verdict for selected instrument & active timeframe
  const verdictData = useMemo(() => {
    return generateVerdictForInstrument(selectedInstrument, fearAndGreed.value);
  }, [selectedInstrument, fearAndGreed.value]);

  const currentTfVerdict = verdictData.timeframes[activeTimeframe];

  // Map timeframe to TradingView interval string
  const tvIntervalMap: Record<Timeframe, string> = {
    '15m': '15',
    '1h': '60',
    '4h': '240',
    '1d': 'D'
  };

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    container.innerHTML = '';

    const containerId = `tv_chart_${selectedInstrument.symbol}_${activeTimeframe}`;
    const widgetDiv = document.createElement('div');
    widgetDiv.id = containerId;
    widgetDiv.style.width = '100%';
    widgetDiv.style.height = '100%';
    container.appendChild(widgetDiv);

    const initWidget = () => {
      if ((window as any).TradingView) {
        new (window as any).TradingView.widget({
          autosize: true,
          symbol: selectedInstrument.tradingViewSymbol || `BINANCE:${selectedInstrument.symbol}`,
          interval: tvIntervalMap[activeTimeframe],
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
          disabled_features: [
            'header_resolutions',
            'header_interval_dialog_button'
          ],
          studies: [
            'MASimple@tv-basicstudies',
            'ATR@tv-basicstudies'
          ]
        });
      }
    };

    if ((window as any).TradingView) {
      initWidget();
    } else {
      const script = document.createElement('script');
      script.src = 'https://s3.tradingview.com/tv.js';
      script.async = true;
      script.onload = initWidget;
      container.appendChild(script);
    }

    // Fallback iframe if script blocked
    const timer = setTimeout(() => {
      if (widgetDiv && widgetDiv.childNodes.length === 0) {
        const symbolEncoded = encodeURIComponent(selectedInstrument.tradingViewSymbol || `BINANCE:${selectedInstrument.symbol}`);
        const iframe = document.createElement('iframe');
        iframe.src = `https://s.tradingview.com/widgetembed/?frameElementId=tradingview_widget&symbol=${symbolEncoded}&interval=${tvIntervalMap[activeTimeframe]}&hidesidetoolbar=0&symboledit=1&saveimage=0&toolbarbg=0c121e&studies=%5B%5D&theme=dark&style=1&timezone=Etc%2FUTC`;
        iframe.style.width = '100%';
        iframe.style.height = '100%';
        iframe.style.border = 'none';
        widgetDiv.innerHTML = '';
        widgetDiv.appendChild(iframe);
      }
    }, 2200);

    // Listen for any postMessages from TradingView if interval is changed
    const handleMessage = (e: MessageEvent) => {
      try {
        if (!e.data) return;
        const data = typeof e.data === 'string' ? JSON.parse(e.data) : e.data;
        const interval = data?.interval || data?.data?.interval;
        if (interval) {
          if (interval === '15' || interval === '15m') setActiveTimeframe('15m');
          else if (interval === '60' || interval === '1h') setActiveTimeframe('1h');
          else if (interval === '240' || interval === '4h') setActiveTimeframe('4h');
          else if (interval === 'D' || interval === '1D') setActiveTimeframe('1d');
        }
      } catch {}
    };
    window.addEventListener('message', handleMessage);

    return () => {
      clearTimeout(timer);
      window.removeEventListener('message', handleMessage);
    };
  }, [selectedInstrument.symbol, selectedInstrument.tradingViewSymbol, activeTimeframe, setActiveTimeframe]);

  const handleExecuteBot = () => {
    if (currentTfVerdict.verdict === 'NEUTRAL') return;
    triggerBotTrade(
      selectedInstrument.symbol,
      activeTimeframe,
      currentTfVerdict.verdict,
      currentTfVerdict.stopLoss,
      currentTfVerdict.takeProfit1
    );
  };

  const isBuy = currentTfVerdict.verdict === 'BUY';
  const isSell = currentTfVerdict.verdict === 'SELL';
  const isNeutral = currentTfVerdict.verdict === 'NEUTRAL';

  return (
    <div className="bg-[#0e1524] rounded-2xl border border-[#1d2a42] overflow-hidden shadow-2xl flex flex-col">
      {/* Chart Header Bar */}
      <div className="px-3 sm:px-4 py-2.5 sm:py-3 bg-[#11192b] border-b border-[#1c2940] flex flex-wrap items-center justify-between gap-2.5">
        {/* Active Instrument Details */}
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <span className="font-extrabold text-sm sm:text-base text-white font-mono tracking-tight">
              {selectedInstrument.displaySymbol}
            </span>
            <span className="text-xs text-gray-400 font-medium hidden md:inline">
              ({selectedInstrument.name})
            </span>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 font-mono text-xs sm:text-sm">
            <span className="font-bold text-white">
              ${selectedInstrument.price >= 1000 
                ? selectedInstrument.price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
                : selectedInstrument.price.toFixed(selectedInstrument.price < 1 ? 4 : 2)}
            </span>
            <span className={`text-[11px] sm:text-xs font-semibold px-1.5 sm:px-2 py-0.5 rounded ${
              selectedInstrument.change24h >= 0 
                ? 'bg-[#00E676]/20 text-[#00E676]' 
                : 'bg-[#FF3366]/20 text-[#FF3366]'
            }`}>
              {selectedInstrument.change24h >= 0 ? '+' : ''}{selectedInstrument.change24h.toFixed(2)}%
            </span>
          </div>
        </div>

        {/* Global Asset Category tag & Live Status */}
        <div className="flex items-center gap-2">
          <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border ${
            selectedInstrument.category === 'metal' 
              ? 'bg-[#FFB800]/15 text-[#FFB800] border-[#FFB800]/30' 
              : 'bg-[#00E5FF]/15 text-[#00E5FF] border-[#00E5FF]/30'
          }`}>
            {selectedInstrument.category === 'metal' ? 'BULLION / METALS' : 'CRYPTO PAIR'}
          </span>
          <span className="text-[11px] text-gray-400 font-mono hidden sm:flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-[#00E676] animate-pulse" /> Live Stream
          </span>
        </div>
      </div>

      {/* Dynamic Verdict Overlay with Integrated Timeframe Switcher */}
      {showVerdictOverlay && (
        <div className="px-3 sm:px-4 py-2.5 bg-gradient-to-r from-[#121c32] via-[#0f172a] to-[#121c32] border-b border-[#21304d] flex flex-wrap items-center justify-between gap-3 text-xs">
          
          {/* Main Timeframe Selector & Dynamic Verdict Badge */}
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Integrated Timeframe Switcher Pills */}
            <div className="flex items-center gap-1 bg-[#090e18] p-1 rounded-xl border border-[#21314f]">
              <span className="text-[10px] text-gray-400 px-1 font-mono flex items-center gap-0.5">
                <Clock className="w-3 h-3 text-[#2962FF]" />
              </span>
              {(['15m', '1h', '4h', '1d'] as Timeframe[]).map(tf => (
                <button
                  key={tf}
                  onClick={() => setActiveTimeframe(tf)}
                  className={`px-2.5 py-1 text-xs font-mono font-bold rounded-lg transition-all ${
                    activeTimeframe === tf
                      ? 'bg-[#2962FF] text-white shadow-lg shadow-[#2962FF]/40 border border-[#4d7eff]'
                      : 'text-gray-400 hover:text-white hover:bg-[#141d30]'
                  }`}
                >
                  {tf.toUpperCase()}
                </button>
              ))}
            </div>

            {/* Verdict Badge */}
            <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-bold font-mono tracking-wide ${
              isBuy 
                ? 'bg-[#00E676]/20 border border-[#00E676]/60 text-[#00E676]' 
                : isSell 
                ? 'bg-[#FF3366]/20 border border-[#FF3366]/60 text-[#FF3366]' 
                : 'bg-yellow-500/20 border border-yellow-500/50 text-yellow-400'
            }`}>
              {isBuy ? <TrendingUp className="w-4 h-4" /> : isSell ? <TrendingDown className="w-4 h-4" /> : <Minus className="w-4 h-4" />}
              <span>{activeTimeframe.toUpperCase()} VERDICT: {currentTfVerdict.verdict}</span>
              <span className="text-[11px] font-normal opacity-90">({currentTfVerdict.confidence}% conviction)</span>
            </div>

            {!isNeutral && (
              <div className="hidden lg:flex items-center gap-1 text-gray-400 font-mono text-xs">
                <span>R:R:</span>
                <span className="font-bold text-[#00E5FF]">1:{currentTfVerdict.riskRewardRatio}</span>
              </div>
            )}
          </div>

          {/* Targets: ONLY show Entry, TP, SL if verdict is NOT NEUTRAL */}
          <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
            {isNeutral ? (
              <div className="flex items-center gap-2 bg-[#0d1424] px-3 py-1.5 rounded-xl border border-yellow-500/40 text-yellow-400">
                <span className="w-2 h-2 rounded-full bg-yellow-400 animate-pulse" />
                <span className="font-bold tracking-wide">STAND ASIDE:</span>
                <span className="text-gray-300 font-sans text-xs">No Active Setup (Market Consolidating)</span>
              </div>
            ) : (
              <>
                <div className="flex items-center gap-1 bg-[#152037] px-2.5 py-1 rounded-lg border border-[#233352]">
                  <span className="text-gray-400 text-[10px]">Entry:</span>
                  <span className="text-white font-semibold">${currentTfVerdict.entryPrice.toFixed(2)}</span>
                </div>

                <div className="flex items-center gap-1 bg-[#00E676]/10 px-2.5 py-1 rounded-lg border border-[#00E676]/30">
                  <span className="text-[#00E676] text-[10px] font-bold">TP:</span>
                  <span className="text-white font-semibold">${currentTfVerdict.takeProfit1.toFixed(2)}</span>
                </div>

                <div className="flex items-center gap-1 bg-[#FF3366]/10 px-2.5 py-1 rounded-lg border border-[#FF3366]/30">
                  <span className="text-[#FF3366] text-[10px] font-bold">SL:</span>
                  <span className="text-white font-semibold">${currentTfVerdict.stopLoss.toFixed(2)}</span>
                </div>

                {/* Quick action: Bot trade button */}
                <button
                  onClick={handleExecuteBot}
                  title="Automatically enter this trade in the Inbuilt Trading Bot"
                  className="flex items-center gap-1.5 bg-[#2962FF] hover:bg-[#1e4bd8] text-white px-3 py-1 rounded-lg font-semibold transition-all shadow-md shadow-[#2962FF]/20"
                >
                  <Zap className="w-3.5 h-3.5 text-[#FFB800]" />
                  <span>Bot Trade</span>
                </button>
              </>
            )}

            <button
              onClick={() => setActiveTab('verdict')}
              className="text-[#00E5FF] hover:underline text-xs font-sans font-medium hidden sm:inline ml-1"
            >
              Full Analysis →
            </button>
          </div>
        </div>
      )}

      {/* TradingView Widget Container */}
      <div className={`relative w-full ${heightClass} bg-[#0b101c]`}>
        <div 
          ref={containerRef} 
          className="w-full h-full"
        />
      </div>
    </div>
  );
};
