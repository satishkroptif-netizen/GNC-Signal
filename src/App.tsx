import React from 'react';
import { useApp } from './context/AppContext';
import { LiveRibbon } from './components/LiveRibbon';
import { Navbar } from './components/Navbar';
import { SearchTab } from './components/SearchTab';
import { VerdictTerminal } from './components/VerdictTerminal';
import { PerformanceTab } from './components/PerformanceTab';
import { EconomicCalendarTab } from './components/EconomicCalendarTab';
import { AuthTabs } from './components/AuthTabs';
import { ToastContainer } from './components/ToastContainer';
import { PrivacyBanner } from './components/PrivacyBanner';
import { PrivacyNotice } from './components/PrivacyNotice';
import { Search, Activity, BarChart2, Calendar, User as UserIcon, Crown, Shield } from 'lucide-react';

export const AppContent: React.FC = () => {
  const { activeTab, setActiveTab, user, viewedVerdictSymbols, maxFreeVerdicts, feedStatus } = useApp();
  const isVip = user?.memberTier === 'vip';
  const freeRemaining = Math.max(0, maxFreeVerdicts - viewedVerdictSymbols.length);

  const bottomTabs = [
    { key: 'search' as const, label: 'Search', icon: <Search className="w-4 h-4" aria-hidden="true" /> },
    { key: 'verdict' as const, label: 'Verdict', icon: <Activity className="w-4 h-4" aria-hidden="true" /> },
    { key: 'performance' as const, label: 'Bot', icon: <BarChart2 className="w-4 h-4" aria-hidden="true" /> },
    { key: 'calendar' as const, label: 'Calendar', icon: <Calendar className="w-4 h-4" aria-hidden="true" /> },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#080B11] text-[#E0E6ED] selection:bg-[#2962FF] selection:text-white pb-16 sm:pb-0">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[80] focus:px-4 focus:py-2 focus:rounded-lg focus:bg-[#2962FF] focus:text-white focus:text-sm focus:font-bold"
      >
        Skip to main content
      </a>

      <LiveRibbon />
      <Navbar />

      <main id="main-content" tabIndex={-1} className="flex-1 px-3 sm:px-6 py-4 sm:py-6 focus:outline-none">
        {activeTab === 'search' && <SearchTab />}
        {activeTab === 'verdict' && <VerdictTerminal />}
        {activeTab === 'performance' && <PerformanceTab />}
        {activeTab === 'calendar' && <EconomicCalendarTab />}
        {activeTab === 'signup' && <AuthTabs initialMode="signup" />}
        {activeTab === 'login' && <AuthTabs initialMode="login" />}
        {activeTab === 'privacy' && <PrivacyNotice />}
      </main>

      <footer className="border-t border-[#162033] bg-[#0a0e17] py-6 px-4 sm:px-6 text-xs text-gray-300">
        <div className="max-w-[1720px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <div className="flex items-center gap-2">
            <span
              className={`w-2 h-2 rounded-full ${
                feedStatus === 'live'
                  ? 'bg-[#00E676]'
                  : feedStatus === 'offline'
                  ? 'bg-[#FF3366]'
                  : 'bg-[#FFB800]'
              }`}
              aria-hidden="true"
            />
            <span className="font-mono text-gray-200 font-semibold">GnC Signal v2.5</span>
          </div>

          <p className="text-[11px] text-gray-300 max-w-xl">
            Educational analytics only. Not investment advice. Paper trading only. Market data
            from Binance; derived, fallback and model values are labelled in the app.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4 text-[11px]">
            <button
              type="button"
              onClick={() => setActiveTab('privacy')}
              aria-current={activeTab === 'privacy' ? 'page' : undefined}
              className="text-[#00E5FF] hover:underline flex items-center gap-1 font-semibold"
            >
              <Shield className="w-3.5 h-3.5" aria-hidden="true" />
              Privacy &amp; Data
            </button>
            <a href="mailto:privacy@gncsignal.com" className="text-gray-300 hover:text-white underline">
              privacy@gncsignal.com
            </a>
            <span className="text-gray-400">© 2026 GnC Signal</span>
          </div>
        </div>
      </footer>

      {/* Mobile bottom navigation */}
      <nav
        className="sm:hidden fixed bottom-0 left-0 right-0 z-50 bg-[#0b101c]/95 backdrop-blur-lg border-t border-[#1a253a] px-2 py-1.5 flex items-center justify-around shadow-2xl"
        aria-label="Mobile navigation"
      >
        {bottomTabs.map((tab) => {
          const isActive = activeTab === tab.key;
          const colorClass =
            tab.key === 'search'
              ? 'text-[#5B8CFF]'
              : tab.key === 'verdict'
              ? 'text-[#00E5FF]'
              : tab.key === 'performance'
              ? 'text-[#4ADE80]'
              : 'text-[#FFB800]';
          return (
            <button
              type="button"
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              aria-current={isActive ? 'page' : undefined}
              className={`flex flex-col items-center gap-0.5 py-1 px-3 rounded-lg transition-all relative ${
                isActive ? colorClass : 'text-gray-300 hover:text-white'
              }`}
            >
              {tab.icon}
              <span className="text-[11px] font-semibold">{tab.label}</span>
              {tab.key === 'verdict' && !isVip && freeRemaining > 0 && (
                <span
                  className="absolute top-0 right-1.5 w-2 h-2 rounded-full bg-[#00E676]"
                  aria-hidden="true"
                />
              )}
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => setActiveTab(user ? 'signup' : 'login')}
          aria-current={activeTab === 'login' || activeTab === 'signup' ? 'page' : undefined}
          className={`flex flex-col items-center gap-0.5 py-1 px-3 rounded-lg transition-all ${
            activeTab === 'login' || activeTab === 'signup'
              ? 'text-[#A78BFA]'
              : 'text-gray-300 hover:text-white'
          }`}
        >
          {isVip ? (
            <Crown className="w-4 h-4 text-[#FFB800]" aria-hidden="true" />
          ) : (
            <UserIcon className="w-4 h-4" aria-hidden="true" />
          )}
          <span className="text-[11px] font-semibold">{user ? 'Account' : 'Login'}</span>
        </button>
      </nav>

      <PrivacyBanner />
      <ToastContainer />
    </div>
  );
};

export default function App() {
  return <AppContent />;
}
