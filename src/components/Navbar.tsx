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
  ChevronDown,
  Menu,
  X,
  ArrowRight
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
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const mobileSearchRef = useRef<HTMLDivElement>(null);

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
      if (
        searchRef.current && !searchRef.current.contains(event.target as Node) &&
        mobileSearchRef.current && !mobileSearchRef.current.contains(event.target as Node)
      ) {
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
    setActiveTab('search');
    setIsMobileMenuOpen(false);
  };

  const handleSearchSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (filteredInstruments.length > 0) {
      handleSelectInstrument(filteredInstruments[0]);
    } else if (searchQuery) {
      setIsSearchOpen(true);
    }
  };

  const tabs: { key: AppTab; label: string; icon: React.ReactNode; shortLabel: string }[] = [
    { key: 'search', label: 'Search', shortLabel: 'Search', icon: <Search className="w-4 h-4" /> },
    { key: 'verdict', label: 'Verdict', shortLabel: 'Verdict', icon: <Activity className="w-4 h-4" /> },
    { key: 'performance', label: 'Performance', shortLabel: 'Performance', icon: <BarChart2 className="w-4 h-4" /> },
    { key: 'calendar', label: 'Calendar', shortLabel: 'Calendar', icon: <Calendar className="w-4 h-4" /> },
  ];

  return (
    <header className="bg-[#0c121e] border-b border-[#1c273c] sticky top-0 z-40 backdrop-blur-md bg-opacity-95">
      <div className="max-w-[1720px] mx-auto px-3 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-4">
        
        {/* Brand / Logo */}
        <div 
          onClick={() => { setActiveTab('search'); setIsMobileMenuOpen(false); }}
          className="flex items-center gap-2 sm:gap-3 cursor-pointer shrink-0 select-none group"
        >
          <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-tr from-[#2962FF] to-[#00E5FF] p-0.5 shadow-[0_0_15px_rgba(41,98,255,0.4)] group-hover:shadow-[0_0_22px_rgba(0,229,255,0.6)] transition-all">
            <div className="w-full h-full bg-[#0b101c] rounded-[10px] flex items-center justify-center">
              <Coins className="w-4 h-4 sm:w-5 sm:h-5 text-[#FFB800] animate-pulse-subtle" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-extrabold text-sm sm:text-base tracking-tight text-white group-hover:text-[#00E5FF] transition-colors">
                GnC SIGNAL
              </span>
              <span className="hidden sm:inline text-[10px] uppercase font-bold tracking-widest bg-[#FFB800]/20 text-[#FFB800] border border-[#FFB800]/40 px-1.5 py-0.2 rounded">
                PRO TERMINAL
              </span>
            </div>
            <p className="text-[10px] sm:text-[11px] text-gray-400 font-mono hidden md:block">
              Crypto & Precious Metals Predictive Engine
            </p>
          </div>
        </div>

        {/* Global Instrument Search Bar - Desktop */}
        <div className="relative flex-1 max-w-md hidden md:block" ref={searchRef}>
          <form onSubmit={handleSearchSubmit} className="relative flex items-center">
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
              className="w-full bg-[#131b2c] border border-[#23314c] focus:border-[#2962FF] rounded-lg pl-10 pr-20 py-2 text-sm text-gray-200 placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-[#2962FF] transition-all font-mono"
            />
            <button
              type="submit"
              className="absolute right-1 px-2.5 py-1 bg-[#2962FF] hover:bg-[#1f4cdb] text-white rounded-md text-xs font-semibold transition-all flex items-center gap-1 shadow-sm"
            >
              <span>Search</span>
            </button>
          </form>

          {/* Search Results Dropdown */}
          {isSearchOpen && searchQuery && (
            <div className="absolute left-0 right-0 top-full mt-1.5 bg-[#101726] border border-[#233352] rounded-xl shadow-2xl overflow-hidden z-50 max-h-80 overflow-y-auto">
              <div className="p-2 border-b border-[#1c2942] flex justify-between items-center text-[11px] text-gray-400 font-medium">
                <span>Search results ({filteredInstruments.length})</span>
                <span>Press Enter or click to open</span>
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

        {/* Navigation Tabs - Desktop */}
        <nav className="hidden sm:flex items-center gap-1 bg-[#101726] p-1 rounded-xl border border-[#1e2a40]">
          {tabs.map(tab => {
            const isActive = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  isActive
                    ? 'bg-[#2962FF] text-white shadow-md shadow-[#2962FF]/30'
                    : 'text-gray-400 hover:text-gray-200 hover:bg-[#162035]'
                }`}
              >
                {tab.icon}
                <span className="hidden lg:inline">{tab.label}</span>
                <span className="lg:hidden">{tab.shortLabel}</span>
                {tab.key === 'verdict' && !isVip && (
                  <span className={`text-[10px] px-1 py-0.2 rounded-full font-bold font-mono hidden lg:inline ${
                    freeRemaining > 0 ? 'bg-[#00E676]/20 text-[#00E676]' : 'bg-[#FF3366]/20 text-[#FF3366]'
                  }`}>
                    {freeRemaining}/2
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Right Section: Auth Actions */}
        <div className="flex items-center gap-2">
          {/* User Authentication Status or Signup/Login Buttons */}
          {user ? (
            <div className="flex items-center gap-1.5">
              <button
                onClick={toggleVipStatus}
                title="Toggle Free / VIP"
                className={`hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  isVip
                    ? 'bg-gradient-to-r from-[#FFB800] to-[#FF9100] text-black shadow-md shadow-[#FFB800]/20'
                    : 'bg-[#151d2f] text-gray-300 hover:text-white border border-[#23314a]'
                }`}
              >
                <Crown className={`w-3.5 h-3.5 ${isVip ? 'text-black' : 'text-[#FFB800]'}`} />
                <span>{isVip ? 'VIP' : 'VIP'}</span>
              </button>

              <div className="flex items-center gap-1.5 bg-[#121929] px-2 py-1.5 rounded-lg border border-[#212f49]">
                <div className="w-6 h-6 rounded-full bg-[#2962FF] flex items-center justify-center text-[11px] font-bold text-white">
                  {user.name.charAt(0)}
                </div>
                <span className="text-xs font-medium text-gray-200 hidden sm:inline max-w-[80px] truncate">
                  {user.name}
                </span>
                <button
                  onClick={logoutUser}
                  title="Logout"
                  className="text-gray-400 hover:text-red-400 p-0.5"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ) : (
            <div className="hidden sm:flex items-center gap-1.5">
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

          {/* Mobile Hamburger */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="sm:hidden p-2 text-gray-300 hover:text-white"
            aria-label="Toggle Navigation"
          >
            {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Dropdown - Complete phone app menu view */}
      {isMobileMenuOpen && (
        <div className="sm:hidden bg-[#0c121e] border-t border-[#1c273c] px-3 pb-4 space-y-3">
          {/* Mobile Search with submit button */}
          <div className="relative pt-2" ref={mobileSearchRef}>
            <form onSubmit={handleSearchSubmit} className="relative flex items-center">
              <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={e => {
                  setSearchQuery(e.target.value);
                  setIsSearchOpen(true);
                }}
                onFocus={() => setIsSearchOpen(true)}
                placeholder="Search BTC, Gold, SOL..."
                className="w-full bg-[#131b2c] border border-[#23314c] focus:border-[#2962FF] rounded-lg pl-9 pr-18 py-2.5 text-xs text-gray-200 placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-[#2962FF] transition-all font-mono"
              />
              <button
                type="submit"
                className="absolute right-1 px-2.5 py-1.5 bg-[#2962FF] text-white rounded-md text-xs font-bold"
              >
                Search
              </button>
            </form>
            {isSearchOpen && searchQuery && (
              <div className="absolute left-0 right-0 top-full mt-1 bg-[#101726] border border-[#233352] rounded-xl shadow-2xl overflow-hidden z-50 max-h-60 overflow-y-auto">
                {filteredInstruments.slice(0, 6).map(inst => (
                  <button
                    key={inst.symbol}
                    onClick={() => handleSelectInstrument(inst)}
                    className="w-full px-3 py-2.5 flex items-center justify-between hover:bg-[#18233a] border-b border-[#162033] last:border-none text-left"
                  >
                    <div className="flex items-center gap-2">
                      <div className={`w-2 h-2 rounded-full ${inst.category === 'metal' ? 'bg-[#FFB800]' : 'bg-[#2962FF]'}`} />
                      <span className="font-semibold text-xs text-white font-mono">{inst.symbol}</span>
                      <span className="text-[10px] text-gray-400">{inst.name}</span>
                    </div>
                    <span className="text-xs font-mono text-gray-200">
                      ${inst.price >= 1000 ? inst.price.toLocaleString() : inst.price.toFixed(3)}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Mobile Nav Tabs Grid */}
          <div className="grid grid-cols-4 gap-1.5">
            {tabs.map(tab => {
              const isActive = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  onClick={() => { setActiveTab(tab.key); setIsMobileMenuOpen(false); }}
                  className={`flex flex-col items-center gap-1 py-2.5 rounded-xl text-[11px] font-semibold transition-all ${
                    isActive
                      ? 'bg-[#2962FF] text-white shadow-md'
                      : 'bg-[#101726] text-gray-400 hover:text-white border border-[#1e2a40]'
                  }`}
                >
                  {tab.icon}
                  <span>{tab.shortLabel}</span>
                </button>
              );
            })}
          </div>

          {/* Mobile Auth Buttons */}
          {user ? (
            <div className="flex items-center justify-between bg-[#121c32] p-2.5 rounded-xl border border-[#213251] text-xs">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-full bg-[#2962FF] flex items-center justify-center font-bold text-white">
                  {user.name.charAt(0)}
                </div>
                <div>
                  <div className="font-bold text-white">{user.name}</div>
                  <div className="text-[10px] text-[#FFB800]">{isVip ? 'VIP UNLIMITED' : 'FREE TIER'}</div>
                </div>
              </div>
              <button
                onClick={logoutUser}
                className="text-xs text-red-400 hover:text-red-300 font-semibold px-2 py-1"
              >
                Sign out
              </button>
            </div>
          ) : (
            <div className="flex gap-2 pt-1">
              <button
                onClick={() => { setActiveTab('signup'); setIsMobileMenuOpen(false); }}
                className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-semibold bg-[#151e31] text-[#00E5FF] border border-[#00E5FF]/30"
              >
                <UserPlus className="w-3.5 h-3.5" /> Signup
              </button>
              <button
                onClick={() => { setActiveTab('login'); setIsMobileMenuOpen(false); }}
                className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-semibold bg-[#101726] text-gray-300 border border-[#1f2b42]"
              >
                <LogIn className="w-3.5 h-3.5" /> Login
              </button>
            </div>
          )}
        </div>
      )}
    </header>
  );
};
