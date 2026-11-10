import React, { useState, useRef, useEffect } from 'react';
import { useApp, AppTab } from '../context/AppContext';
import { 
  Search, 
  Activity, 
  BarChart2, 
  Calendar, 
  UserPlus, 
  LogIn, 
  ShieldCheck, 
  Sparkles, 
  LogOut, 
  Coins, 
  Crown,
  ChevronDown
} from 'lucide-react';

export const Navbar: React.FC = () => {
  const { 
    activeTab, 
    setActiveTab, 
    instruments, 
    selectedInstrument, 
    setSelectedInstrument, 
    user, 
    logoutUser, 
    toggleVipStatus,
    viewedVerdictSymbols, 
    maxFreeVerdicts,
    fearAndGreed
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  const freeRemaining = Math.max(0, maxFreeVerdicts - viewedVerdictSymbols.length);
  const isVip = user?.memberTier === 'vip';

  // Filter instruments based on search
  const filteredInstruments = instruments.filter(
    inst =>
      inst.symbol.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inst.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inst.displaySymbol.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Close search dropdown on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setIsSearchOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelectInstrument = (inst: any) => {
    setSelectedInstrument(inst);
    setIsSearchOpen(false);
    setSearchQuery('');
  };

  const tabs: { key: AppTab; label: string; icon: React.ReactNode }[] = [
    { key: 'search', label: 'Search', icon: <Search className="w-4 h-4" /> },
    { key: 'verdict', label: 'Verdict', icon: <Activity className="w-4 h-4" /> },
    { key: 'performance', label: 'Performance', icon: <BarChart2 className="w-4 h-4" /> },
    { key: 'calendar', label: 'Economic Calendar', icon: <Calendar className="w-4 h-4" /> },
  ];

  return (
    <header className="bg-[#0c121e] border-b border-[#1c273c] sticky top-0 z-40 backdrop-blur-md bg-opacity-95">
      <div className="max-w-[1720px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        
        {/* Brand / Logo */}
        <div 
          onClick={() => setActiveTab('search')}
          className="flex items-center gap-3 cursor-pointer shrink-0 select-none group"
        >
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#2962FF] to-[#00E5FF] p-0.5 shadow-[0_0_15px_rgba(41,98,255,0.4)] group-hover:shadow-[0_0_22px_rgba(0,229,255,0.6)] transition-all">
            <div className="w-full h-full bg-[#0b101c] rounded-[10px] flex items-center justify-center">
              <Coins className="w-5 h-5 text-[#FFB800] animate-pulse-subtle" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-extrabold text-base tracking-tight text-white group-hover:text-[#00E5FF] transition-colors">
                GnC SIGNAL
              </span>
              <span className="text-[10px] uppercase font-bold tracking-widest bg-[#FFB800]/20 text-[#FFB800] border border-[#FFB800]/40 px-1.5 py-0.2 rounded">
                PRO TERMINAL
              </span>
            </div>
            <p className="text-[11px] text-gray-400 font-mono hidden sm:block">
              Crypto & Precious Metals Predictive Engine
            </p>
          </div>
        </div>

        {/* Global Instrument Search Bar */}
        <div className="relative flex-1 max-w-md hidden md:block" ref={searchRef}>
          <div className="relative">
            <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => {
                setSearchQuery(e.target.value);
                setIsSearchOpen(true);
              }}
              onFocus={() => setIsSearchOpen(true)}
              placeholder="Search instruments (BTC, Gold, ETH, Silver, SOL)..."
              className="w-full bg-[#131b2c] border border-[#23314c] focus:border-[#2962FF] rounded-lg pl-10 pr-4 py-2 text-sm text-gray-200 placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-[#2962FF] transition-all"
            />
          </div>

          {/* Search Results Dropdown */}
          {isSearchOpen && (
            <div className="absolute left-0 right-0 top-full mt-1.5 bg-[#101726] border border-[#233352] rounded-xl shadow-2xl overflow-hidden z-50 max-h-80 overflow-y-auto">
              <div className="p-2 border-b border-[#1c2942] flex justify-between items-center text-[11px] text-gray-400 font-medium">
                <span>Search results ({filteredInstruments.length})</span>
                <span>Select to open chart & verdict</span>
              </div>
              {filteredInstruments.length === 0 ? (
                <div className="p-4 text-center text-gray-400 text-sm">
                  No crypto or metals found for "{searchQuery}"
                </div>
              ) : (
                filteredInstruments.map(inst => (
                  <button
                    key={inst.symbol}
                    onClick={() => handleSelectInstrument(inst)}
                    className="w-full px-3.5 py-2.5 flex items-center justify-between hover:bg-[#18233a] border-b border-[#162033] last:border-none transition-colors text-left"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className={`w-2 h-2 rounded-full ${inst.category === 'metal' ? 'bg-[#FFB800]' : 'bg-[#2962FF]'}`} />
                      <div>
                        <div className="font-semibold text-sm text-white font-mono flex items-center gap-1.5">
                          {inst.symbol}
                          {inst.category === 'metal' && (
                            <span className="text-[10px] bg-[#FFB800]/20 text-[#FFB800] px-1 rounded">
                              BULLION
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-gray-400">{inst.name}</div>
                      </div>
                    </div>
                    <div className="text-right font-mono">
                      <div className="text-sm font-semibold text-gray-200">
                        ${inst.price >= 1000 ? inst.price.toLocaleString() : inst.price.toFixed(3)}
                      </div>
                      <div className={`text-xs ${inst.change24h >= 0 ? 'text-[#00E676]' : 'text-[#FF3366]'}`}>
                        {inst.change24h >= 0 ? '+' : ''}{inst.change24h.toFixed(2)}%
                      </div>
                    </div>
                  </button>
                ))
              )}
            </div>
          )}
        </div>

        {/* Navigation Tabs */}
        <nav className="flex items-center gap-1 bg-[#101726] p-1 rounded-xl border border-[#1e2a40]">
          {tabs.map(tab => {
            const isActive = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  isActive
                    ? 'bg-[#2962FF] text-white shadow-md shadow-[#2962FF]/30'
                    : 'text-gray-400 hover:text-gray-200 hover:bg-[#162035]'
                }`}
              >
                {tab.icon}
                <span className="hidden lg:inline">{tab.label}</span>
                {tab.key === 'verdict' && !isVip && (
                  <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold font-mono ${
                    freeRemaining > 0 ? 'bg-[#00E676]/20 text-[#00E676]' : 'bg-[#FF3366]/20 text-[#FF3366]'
                  }`}>
                    {freeRemaining}/2 Free
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Right Section: Sentiment Gauge & Auth Actions */}
        <div className="flex items-center gap-2.5">
          {/* Fear and Greed Mini Pill */}
          <div className="hidden xl:flex items-center gap-2 bg-[#101726] px-3 py-1.5 rounded-xl border border-[#1f2b42] text-xs">
            <span className="text-gray-400">Market Mood:</span>
            <span className="font-bold text-[#FFB800]">{fearAndGreed.value}</span>
            <span className="text-gray-300 font-medium">({fearAndGreed.classification})</span>
          </div>

          {/* User Authentication Status or Signup/Login Buttons */}
          {user ? (
            <div className="flex items-center gap-2">
              <button
                onClick={toggleVipStatus}
                title="Click to toggle Free / VIP testing status"
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  isVip
                    ? 'bg-gradient-to-r from-[#FFB800] to-[#FF9100] text-black shadow-md shadow-[#FFB800]/20'
                    : 'bg-[#151d2f] text-gray-300 hover:text-white border border-[#23314a]'
                }`}
              >
                <Crown className={`w-3.5 h-3.5 ${isVip ? 'text-black' : 'text-[#FFB800]'}`} />
                <span>{isVip ? 'VIP PASS' : 'UPGRADE VIP'}</span>
              </button>

              <div className="flex items-center gap-2 bg-[#121929] px-2.5 py-1.5 rounded-lg border border-[#212f49]">
                <div className="w-6 h-6 rounded-full bg-[#2962FF] flex items-center justify-center text-[11px] font-bold text-white">
                  {user.name.charAt(0)}
                </div>
                <span className="text-xs font-medium text-gray-200 hidden sm:inline max-w-[100px] truncate">
                  {user.name}
                </span>
                <button
                  onClick={logoutUser}
                  title="Logout"
                  className="text-gray-400 hover:text-red-400 p-1"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setActiveTab('signup')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  activeTab === 'signup'
                    ? 'bg-[#00E5FF] text-black font-bold'
                    : 'bg-[#151e31] hover:bg-[#1d2942] text-[#00E5FF] border border-[#00E5FF]/30'
                }`}
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>Signup</span>
              </button>

              <button
                onClick={() => setActiveTab('login')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  activeTab === 'login'
                    ? 'bg-[#2962FF] text-white'
                    : 'bg-[#101726] hover:bg-[#162035] text-gray-300 border border-[#1f2b42]'
                }`}
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Login</span>
              </button>
            </div>
          )}
        </div>

      </div>
    </header>
  );
};
