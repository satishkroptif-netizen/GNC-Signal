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
import { Zap, Shield, Cpu, Activity } from 'lucide-react';

export const AppContent: React.FC = () => {
  const { activeTab, setActiveTab } = useApp();

  return (
    <div className="min-h-screen flex flex-col bg-[#080B11] text-[#E0E6ED]">
      {/* 1. Live Ribbon displaying live prices of Binance listed instruments through Binance free API */}
      <LiveRibbon />

      {/* 2 & 4. Navbar with Tabs and Search */}
      <Navbar />

      {/* Main Content Area */}
      <main className="flex-1 px-4 sm:px-6 py-6">
        {activeTab === 'search' && <SearchTab />}
        {activeTab === 'verdict' && <VerdictTerminal />}
        {activeTab === 'performance' && <PerformanceTab />}
        {activeTab === 'calendar' && <EconomicCalendarTab />}
        {activeTab === 'signup' && <AuthTabs initialMode="signup" />}
        {activeTab === 'login' && <AuthTabs initialMode="login" />}
      </main>

      {/* Footer */}
      <footer className="border-t border-[#162033] bg-[#0a0e17] py-6 px-4 sm:px-6 text-xs text-gray-400">
        <div className="max-w-[1720px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#00E676] animate-pulse" />
            <span className="font-mono text-gray-300 font-semibold">GnC Signal v2.4</span>
            <span className="text-gray-500">•</span>
            <span>Real-time Binance WebSocket & Alternative.me Engine</span>
          </div>

          <div className="flex items-center gap-6 font-mono text-[11px] text-gray-500">
            <span>TradingView™ Multi-Asset Visualizer</span>
            <span>ATR Volatility StopLoss Multiplier</span>
            <span>Free API Providers Powered</span>
          </div>

          <div className="text-[11px] text-gray-500">
            © 2026 GnC Signal Terminal. Educational & Quantitative Analytics.
          </div>
        </div>
      </footer>

      {/* Global Notifications Container */}
      <ToastContainer />
    </div>
  );
};

export default function App() {
  return <AppContent />;
}
