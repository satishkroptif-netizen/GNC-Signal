import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Instrument, AssetCategory } from '../types';
import { TradingViewChart } from './TradingViewChart';
import { 
  Search, 
  TrendingUp, 
  TrendingDown, 
  Coins, 
  Sparkles, 
  ArrowRight,
  Filter,
  BarChart2,
  Activity
} from 'lucide-react';

export const SearchTab: React.FC = () => {
  const { instruments, selectedInstrument, setSelectedInstrument, setActiveTab } = useApp();
  const [filterText, setFilterText] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'ALL' | AssetCategory>('ALL');

  const filteredInstruments = instruments.filter(inst => {
    const matchesSearch =
      inst.symbol.toLowerCase().includes(filterText.toLowerCase()) ||
      inst.name.toLowerCase().includes(filterText.toLowerCase()) ||
      inst.displaySymbol.toLowerCase().includes(filterText.toLowerCase());

    const matchesCategory = selectedCategory === 'ALL' || inst.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-6 max-w-[1720px] mx-auto pb-12">
      
      {/* Requirement 3: TradingView Chart ALWAYS ON */}
      <div className="w-full">
        <TradingViewChart heightClass="h-[520px]" showVerdictOverlay={true} />
      </div>

      {/* Requirement 2: Search & Filter Hub */}
      <div className="bg-[#0e1627] rounded-2xl border border-[#1d2d47] p-5 shadow-xl space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-extrabold text-white flex items-center gap-2">
              <Search className="w-5 h-5 text-[#2962FF]" />
              <span>Asset Explorer & Market Scanner</span>
            </h2>
            <p className="text-xs text-gray-400 mt-0.5">
              Instant search across Binance-listed cryptocurrencies and physical bullion/metal trackers.
            </p>
          </div>

          {/* Category Tabs: All, Metals, Crypto */}
          <div className="flex items-center gap-1.5 bg-[#090e18] p-1 rounded-xl border border-[#1b273d]">
            <button
              onClick={() => setSelectedCategory('ALL')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                selectedCategory === 'ALL'
                  ? 'bg-[#2962FF] text-white shadow'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              All Assets ({instruments.length})
            </button>
            <button
              onClick={() => setSelectedCategory('metal')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
                selectedCategory === 'metal'
                  ? 'bg-[#FFB800] text-black font-bold shadow'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <Coins className="w-3.5 h-3.5" />
              <span>Precious Metals ({instruments.filter(i => i.category === 'metal').length})</span>
            </button>
            <button
              onClick={() => setSelectedCategory('crypto')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                selectedCategory === 'crypto'
                  ? 'bg-[#00E5FF] text-black font-bold shadow'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              Crypto Majors ({instruments.filter(i => i.category === 'crypto').length})
            </button>
          </div>
        </div>

        {/* Filter Input */}
        <div className="relative">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={filterText}
            onChange={e => setFilterText(e.target.value)}
            placeholder="Type symbol or name (e.g. PAXG, Bitcoin, Silver, Solana, XAU, ETH)..."
            className="w-full bg-[#121c32] border border-[#213251] focus:border-[#2962FF] rounded-xl pl-10 pr-4 py-2.5 text-sm text-gray-200 placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-[#2962FF] transition-all font-mono"
          />
        </div>

        {/* Instrument Catalog Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3.5 pt-2">
          {filteredInstruments.map(inst => {
            const isSelected = selectedInstrument.symbol === inst.symbol;
            const isPositive = inst.change24h >= 0;

            return (
              <div
                key={inst.symbol}
                onClick={() => setSelectedInstrument(inst)}
                className={`bg-[#0b101c] rounded-xl p-4 border transition-all cursor-pointer relative overflow-hidden group hover:scale-[1.01] ${
                  isSelected
                    ? 'border-[#2962FF] bg-[#121c32] shadow-[0_0_15px_rgba(41,98,255,0.25)]'
                    : 'border-[#18243a] hover:border-[#263a5d]'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className={`w-2.5 h-2.5 rounded-full ${inst.category === 'metal' ? 'bg-[#FFB800]' : 'bg-[#00E5FF]'}`} />
                    <span className="font-mono font-bold text-sm text-white group-hover:text-[#00E5FF] transition-colors">
                      {inst.symbol}
                    </span>
                  </div>
                  <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded font-bold ${
                    inst.category === 'metal' ? 'bg-[#FFB800]/20 text-[#FFB800]' : 'bg-[#2962FF]/20 text-[#2962FF]'
                  }`}>
                    {inst.category === 'metal' ? 'BULLION' : 'CRYPTO'}
                  </span>
                </div>

                <div className="text-xs text-gray-400 mb-3 truncate">
                  {inst.name}
                </div>

                <div className="flex items-end justify-between font-mono mb-3">
                  <div>
                    <span className="text-xs text-gray-500 block">Live Price</span>
                    <span className="text-base font-extrabold text-white">
                      ${inst.price >= 1000 ? inst.price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : inst.price.toFixed(3)}
                    </span>
                  </div>
                  <span className={`flex items-center font-bold text-xs ${isPositive ? 'text-[#00E676]' : 'text-[#FF3366]'}`}>
                    {isPositive ? <TrendingUp className="w-3.5 h-3.5 mr-0.5" /> : <TrendingDown className="w-3.5 h-3.5 mr-0.5" />}
                    {isPositive ? '+' : ''}{inst.change24h.toFixed(2)}%
                  </span>
                </div>

                <div className="flex items-center justify-between pt-2.5 border-t border-[#162136] text-[11px]">
                  <span className="text-gray-400">
                    24h Vol: ${(inst.volume24h / 1000000).toFixed(0)}M
                  </span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedInstrument(inst);
                      setActiveTab('verdict');
                    }}
                    className="text-[#00E5FF] hover:underline flex items-center gap-1 font-semibold"
                  >
                    <span>View Verdict</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
};
