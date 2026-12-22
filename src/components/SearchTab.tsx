import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { AssetCategory } from '../types';
import { TradingViewChart } from './TradingViewChart';
import { formatPrice, formatCompactUsd } from '../utils/format';
import { TrendingUp, TrendingDown, Coins, ArrowRight, Sparkles, BarChart2 } from 'lucide-react';

export const SearchTab: React.FC = () => {
  const { instruments, selectedInstrument, setSelectedInstrument, setActiveTab } = useApp();
  const [selectedCategory, setSelectedCategory] = useState<'ALL' | AssetCategory>('ALL');

  const filteredInstruments = instruments.filter(
    (inst) => selectedCategory === 'ALL' || inst.category === selectedCategory
  );

  return (
    <div className="space-y-4 sm:space-y-6 max-w-[1720px] mx-auto pb-12">
      <div className="w-full">
        <TradingViewChart heightClass="h-[360px] sm:h-[460px] lg:h-[520px]" showVerdictOverlay />
      </div>

      <section
        className="bg-[#0e1627] rounded-2xl border border-[#1d2d47] p-4 sm:p-5 shadow-xl space-y-4"
        aria-labelledby="asset-explorer-heading"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2
            id="asset-explorer-heading"
            className="text-base sm:text-lg font-extrabold text-white flex items-center gap-2"
          >
            <BarChart2 className="w-5 h-5 text-[#9DB8FF]" aria-hidden="true" />
            <span>Asset explorer and market scanner</span>
          </h2>

          <div
            className="flex items-center gap-1.5 bg-[#090e18] p-1 rounded-xl border border-[#1b273d] overflow-x-auto no-scrollbar"
            role="group"
            aria-label="Filter assets by category"
          >
            <button
              type="button"
              onClick={() => setSelectedCategory('ALL')}
              aria-pressed={selectedCategory === 'ALL'}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                selectedCategory === 'ALL' ? 'bg-[#2962FF] text-white shadow' : 'text-gray-300 hover:text-white'
              }`}
            >
              All assets ({instruments.length})
            </button>
            <button
              type="button"
              onClick={() => setSelectedCategory('metal')}
              aria-pressed={selectedCategory === 'metal'}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 ${
                selectedCategory === 'metal'
                  ? 'bg-[#FFB800] text-black font-bold shadow'
                  : 'text-gray-300 hover:text-white'
              }`}
            >
              <Coins className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Metals ({instruments.filter((i) => i.category === 'metal').length})</span>
            </button>
            <button
              type="button"
              onClick={() => setSelectedCategory('crypto')}
              aria-pressed={selectedCategory === 'crypto'}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 ${
                selectedCategory === 'crypto'
                  ? 'bg-[#00E5FF] text-black font-bold shadow'
                  : 'text-gray-300 hover:text-white'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Crypto ({instruments.filter((i) => i.category === 'crypto').length})</span>
            </button>
          </div>
        </div>

        <ul className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 pt-1">
          {filteredInstruments.map((inst) => {
            const isSelected = selectedInstrument.symbol === inst.symbol;
            const isPositive = inst.change24h >= 0;

            return (
              <li
                key={inst.symbol}
                className={`bg-[#0b101c] rounded-xl border transition-all relative overflow-hidden ${
                  isSelected
                    ? 'border-[#2962FF] bg-[#121c32] shadow-[0_0_15px_rgba(41,98,255,0.25)]'
                    : 'border-[#18243a] hover:border-[#263a5d]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setSelectedInstrument(inst)}
                  aria-pressed={isSelected}
                  aria-label={`Show ${inst.name} on the chart. Price $${formatPrice(inst.price)}, 24 hour change ${inst.change24h.toFixed(2)} percent.`}
                  className="w-full text-left p-3.5 sm:p-4 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00E5FF] rounded-t-xl"
                >
                  <div className="flex items-center justify-between mb-2 gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className={`w-2.5 h-2.5 rounded-full ${
                          inst.category === 'metal' ? 'bg-[#FFB800]' : 'bg-[#00E5FF]'
                        }`}
                        aria-hidden="true"
                      />
                      <span className="font-mono font-bold text-sm text-white group-hover:text-[#00E5FF] transition-colors">
                        {inst.symbol}
                      </span>
                    </div>
                    <span
                      className={`text-[10px] font-mono px-1.5 py-0.5 rounded font-bold ${
                        inst.category === 'metal'
                          ? 'bg-[#FFB800]/20 text-[#FFB800]'
                          : 'bg-[#2962FF]/20 text-[#9DB8FF]'
                      }`}
                    >
                      {inst.priceSource === 'derived'
                        ? 'DERIVED'
                        : inst.category === 'metal'
                        ? 'METAL'
                        : 'CRYPTO'}
                    </span>
                  </div>

                  <div className="text-xs text-gray-300 mb-2.5 truncate">{inst.name}</div>

                  <div className="flex items-end justify-between font-mono mb-3">
                    <div>
                      <span className="text-[11px] text-gray-400 block uppercase">Price</span>
                      <span className="text-base font-extrabold text-white">
                        ${formatPrice(inst.price)}
                      </span>
                    </div>
                    <span
                      className={`flex items-center font-bold text-xs ${
                        isPositive ? 'text-[#4ADE80]' : 'text-[#FF8099]'
                      }`}
                    >
                      {isPositive ? (
                        <TrendingUp className="w-3.5 h-3.5 mr-0.5" aria-hidden="true" />
                      ) : (
                        <TrendingDown className="w-3.5 h-3.5 mr-0.5" aria-hidden="true" />
                      )}
                      {isPositive ? '+' : ''}
                      {inst.change24h.toFixed(2)}%
                    </span>
                  </div>
                </button>

                <div className="flex items-center justify-between px-3.5 sm:px-4 pb-3 pt-2.5 border-t border-[#162136] text-[11px]">
                  <span className="text-gray-300 font-mono text-[11px]">
                    24h vol: {formatCompactUsd(inst.volume24h)}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedInstrument(inst);
                      setActiveTab('verdict');
                    }}
                    aria-label={`View verdict for ${inst.symbol}`}
                    className="text-[#00E5FF] hover:underline flex items-center gap-1 font-semibold py-1 px-1.5 -mr-1 rounded hover:bg-[#00E5FF]/10 transition-colors"
                  >
                    <span>View verdict</span>
                    <ArrowRight className="w-3 h-3" aria-hidden="true" />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
};
