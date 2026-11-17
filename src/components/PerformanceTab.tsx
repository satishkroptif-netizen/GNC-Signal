import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Timeframe } from '../types';
import { 
  Bot, 
  TrendingUp, 
  TrendingDown, 
  Zap, 
  Award, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  AlertTriangle, 
  RotateCcw, 
  Play, 
  Pause, 
  Sliders, 
  DollarSign, 
  BarChart, 
  Layers
} from 'lucide-react';

export const PerformanceTab: React.FC = () => {
  const { 
    botPositions, 
    botMetrics, 
    botEnabled, 
    setBotEnabled, 
    resetBotEngine, 
    triggerBotTrade, 
    selectedInstrument,
    addToast
  } = useApp();

  const [activeFilterTf, setActiveFilterTf] = useState<Timeframe | 'ALL'>('ALL');

  const openPositions = botPositions.filter(p => p.status === 'OPEN');
  const closedPositions = botPositions.filter(p => p.status === 'CLOSED');

  const filteredClosed = activeFilterTf === 'ALL'
    ? closedPositions
    : closedPositions.filter(p => p.timeframe === activeFilterTf);

  const formatTimestamp = (ts?: number) => {
    if (!ts) return '—';
    const d = new Date(ts);
    return `${d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} ${d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit', hour12: false })}`;
  };

  const handleTestTrade = () => {
    triggerBotTrade(
      selectedInstrument.symbol,
      '15m',
      selectedInstrument.change24h >= 0 ? 'BUY' : 'SELL',
      Number((selectedInstrument.price * 0.985).toFixed(2)),
      Number((selectedInstrument.price * 1.025).toFixed(2))
    );
  };

  return (
    <div className="space-y-6 max-w-[1720px] mx-auto pb-12">
      
      {/* Top Banner & Control Deck */}
      <div className="bg-[#0e1627] border border-[#1e2d47] rounded-2xl p-5 shadow-xl flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-[#00E676] to-[#00E5FF] p-0.5 shadow-lg shadow-[#00E676]/20">
            <div className="w-full h-full bg-[#0b101c] rounded-[10px] flex items-center justify-center">
              <Bot className="w-6 h-6 text-[#00E676]" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-extrabold text-white tracking-tight">
                Inbuilt Quantitative Trading Bot
              </h1>
              <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full font-bold flex items-center gap-1 ${
                botEnabled ? 'bg-[#00E676]/20 text-[#00E676]' : 'bg-yellow-500/20 text-yellow-400'
              }`}>
                <span className={`w-1.5 h-1.5 rounded-full ${botEnabled ? 'bg-[#00E676] animate-ping' : 'bg-yellow-400'}`} />
                {botEnabled ? 'ACTIVE / EXECUTING' : 'PAUSED'}
              </span>
            </div>
            <p className="text-xs text-gray-400">
              Autonomous execution engine taking simulated paper trades from 15m, 1h, 4h, and 1d verdicts to track and verify predictive accuracy.
            </p>
          </div>
        </div>

        {/* Controls: On/Off, Test Trade, Reset */}
        <div className="flex items-center gap-2.5">
          <button
            onClick={() => {
              setBotEnabled(!botEnabled);
              addToast(botEnabled ? 'Trading Bot paused.' : 'Trading Bot resumed execution.', 'info');
            }}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              botEnabled
                ? 'bg-[#FF3366]/20 hover:bg-[#FF3366]/30 text-[#FF3366] border border-[#FF3366]/40'
                : 'bg-[#00E676] hover:bg-[#00c864] text-black shadow-lg shadow-[#00E676]/30'
            }`}
          >
            {botEnabled ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            <span>{botEnabled ? 'Pause Bot' : 'Start Bot'}</span>
          </button>

          <button
            onClick={handleTestTrade}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-[#2962FF] hover:bg-[#1f4cdb] text-white rounded-xl text-xs font-bold shadow-lg shadow-[#2962FF]/20 transition-all"
          >
            <Zap className="w-3.5 h-3.5" />
            <span>Trigger Test Trade</span>
          </button>

          <button
            onClick={resetBotEngine}
            title="Reset simulation data to benchmark"
            className="p-2 bg-[#121c32] hover:bg-[#1a2845] text-gray-400 hover:text-white rounded-xl border border-[#203150] transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* High-Level Executive Metrics Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
        
        {/* Win Rate */}
        <div className="bg-[#0e1627] p-4 rounded-xl border border-[#1c2c45] shadow-md">
          <div className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-1">
            Win Rate
          </div>
          <div className="text-2xl font-black font-mono text-[#00E676]">
            {botMetrics.winRate}%
          </div>
          <div className="text-[10px] text-gray-400 font-mono mt-1">
            {botMetrics.winCount}W / {botMetrics.lossCount}L
          </div>
        </div>

        {/* Total Net Profit */}
        <div className="bg-[#0e1627] p-4 rounded-xl border border-[#1c2c45] shadow-md">
          <div className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-1">
            Net Return
          </div>
          <div className={`text-2xl font-black font-mono ${botMetrics.totalPnlUsd >= 0 ? 'text-[#00E676]' : 'text-[#FF3366]'}`}>
            {botMetrics.totalPnlUsd >= 0 ? '+' : ''}${botMetrics.totalPnlUsd.toLocaleString()}
          </div>
          <div className={`text-[10px] font-mono mt-1 ${botMetrics.totalPnlPercent >= 0 ? 'text-[#00E676]' : 'text-[#FF3366]'}`}>
            {botMetrics.totalPnlPercent >= 0 ? '+' : ''}{botMetrics.totalPnlPercent.toFixed(2)}% ROI
          </div>
        </div>

        {/* Profit Factor */}
        <div className="bg-[#0e1627] p-4 rounded-xl border border-[#1c2c45] shadow-md">
          <div className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-1">
            Profit Factor
          </div>
          <div className="text-2xl font-black font-mono text-[#00E5FF]">
            {botMetrics.profitFactor}x
          </div>
          <div className="text-[10px] text-gray-400 font-mono mt-1">
            Gross Win / Loss
          </div>
        </div>

        {/* Current Balance */}
        <div className="bg-[#0e1627] p-4 rounded-xl border border-[#1c2c45] shadow-md">
          <div className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-1">
            Portfolio Equity
          </div>
          <div className="text-2xl font-black font-mono text-white">
            ${botMetrics.currentEquity.toLocaleString()}
          </div>
          <div className="text-[10px] text-gray-400 font-mono mt-1">
            Base: ${botMetrics.startingBalance.toLocaleString()}
          </div>
        </div>

        {/* Total Trades */}
        <div className="bg-[#0e1627] p-4 rounded-xl border border-[#1c2c45] shadow-md">
          <div className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-1">
            Total Orders
          </div>
          <div className="text-2xl font-black font-mono text-gray-200">
            {botMetrics.totalTrades}
          </div>
          <div className="text-[10px] text-gray-400 font-mono mt-1">
            {openPositions.length} active open
          </div>
        </div>

        {/* Risk / Reward Model */}
        <div className="bg-[#0e1627] p-4 rounded-xl border border-[#1c2c45] shadow-md">
          <div className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-1">
            ATR Multiplier
          </div>
          <div className="text-2xl font-black font-mono text-[#FFB800]">
            1:2.4
          </div>
          <div className="text-[10px] text-gray-400 font-mono mt-1">
            Avg Risk/Reward
          </div>
        </div>

      </div>

      {/* Timeframe Performance Breakdown (Requirement 6: measure performance on each time frame) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {(['15m', '1h', '4h', '1d'] as Timeframe[]).map(tf => {
          const stats = botMetrics.timeframeStats[tf];
          const title = tf === '15m' ? '15M Scalp Bot' : tf === '1h' ? '1H Trend Bot' : tf === '4h' ? '4H Swing Bot' : '1D Macro Bot';
          const subtitle = tf === '15m' ? 'Fast micro volatility' : tf === '1h' ? 'EMA 10/30 crossovers' : tf === '4h' ? 'ADX momentum flow' : 'Macro DXY & Fed cycle';

          return (
            <div key={tf} className="bg-[#0e1627] rounded-xl border border-[#1b2840] p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-mono font-bold text-sm text-white">{title}</h3>
                  <p className="text-[11px] text-gray-400">{subtitle}</p>
                </div>
                <span className="text-xs font-mono font-bold bg-[#141e33] text-[#00E5FF] px-2 py-0.5 rounded border border-[#203152]">
                  {tf.toUpperCase()}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs font-mono bg-[#090e18] p-2.5 rounded-lg border border-[#172338]">
                <div>
                  <span className="text-gray-400 text-[10px] block">Win Rate</span>
                  <span className="font-bold text-[#00E676]">{stats.winRate}%</span>
                </div>
                <div>
                  <span className="text-gray-400 text-[10px] block">Net PnL</span>
                  <span className={`font-bold ${stats.pnlUsd >= 0 ? 'text-[#00E676]' : 'text-[#FF3366]'}`}>
                    {stats.pnlUsd >= 0 ? '+' : ''}${stats.pnlUsd.toFixed(2)}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Active Open Positions Table */}
      <div className="bg-[#0e1627] rounded-2xl border border-[#1d2d47] p-5 shadow-xl">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#00E676] animate-pulse" />
            <h2 className="text-base font-bold text-white">
              Live Open Positions ({openPositions.length})
            </h2>
          </div>
          <span className="text-xs text-gray-400 font-mono">
            Monitored continuously against Binance live price stream
          </span>
        </div>

        {openPositions.length === 0 ? (
          <div className="text-center py-8 text-gray-400 text-sm bg-[#090e18] rounded-xl border border-[#162238]">
            No open trades currently active. Trigger a trade from the Verdict tab or click "Trigger Test Trade" above.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono min-w-[780px]">
              <thead>
                <tr className="border-b border-[#1b2840] text-gray-400 text-[11px]">
                  <th className="pb-3 pl-3">Instrument</th>
                  <th className="pb-3">TF</th>
                  <th className="pb-3">Side</th>
                  <th className="pb-3">Entry Time</th>
                  <th className="pb-3">Entry Price</th>
                  <th className="pb-3">Current Price</th>
                  <th className="pb-3">Stop Loss</th>
                  <th className="pb-3">Take Profit</th>
                  <th className="pb-3">Position Size</th>
                  <th className="pb-3">Unrealized PnL</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#152035]">
                {openPositions.map(pos => {
                  const isBuy = pos.side === 'BUY';
                  const isPnlPositive = pos.unrealizedPnl >= 0;

                  return (
                    <tr key={pos.id} className="hover:bg-[#121c32] transition-colors">
                      <td className="py-3 pl-3 font-bold text-white flex items-center gap-2">
                        <span>{pos.symbol}</span>
                      </td>
                      <td className="py-3 text-gray-300 font-semibold">{pos.timeframe.toUpperCase()}</td>
                      <td className="py-3">
                        <span className={`px-2 py-0.5 rounded font-bold text-[10px] ${
                          isBuy ? 'bg-[#00E676]/20 text-[#00E676]' : 'bg-[#FF3366]/20 text-[#FF3366]'
                        }`}>
                          {pos.side}
                        </span>
                      </td>
                      <td className="py-3 text-gray-400 text-[11px] whitespace-nowrap">{formatTimestamp(pos.openTime)}</td>
                      <td className="py-3 text-gray-300">${pos.entryPrice.toFixed(2)}</td>
                      <td className="py-3 text-white font-bold">${pos.currentPrice.toFixed(2)}</td>
                      <td className="py-3 text-[#FF3366] font-semibold">${pos.stopLoss.toFixed(2)}</td>
                      <td className="py-3 text-[#00E676] font-semibold">${pos.takeProfit.toFixed(2)}</td>
                      <td className="py-3 text-gray-300">${pos.sizeUsd.toLocaleString()}</td>
                      <td className="py-3">
                        <span className={`font-bold px-2 py-1 rounded ${
                          isPnlPositive ? 'bg-[#00E676]/15 text-[#00E676]' : 'bg-[#FF3366]/15 text-[#FF3366]'
                        }`}>
                          {isPnlPositive ? '+' : ''}${pos.unrealizedPnl.toFixed(2)} ({isPnlPositive ? '+' : ''}{pos.unrealizedPnlPercent.toFixed(2)}%)
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Historical Closed Trades Journal */}
      <div className="bg-[#0e1627] rounded-2xl border border-[#1d2d47] p-5 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-[#FFB800]" />
            <h2 className="text-base font-bold text-white">
              Bot Trade Execution Journal ({filteredClosed.length})
            </h2>
          </div>

          {/* Timeframe Filter Buttons */}
          <div className="flex items-center gap-1 bg-[#090e18] p-1 rounded-lg border border-[#1b263b] text-xs font-mono">
            {(['ALL', '15m', '1h', '4h', '1d'] as const).map(tf => (
              <button
                key={tf}
                onClick={() => setActiveFilterTf(tf)}
                className={`px-2.5 py-1 rounded transition-all ${
                  activeFilterTf === tf
                    ? 'bg-[#2962FF] text-white font-bold shadow'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                {tf}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono min-w-[850px]">
            <thead>
              <tr className="border-b border-[#1b2840] text-gray-400 text-[11px]">
                <th className="pb-3 pl-3">Order ID</th>
                <th className="pb-3">Instrument</th>
                <th className="pb-3">TF</th>
                <th className="pb-3">Side</th>
                <th className="pb-3">Entry Time</th>
                <th className="pb-3">Exit Time</th>
                <th className="pb-3">Entry Price</th>
                <th className="pb-3">Exit Price</th>
                <th className="pb-3">Outcome</th>
                <th className="pb-3">Realized PnL ($)</th>
                <th className="pb-3">ROI (%)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#152035]">
              {filteredClosed.map(pos => {
                const isWin = (pos.realizedPnl || 0) > 0;
                return (
                  <tr key={pos.id} className="hover:bg-[#121c32] transition-colors">
                    <td className="py-3 pl-3 text-gray-400">{pos.id.slice(-8)}</td>
                    <td className="py-3 font-bold text-white">{pos.symbol}</td>
                    <td className="py-3 text-gray-300 font-semibold">{pos.timeframe.toUpperCase()}</td>
                    <td className="py-3">
                      <span className={`px-2 py-0.5 rounded font-bold text-[10px] ${
                        pos.side === 'BUY' ? 'bg-[#00E676]/20 text-[#00E676]' : 'bg-[#FF3366]/20 text-[#FF3366]'
                      }`}>
                        {pos.side}
                      </span>
                    </td>
                    <td className="py-3 text-gray-300 whitespace-nowrap">{formatTimestamp(pos.openTime)}</td>
                    <td className="py-3 text-gray-300 whitespace-nowrap">{formatTimestamp(pos.closeTime)}</td>
                    <td className="py-3 text-gray-200">${pos.entryPrice.toFixed(2)}</td>
                    <td className="py-3 text-white font-bold">${pos.closePrice?.toFixed(2)}</td>
                    <td className="py-3">
                      <span className={`inline-flex items-center gap-1 font-bold px-2 py-0.5 rounded text-[10px] ${
                        pos.closeReason === 'TP_HIT' 
                          ? 'bg-[#00E676]/20 text-[#00E676]' 
                          : 'bg-[#FF3366]/20 text-[#FF3366]'
                      }`}>
                        {pos.closeReason === 'TP_HIT' ? <CheckCircle2 className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                        {pos.closeReason === 'TP_HIT' ? 'TARGET HIT' : 'STOP HIT'}
                      </span>
                    </td>
                    <td className={`py-3 font-bold ${isWin ? 'text-[#00E676]' : 'text-[#FF3366]'}`}>
                      {isWin ? '+' : ''}${pos.realizedPnl?.toFixed(2)}
                    </td>
                    <td className={`py-3 font-bold ${isWin ? 'text-[#00E676]' : 'text-[#FF3366]'}`}>
                      {isWin ? '+' : ''}{pos.realizedPnlPercent?.toFixed(2)}%
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
