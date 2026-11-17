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
import { 
  Search, 
  Activity, 
  BarChart2, 
  Calendar, 
  User as UserIcon,
  Crown
} from 'lucide-react';

export const AppContent: React.FC = () => {
  const { activeTab, setActiveTab, user, viewedVerdictSymbols, maxFreeVerdicts } = useApp();
  const isVip = user?.memberTier === 'vip';
  const freeRemaining = Math.max(0, maxFreeVerdicts - viewedVerdictSymbols.length);

  return (
    <div className="min-h-screen flex flex-col bg-[#080B11] text-[#E0E6ED] selection:bg-[#2962FF] selection:text-white pb-14 sm:pb-0">
      {/* 1. Live Ribbon displaying live prices of Binance listed instruments through Binance free API */}
      <LiveRibbon />

      {/* 2 & 4. Navbar with Tabs and Search */}
      <Navbar />

      {/* Main Content Area */}
      <main className="flex-1 px-3 sm:px-6 py-4 sm:py-6">
        {activeTab === 'search' && <SearchTab />}
        {activeTab === 'verdict' && <VerdictTerminal />}
        {activeTab === 'performance' && <PerformanceTab />}
        {activeTab === 'calendar' && <EconomicCalendarTab />}
        {activeTab === 'signup' && <AuthTabs initialMode="signup" />}
        {activeTab === 'login' && <AuthTabs initialMode="login" />}
      </main>

      {/* Footer */}
      <footer className="border-t border-[#162033] bg-[#0a0e17] py-6 px-4 sm:px-6 text-xs text-gray-400 mb-14 sm:mb-0">
        <div className="max-w-[1720px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#00E676] animate-pulse" />
            <span className="font-mono text-gray-300 font-semibold">GnC Signal v2.4</span>
          </div>

          <div className="text-[11px] text-gray-500">
            © 2026 GnC Signal Terminal. Educational & Quantitative Analytics.
          </div>
        </div>
      </footer>

      {/* Phone Compatible Native Bottom App Navigation Bar */}
      <div className="sm:hidden fixed bottom-0 left-0 right-0 z-50 bg-[#0b101c]/95 backdrop-blur-lg border-t border-[#1a253a] px-2 py-1.5 flex items-center justify-around shadow-2xl">
        <button
          onClick={() => setActiveTab('search')}
          className={`flex flex-col items-center gap-0.5 py-1 px-3 rounded-lg transition-all ${
            activeTab === 'search' ? 'text-[#2962FF]' : 'text-gray-400 hover:text-gray-200'
          }`}
        >
          <Search className="w-4 h-4" />
          <span className="text-[10px] font-semibold">Search</span>
        </button>

        <button
          onClick={() => setActiveTab('verdict')}
          className={`flex flex-col items-center gap-0.5 py-1 px-3 rounded-lg transition-all relative ${
            activeTab === 'verdict' ? 'text-[#00E5FF]' : 'text-gray-400 hover:text-gray-200'
          }`}
        >
          <Activity className="w-4 h-4" />
          <span className="text-[10px] font-semibold">Verdict</span>
          {!isVip && freeRemaining > 0 && (
            <span className="absolute -top-1 right-2 w-2 h-2 rounded-full bg-[#00E676] animate-pulse" />
          )}
        </button>

        <button
          onClick={() => setActiveTab('performance')}
          className={`flex flex-col items-center gap-0.5 py-1 px-3 rounded-lg transition-all ${
            activeTab === 'performance' ? 'text-[#00E676]' : 'text-gray-400 hover:text-gray-200'
          }`}
        >
          <BarChart2 className="w-4 h-4" />
          <span className="text-[10px] font-semibold">Bot</span>
        </button>

        <button
          onClick={() => setActiveTab('calendar')}
          className={`flex flex-col items-center gap-0.5 py-1 px-3 rounded-lg transition-all ${
            activeTab === 'calendar' ? 'text-[#FFB800]' : 'text-gray-400 hover:text-gray-200'
          }`}
        >
          <Calendar className="w-4 h-4" />
          <span className="text-[10px] font-semibold">Calendar</span>
        </button>

        <button
          onClick={() => setActiveTab(user ? 'signup' : 'login')}
          className={`flex flex-col items-center gap-0.5 py-1 px-3 rounded-lg transition-all ${
            activeTab === 'login' || activeTab === 'signup' ? 'text-[#7C4DFF]' : 'text-gray-400 hover:text-gray-200'
          }`}
        >
          {isVip ? <Crown className="w-4 h-4 text-[#FFB800]" /> : <UserIcon className="w-4 h-4" />}
          <span className="text-[10px] font-semibold">{user ? 'Account' : 'Login'}</span>
        </button>
      </div>

      {/* Global Notifications Container */}
      <ToastContainer />
    </div>
  );
};

export default function App() {
  return <AppContent />;
}
