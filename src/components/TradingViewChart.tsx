import React, { useEffect, useRef, useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { Timeframe } from '../types';
import { generateVerdictForInstrument } from '../services/indicators';
import { 
  Maximize2, 
  TrendingUp, 
  TrendingDown, 
  Minus, 
  Target, 
  ShieldAlert, 
  Zap, 
  Compass,
  CheckCircle2,
  Clock
} from 'lucide-react';

interface TradingViewChartProps {
  heightClass?: string;
  showVerdictOverlay?: boolean;
}

export const TradingViewChart: React.FC<TradingViewChartProps> = ({ 
  heightClass = "h-[540px]", 
  showVerdictOverlay = true 
}) => {
  const { selectedInstrument, fearAndGreed, triggerBotTrade, setActiveTab } = useApp();
  const [selectedTimeframe, setSelectedTimeframe] = useState<Timeframe>('1h');
  const containerRef = useRef<HTMLDivElement>(null);

  // Compute live verdict for selected instrument & timeframe
  const verdictData = useMemo(() => {
    return generateVerdictForInstrument(selectedInstrument, fearAndGreed.value);
  }, [selectedInstrument, fearAndGreed.value]);

  const currentTfVerdict = verdictData.timeframes[selectedTimeframe];

  // Map our timeframe to TradingView interval string
  const tvIntervalMap: Record<Timeframe, string> = {
    '15m': '15',
    '1h': '60',
    '4h': '240',
    '1d': 'D'
  };

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // Clear previous widget
    container.innerHTML = '';

    const script = document.createElement('script');
    script.src = 'https://s3.tradingview.com/tv.js';
    script.async = true;
    script.onload = () => {
      if ((window as any).TradingView) {
        new (window as any).TradingView.widget({
          autosize: true,
          symbol: selectedInstrument.tradingViewSymbol || `BINANCE:${selectedInstrument.symbol}`,
          interval: tvIntervalMap[selectedTimeframe],
          timezone: 'Etc/UTC',
          theme: 'dark',
          style: '1',
          locale: 'en',
          toolbar_bg: '#0c121e',
          enable_publishing: false,
          hide_top_toolbar: false,
          hide_legend: false,
          save_image: false,
          container_id: container.id,
          studies: [
            'MASimple@tv-basicstudies',
            'ATR@tv-basicstudies'
          ]
        });
      }
    };

    container.appendChild(script);

    // Fallback iframe if script is blocked or delayed
    const timer = setTimeout(() => {
      if (container && container.childNodes.length <= 1) {
        const symbolEncoded = encodeURIComponent(selectedInstrument.tradingViewSymbol || `BINANCE:${selectedInstrument.symbol}`);
        const iframe = document.createElement('iframe');
        iframe.src = `https://s.tradingview.com/widgetembed/?frameElementId=tradingview_widget&symbol=${symbolEncoded}&interval=${tvIntervalMap[selectedTimeframe]}&hidesidetoolbar=0&symboledit=1&saveimage=0&toolbarbg=0c121e&studies=%5B%5D&theme=dark&style=1&timezone=Etc%2FUTC`;
        iframe.style.width = '100%';
        iframe.style.height = '100%';
        iframe.style.border = 'none';
        container.innerHTML = '';
        container.appendChild(iframe);
      }
    }, 2000);

    return () => clearTimeout(timer);
  }, [selectedInstrument.symbol, selectedInstrument.tradingViewSymbol, selectedTimeframe]);

  const handleExecuteBot = () => {
    triggerBotTrade(
      selectedInstrument.symbol,
      selectedTimeframe,
      currentTfVerdict.verdict,
      currentTfVerdict.stopLoss,
      currentTfVerdict.takeProfit1
    );
  };

  const isBuy = currentTfVerdict.verdict === 'BUY';
  const isSell = currentTfVerdict.verdict === 'SELL';

  return (
    <div className="bg-[#0e1524] rounded-2xl border border-[#1d2a42] overflow-hidden shadow-2xl flex flex-col">
      {/* Chart Header Bar */}
      <div className="px-4 py-3 bg-[#11192b] border-b border-[#1c2940] flex flex-wrap items-center justify-between gap-3">
        {/* Active Instrument Details */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="font-extrabold text-base text-white font-mono tracking-tight">
              {selectedInstrument.displaySymbol}
            </span>
            <span className="text-xs text-gray-400 font-medium hidden sm:inline">
              ({selectedInstrument.name})
            </span>
          </div>

          <div className="flex items-center gap-2 font-mono text-sm">
            <span className="font-bold text-white">
              ${selectedInstrument.price >= 1000 
                ? selectedInstrument.price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
                : selectedInstrument.price.toFixed(selectedInstrument.price < 1 ? 4 : 2)}
            </span>
            <span className={`text-xs font-semibold px-2 py-0.5 rounded ${
              selectedInstrument.change24h >= 0 
                ? 'bg-[#00E676]/20 text-[#00E676]' 
                : 'bg-[#FF3366]/20 text-[#FF3366]'
            }`}>
              {selectedInstrument.change24h >= 0 ? '+' : ''}{selectedInstrument.change24h.toFixed(2)}%
            </span>
          </div>
        </div>

        {/* Timeframe Switcher Buttons */}
        <div className="flex items-center gap-1.5 bg-[#090e18] p-1 rounded-lg border border-[#1b263b]">
          <span className="text-[11px] text-gray-400 px-1.5 flex items-center gap-1">
            <Clock className="w-3 h-3" /> TF:
          </span>
          {(['15m', '1h', '4h', '1d'] as Timeframe[]).map(tf => (
            <button
              key={tf}
              onClick={() => setSelectedTimeframe(tf)}
              className={`px-2.5 py-1 text-xs font-mono font-semibold rounded-md transition-all ${
                selectedTimeframe === tf
                  ? 'bg-[#2962FF] text-white shadow'
                  : 'text-gray-400 hover:text-white hover:bg-[#141d30]'
              }`}
            >
              {tf.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      {/* Requirement 5: "Mark Verdict on the chart as well." */}
      {showVerdictOverlay && (
        <div className="px-4 py-2.5 bg-gradient-to-r from-[#121c32] via-[#0f172a] to-[#121c32] border-b border-[#21304d] flex flex-wrap items-center justify-between gap-3 text-xs">
          
          {/* Main Verdict Badge */}
          <div className="flex items-center gap-2.5">
            <div className={`flex items-center gap-1.5 px-3 py-1 rounded-lg font-bold font-mono tracking-wide ${
              isBuy 
                ? 'bg-[#00E676]/20 border border-[#00E676]/60 text-[#00E676]' 
                : isSell 
                ? 'bg-[#FF3366]/20 border border-[#FF3366]/60 text-[#FF3366]' 
                : 'bg-yellow-500/20 border border-yellow-500/50 text-yellow-400'
            }`}>
              {isBuy ? <TrendingUp className="w-4 h-4" /> : isSell ? <TrendingDown className="w-4 h-4" /> : <Minus className="w-4 h-4" />}
              <span>{selectedTimeframe.toUpperCase()} VERDICT: {currentTfVerdict.verdict}</span>
              <span className="text-[11px] font-normal opacity-90">({currentTfVerdict.confidence}% conviction)</span>
            </div>

            <div className="hidden lg:flex items-center gap-1 text-gray-400 font-mono">
              <span>Risk/Reward:</span>
              <span className="font-bold text-[#00E5FF]">1:{currentTfVerdict.riskRewardRatio}</span>
            </div>
          </div>

          {/* Marked Price Targets: Entry, Take Profit, Stop Loss */}
          <div className="flex items-center gap-3 font-mono">
            <div className="flex items-center gap-1 bg-[#152037] px-2.5 py-1 rounded border border-[#233352]">
              <span className="text-gray-400 text-[11px]">Entry:</span>
              <span className="text-white font-semibold">${currentTfVerdict.entryPrice.toFixed(2)}</span>
            </div>

            <div className="flex items-center gap-1 bg-[#00E676]/10 px-2.5 py-1 rounded border border-[#00E676]/30">
              <span className="text-[#00E676] text-[11px] font-bold">TP1:</span>
              <span className="text-white font-semibold">${currentTfVerdict.takeProfit1.toFixed(2)}</span>
            </div>

            <div className="flex items-center gap-1 bg-[#FF3366]/10 px-2.5 py-1 rounded border border-[#FF3366]/30">
              <span className="text-[#FF3366] text-[11px] font-bold">SL (ATR):</span>
              <span className="text-white font-semibold">${currentTfVerdict.stopLoss.toFixed(2)}</span>
            </div>

            {/* Quick action: Bot trade button */}
            <button
              onClick={handleExecuteBot}
              title="Automatically enter this trade in the Inbuilt Trading Bot"
              className="flex items-center gap-1.5 bg-[#2962FF] hover:bg-[#1e4bd8] text-white px-3 py-1 rounded-md font-semibold transition-all shadow-md shadow-[#2962FF]/20"
            >
              <Zap className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Bot Auto-Trade</span>
            </button>

            <button
              onClick={() => setActiveTab('verdict')}
              className="text-[#00E5FF] hover:underline text-[11px] font-sans font-medium"
            >
              Deep Analysis →
            </button>
          </div>
        </div>
      )}

      {/* TradingView Widget Container */}
      <div className={`relative w-full ${heightClass} bg-[#0b101c]`}>
        <div 
          id={`tradingview_chart_container_${selectedInstrument.symbol}`} 
          ref={containerRef} 
          className="w-full h-full"
        />
      </div>
    </div>
  );
};
