import React, { useState, useRef, useEffect } from 'react';
import { useApp, AppTab } from '../context/AppContext';
import { Instrument } from '../types';
import { formatPrice } from '../utils/format';
import {
  Search,
  Activity,
  BarChart2,
  Calendar,
  UserPlus,
  LogIn,
  LogOut,
  Coins,
  Crown,
  Menu,
  X,
  Shield,
} from 'lucide-react';

export const Navbar: React.FC = () => {
  const {
    activeTab,
    setActiveTab,
    instruments,
    setSelectedInstrument,
    user,
    logoutUser,
    toggleVipStatus,
    viewedVerdictSymbols,
    maxFreeVerdicts,
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const mobileSearchRef = useRef<HTMLDivElement>(null);

  const freeRemaining = Math.max(0, maxFreeVerdicts - viewedVerdictSymbols.length);
  const isVip = user?.memberTier === 'vip';

  const filteredInstruments = instruments.filter(
    (inst) =>
      inst.symbol.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inst.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inst.displaySymbol.toLowerCase().includes(searchQuery.toLowerCase())
  );

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      const target = event.target as Node;
      const inDesktop = searchRef.current?.contains(target);
      const inMobile = mobileSearchRef.current?.contains(target);
      if (!inDesktop && !inMobile) setIsSearchOpen(false);
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelectInstrument = (inst: Instrument) => {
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

  const tabs: { key: AppTab; label: string; icon: React.ReactNode }[] = [
    { key: 'search', label: 'Search', icon: <Search className="w-4 h-4" aria-hidden="true" /> },
    { key: 'verdict', label: 'Verdict', icon: <Activity className="w-4 h-4" aria-hidden="true" /> },
    {
      key: 'performance',
      label: 'Performance',
      icon: <BarChart2 className="w-4 h-4" aria-hidden="true" />,
    },
    { key: 'calendar', label: 'Calendar', icon: <Calendar className="w-4 h-4" aria-hidden="true" /> },
  ];

  return (
    <header className="bg-[#0c121e] border-b border-[#1c273c] sticky top-0 z-40 backdrop-blur-md bg-opacity-95">
      <div className="max-w-[1720px] mx-auto px-3 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-4">
        {/* Brand */}
        <button
          type="button"
          onClick={() => {
            setActiveTab('search');
            setIsMobileMenuOpen(false);
          }}
          className="flex items-center gap-2 sm:gap-3 shrink-0 select-none group text-left"
          aria-label="GnC Signal home"
        >
          <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-tr from-[#2962FF] to-[#00E5FF] p-0.5 shadow-[0_0_15px_rgba(41,98,255,0.4)]">
            <div className="w-full h-full bg-[#0b101c] rounded-[10px] flex items-center justify-center">
              <Coins className="w-4 h-4 sm:w-5 sm:h-5 text-[#FFB800]" aria-hidden="true" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-extrabold text-sm sm:text-base tracking-tight text-white group-hover:text-[#00E5FF] transition-colors">
                GnC SIGNAL
              </span>
              <span className="hidden sm:inline-flex items-center gap-1 text-[10px] uppercase font-bold tracking-widest bg-[#00E676]/15 text-[#4ADE80] border border-[#00E676]/40 px-1.5 py-0.5 rounded">
                <span className="w-1.5 h-1.5 rounded-full bg-[#4ADE80]" aria-hidden="true" />
                LIVE
              </span>
            </div>
            <p className="text-[11px] text-gray-300 font-mono hidden md:block">
              Crypto &amp; precious metals analysis
            </p>
          </div>
        </button>

        {/* Desktop search */}
        <div className="relative flex-1 max-w-md hidden md:block" ref={searchRef}>
          <form onSubmit={handleSearchSubmit} className="relative flex items-center" role="search">
            <label htmlFor="global-search" className="sr-only">
              Search instruments
            </label>
            <Search
              className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="global-search"
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setIsSearchOpen(true);
              }}
              onFocus={() => setIsSearchOpen(true)}
              aria-expanded={isSearchOpen && Boolean(searchQuery)}
              aria-controls="desktop-search-results"
              placeholder="Search BTC, Gold, ETH, Silver…"
              className="w-full bg-[#131b2c] border border-[#23314c] focus:border-[#2962FF] rounded-lg pl-10 pr-20 py-2 text-sm text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-[#2962FF] transition-all font-mono"
            />
            <button
              type="submit"
              className="absolute right-1 px-2.5 py-1 bg-[#2962FF] hover:bg-[#1f4cdb] text-white rounded-md text-xs font-semibold transition-all shadow-sm"
            >
              Search
            </button>
          </form>

          {isSearchOpen && searchQuery && (
            <div
              id="desktop-search-results"
              role="region"
              aria-label="Search results"
              className="absolute left-0 right-0 top-full mt-1.5 bg-[#101726] border border-[#233352] rounded-xl shadow-2xl overflow-hidden z-50 max-h-80 overflow-y-auto"
            >
              <div className="p-2 border-b border-[#1c2942] flex justify-between items-center text-[11px] text-gray-300">
                <span>Search results ({filteredInstruments.length})</span>
                <span>Press Enter to open the first match</span>
              </div>
              {filteredInstruments.length === 0 ? (
                <p className="p-4 text-center text-gray-300 text-sm">
                  No crypto or metal found for "{searchQuery}"
                </p>
              ) : (
                <ul>
                  {filteredInstruments.map((inst) => (
                    <li key={inst.symbol}>
                      <button
                        type="button"
                        onClick={() => handleSelectInstrument(inst)}
                        className="w-full px-3.5 py-2.5 flex items-center justify-between gap-3 hover:bg-[#18233a] border-b border-[#162033] last:border-none transition-colors text-left"
                      >
                        <span className="flex items-center gap-2.5">
                          <span
                            className={`w-2 h-2 rounded-full ${
                              inst.category === 'metal' ? 'bg-[#FFB800]' : 'bg-[#2962FF]'
                            }`}
                            aria-hidden="true"
                          />
                          <span>
                            <span className="font-semibold text-sm text-white font-mono flex items-center gap-1.5">
                              {inst.symbol}
                              {inst.category === 'metal' && (
                                <span className="text-[10px] bg-[#FFB800]/20 text-[#FFB800] px-1 rounded">
                                  {inst.priceSource === 'derived' ? 'DERIVED' : 'METAL'}
                                </span>
                              )}
                            </span>
                            <span className="block text-xs text-gray-300">{inst.name}</span>
                          </span>
                        </span>
                        <span className="text-right font-mono">
                          <span className="block text-sm font-semibold text-gray-100">
                            ${formatPrice(inst.price)}
                          </span>
                          <span
                            className={`block text-xs ${
                              inst.change24h >= 0 ? 'text-[#4ADE80]' : 'text-[#FF8099]'
                            }`}
                          >
                            {inst.change24h >= 0 ? '+' : ''}
                            {inst.change24h.toFixed(2)}%
                          </span>
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>

        {/* Desktop nav */}
        <nav
          className="hidden sm:flex items-center gap-1 bg-[#101726] p-1 rounded-xl border border-[#1e2a40]"
          aria-label="Primary"
        >
          {tabs.map((tab) => {
            const isActive = activeTab === tab.key;
            return (
              <button
                type="button"
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                aria-current={isActive ? 'page' : undefined}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  isActive
                    ? 'bg-[#2962FF] text-white shadow-md shadow-[#2962FF]/30'
                    : 'text-gray-300 hover:text-white hover:bg-[#162035]'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
                {tab.key === 'verdict' && !isVip && (
                  <span
                    className={`text-[10px] px-1 py-0.5 rounded-full font-bold font-mono ${
                      freeRemaining > 0
                        ? 'bg-[#00E676]/20 text-[#4ADE80]'
                        : 'bg-[#FF3366]/20 text-[#FF8099]'
                    }`}
                  >
                    {freeRemaining}/{maxFreeVerdicts}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Auth controls */}
        <div className="flex items-center gap-2">
          {user ? (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={toggleVipStatus}
                aria-pressed={isVip}
                aria-label="Switch VIP access"
                className={`hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  isVip
                    ? 'bg-gradient-to-r from-[#FFB800] to-[#FF9100] text-black shadow-md'
                    : 'bg-[#151d2f] text-gray-200 hover:text-white border border-[#23314a]'
                }`}
              >
                <Crown className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{isVip ? 'VIP' : 'Free'}</span>
              </button>

              <div className="flex items-center gap-1.5 bg-[#121929] px-2 py-1.5 rounded-lg border border-[#212f49]">
                <div
                  className="w-6 h-6 rounded-full bg-[#2962FF] flex items-center justify-center text-[11px] font-bold text-white"
                  aria-hidden="true"
                >
                  {user.name.charAt(0)}
                </div>
                <span className="text-xs font-medium text-gray-100 hidden sm:inline max-w-[80px] truncate">
                  {user.name}
                </span>
                <button
                  type="button"
                  onClick={logoutUser}
                  aria-label="Sign out"
                  title="Sign out"
                  className="text-gray-300 hover:text-red-300 p-1"
                >
                  <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          ) : (
            <div className="hidden sm:flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setActiveTab('signup')}
                aria-current={activeTab === 'signup' ? 'page' : undefined}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  activeTab === 'signup'
                    ? 'bg-[#00E5FF] text-black font-bold'
                    : 'bg-[#151e31] hover:bg-[#1d2942] text-[#00E5FF] border border-[#00E5FF]/30'
                }`}
              >
                <UserPlus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Sign up</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('login')}
                aria-current={activeTab === 'login' ? 'page' : undefined}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  activeTab === 'login'
                    ? 'bg-[#2962FF] text-white'
                    : 'bg-[#101726] hover:bg-[#162035] text-gray-200 border border-[#1f2b42]'
                }`}
              >
                <LogIn className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Log in</span>
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="sm:hidden p-2 text-gray-200 hover:text-white"
            aria-label={isMobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={isMobileMenuOpen}
            aria-controls="mobile-menu"
          >
            {isMobileMenuOpen ? (
              <X className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Menu className="w-5 h-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {isMobileMenuOpen && (
        <div id="mobile-menu" className="sm:hidden bg-[#0c121e] border-t border-[#1c273c] px-3 pb-4 space-y-3">
          <div className="relative pt-2" ref={mobileSearchRef}>
            <form onSubmit={handleSearchSubmit} className="relative flex items-center" role="search">
              <label htmlFor="mobile-search" className="sr-only">
                Search instruments
              </label>
              <Search
                className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="mobile-search"
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setIsSearchOpen(true);
                }}
                onFocus={() => setIsSearchOpen(true)}
                placeholder="Search BTC, Gold, SOL…"
                className="w-full bg-[#131b2c] border border-[#23314c] focus:border-[#2962FF] rounded-lg pl-9 pr-16 py-2.5 text-sm text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-[#2962FF] transition-all font-mono"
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
                {filteredInstruments.length === 0 ? (
                  <p className="p-3 text-center text-gray-300 text-xs">No matches found.</p>
                ) : (
                  filteredInstruments.slice(0, 6).map((inst) => (
                    <button
                      type="button"
                      key={inst.symbol}
                      onClick={() => handleSelectInstrument(inst)}
                      className="w-full px-3 py-2.5 flex items-center justify-between hover:bg-[#18233a] border-b border-[#162033] last:border-none text-left"
                    >
                      <span className="flex items-center gap-2">
                        <span
                          className={`w-2 h-2 rounded-full ${
                            inst.category === 'metal' ? 'bg-[#FFB800]' : 'bg-[#2962FF]'
                          }`}
                          aria-hidden="true"
                        />
                        <span className="font-semibold text-xs text-white font-mono">{inst.symbol}</span>
                        <span className="text-[11px] text-gray-300">{inst.name}</span>
                      </span>
                      <span className="text-xs font-mono text-gray-100">
                        ${formatPrice(inst.price)}
                      </span>
                    </button>
                  ))
                )}
              </div>
            )}
          </div>

          <div className="grid grid-cols-4 gap-1.5">
            {tabs.map((tab) => {
              const isActive = activeTab === tab.key;
              return (
                <button
                  type="button"
                  key={tab.key}
                  onClick={() => {
                    setActiveTab(tab.key);
                    setIsMobileMenuOpen(false);
                  }}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex flex-col items-center gap-1 py-2.5 rounded-xl text-[11px] font-semibold transition-all ${
                    isActive
                      ? 'bg-[#2962FF] text-white shadow-md'
                      : 'bg-[#101726] text-gray-300 hover:text-white border border-[#1e2a40]'
                  }`}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {user ? (
            <div className="flex items-center justify-between bg-[#121c32] p-2.5 rounded-xl border border-[#213251] text-xs">
              <div className="flex items-center gap-2">
                <div
                  className="w-7 h-7 rounded-full bg-[#2962FF] flex items-center justify-center font-bold text-white"
                  aria-hidden="true"
                >
                  {user.name.charAt(0)}
                </div>
                <div>
                  <div className="font-bold text-white">{user.name}</div>
                  <div className="text-[11px] text-[#FFB800]">{isVip ? 'VIP' : 'Free tier'}</div>
                </div>
              </div>
              <button
                type="button"
                onClick={logoutUser}
                className="text-xs text-[#FF8099] hover:text-red-300 font-semibold px-2 py-1"
              >
                Sign out
              </button>
            </div>
          ) : (
            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  setActiveTab('signup');
                  setIsMobileMenuOpen(false);
                }}
                className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-semibold bg-[#151e31] text-[#00E5FF] border border-[#00E5FF]/30"
              >
                <UserPlus className="w-3.5 h-3.5" aria-hidden="true" /> Sign up
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTab('login');
                  setIsMobileMenuOpen(false);
                }}
                className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-semibold bg-[#101726] text-gray-200 border border-[#1f2b42]"
              >
                <LogIn className="w-3.5 h-3.5" aria-hidden="true" /> Log in
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => {
              setActiveTab('privacy');
              setIsMobileMenuOpen(false);
            }}
            className="w-full flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-semibold text-gray-200 bg-[#101726] border border-[#1f2b42]"
          >
            <Shield className="w-3.5 h-3.5" aria-hidden="true" /> Privacy &amp; data
          </button>
        </div>
      )}
    </header>
  );
};
