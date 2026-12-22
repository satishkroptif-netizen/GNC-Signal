import React from 'react';
import { useApp } from '../context/AppContext';
import { TrendingUp, TrendingDown } from 'lucide-react';
import { formatPrice } from '../utils/format';

export const LiveRibbon: React.FC = () => {
  const { instruments, selectedInstrument, setSelectedInstrument, feedStatus } = useApp();

  const handleSelect = (symbol: string) => {
    const inst = instruments.find((i) => i.symbol === symbol);
    if (inst) setSelectedInstrument(inst);
  };

  return (
    <section
      className="bg-[#0b101b] border-b border-[#1f293d] h-10 overflow-hidden flex items-center relative text-xs z-20 shadow-sm"
      aria-label="Market price ticker"
    >
      <div className="flex items-center px-3 bg-[#131b2e] h-full border-r border-[#22314d] text-[#FFB800] font-semibold text-[11px] uppercase tracking-wider shrink-0 gap-1.5 z-10 shadow-md">
        <span className="relative flex h-2 w-2" aria-hidden="true">
          <span
            className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
              feedStatus === 'live' ? 'bg-[#00E676]' : feedStatus === 'offline' ? 'bg-[#FF3366]' : 'bg-[#FFB800]'
            }`}
          />
          <span
            className={`relative inline-flex rounded-full h-2 w-2 ${
              feedStatus === 'live' ? 'bg-[#00E676]' : feedStatus === 'offline' ? 'bg-[#FF3366]' : 'bg-[#FFB800]'
            }`}
          />
        </span>
        <span>
          {feedStatus === 'live' ? 'Live feed' : feedStatus === 'offline' ? 'Feed offline' : 'Connecting'}
        </span>
      </div>

      {feedStatus === 'offline' && (
        <span className="shrink-0 px-2 py-1 mx-2 rounded bg-[#FF3366]/15 border border-[#FF3366]/40 text-[#FF8099] text-[11px] font-mono">
          Showing offline prices
        </span>
      )}

      <div className="flex overflow-x-auto no-scrollbar whitespace-nowrap animate-marquee motion-reduce:animate-none hover:[animation-play-state:paused] focus-within:[animation-play-state:paused] py-1">
        {[0, 1].map((copyIndex) => (
          <div key={copyIndex} className="flex" aria-hidden={copyIndex === 1 ? true : undefined}>
            {instruments.map((inst) => {
              const isSelected = selectedInstrument.symbol === inst.symbol;
              const isPositive = inst.change24h >= 0;

              return (
                <button
                  type="button"
                  key={`${inst.symbol}-${copyIndex}`}
                  tabIndex={copyIndex === 1 ? -1 : undefined}
                  onClick={() => handleSelect(inst.symbol)}
                  aria-pressed={copyIndex === 0 ? isSelected : undefined}
                  className={`inline-flex items-center gap-2 px-3.5 py-1 mx-1 rounded-md transition-all duration-150 ${
                    isSelected
                      ? 'bg-[#2962FF]/20 border border-[#2962FF] text-white shadow-[0_0_12px_rgba(41,98,255,0.3)]'
                      : 'bg-[#101726]/60 hover:bg-[#18233c] text-gray-200 border border-transparent'
                  }`}
                >
                  <span className="flex items-center gap-1 font-mono">
                    {inst.priceSource === 'derived' && (
                      <span className="text-[10px] bg-[#FFB800]/20 text-[#FFB800] px-1 rounded font-bold">
                        DERIVED
                      </span>
                    )}
                    <span className="font-semibold text-gray-100">{inst.symbol.replace('USDT', '')}</span>
                    <span className="text-gray-400 text-[11px]">/{inst.quoteAsset}</span>
                  </span>

                  <span className="font-mono font-medium text-white">
                    ${formatPrice(inst.price)}
                  </span>

                  <span
                    className={`inline-flex items-center text-[11px] font-mono font-medium ${
                      isPositive ? 'text-[#4ADE80]' : 'text-[#FF8099]'
                    }`}
                  >
                    {isPositive ? (
                      <TrendingUp className="w-3 h-3 mr-0.5" aria-hidden="true" />
                    ) : (
                      <TrendingDown className="w-3 h-3 mr-0.5" aria-hidden="true" />
                    )}
                    {isPositive ? '+' : ''}
                    {inst.change24h.toFixed(2)}%
                  </span>
                </button>
              );
            })}
          </div>
        ))}
      </div>
    </section>
  );
};
