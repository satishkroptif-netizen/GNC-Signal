import React from 'react';
import { useApp } from '../context/AppContext';
import { TrendingUp, TrendingDown, ShieldAlert } from 'lucide-react';

export const LiveRibbon: React.FC = () => {
  const { instruments, selectedInstrument, setSelectedInstrument } = useApp();

  return (
    <div className="bg-[#0b101b] border-b border-[#1f293d] h-10 overflow-hidden flex items-center relative text-xs z-20 select-none shadow-sm">
      <div className="flex items-center px-3 bg-[#131b2e] h-full border-r border-[#22314d] text-[#FFB800] font-semibold text-[11px] uppercase tracking-wider shrink-0 gap-1.5 z-10 shadow-md">
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#00E676] opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2 w-2 bg-[#00E676]"></span>
        </span>
        <span>Live Feed</span>
      </div>

      <div className="flex overflow-x-auto no-scrollbar scroll-smooth whitespace-nowrap animate-marquee hover:[animation-play-state:paused] py-1">
        {/* Double the list for infinite marquee scrolling effect */}
        {[...instruments, ...instruments].map((inst, idx) => {
          const isSelected = selectedInstrument.symbol === inst.symbol;
          const isPositive = inst.change24h >= 0;

          return (
            <button
              key={`${inst.symbol}-${idx}`}
              onClick={() => setSelectedInstrument(inst)}
              className={`inline-flex items-center gap-2 px-3.5 py-1 mx-1 rounded-md transition-all duration-150 ${
                isSelected
                  ? 'bg-[#2962FF]/20 border border-[#2962FF] text-white shadow-[0_0_12px_rgba(41,98,255,0.3)]'
                  : 'bg-[#101726]/60 hover:bg-[#18233c] text-gray-300 border border-transparent'
              }`}
            >
              <div className="flex items-center gap-1 font-mono">
                {inst.category === 'metal' && (
                  <span className="text-[10px] bg-[#FFB800]/20 text-[#FFB800] px-1 rounded font-bold">
                    GOLD/METAL
                  </span>
                )}
                <span className="font-semibold text-gray-200">{inst.symbol.replace('USDT', '')}</span>
                <span className="text-gray-500 text-[10px]">/USDT</span>
              </div>

              <span className="font-mono font-medium text-white">
                ${inst.price >= 1000
                  ? inst.price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
                  : inst.price >= 1
                  ? inst.price.toFixed(3)
                  : inst.price.toFixed(4)}
              </span>

              <span
                className={`inline-flex items-center text-[11px] font-mono font-medium ${
                  isPositive ? 'text-[#00E676]' : 'text-[#FF3366]'
                }`}
              >
                {isPositive ? <TrendingUp className="w-3 h-3 mr-0.5" /> : <TrendingDown className="w-3 h-3 mr-0.5" />}
                {isPositive ? '+' : ''}
                {inst.change24h.toFixed(2)}%
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
