import React, { useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import { Timeframe } from '../types';
import { roundPrice } from '../services/indicators';
import {
  formatPrice,
  formatSignedUsd,
  formatSignedPercent,
  formatTimestamp,
} from '../utils/format';
import {
  Bot,
  Zap,
  RotateCcw,
  Play,
  Pause,
  Layers,
  CheckCircle2,
  XCircle,
  Info,
} from 'lucide-react';

const TIMEFRAMES: Timeframe[] = ['15m', '1h', '4h', '1d'];

const TF_TITLES: Record<Timeframe, { title: string; subtitle: string }> = {
  '15m': { title: '15M scalp bot', subtitle: 'Fast micro volatility' },
  '1h': { title: '1H trend bot', subtitle: 'EMA 10/30 crossovers' },
  '4h': { title: '4H swing bot', subtitle: 'ADX momentum flow' },
  '1d': { title: '1D macro bot', subtitle: 'Macro DXY & Fed cycle' },
};

export const PerformanceTab: React.FC = () => {
  const {
    botPositions,
    botMetrics,
    botEnabled,
    setBotEnabled,
    resetBotEngine,
    triggerBotTrade,
    selectedInstrument,
    addToast,
  } = useApp();

  const [activeFilterTf, setActiveFilterTf] = useState<Timeframe | 'ALL'>('ALL');

  const openPositions = botPositions.filter((p) => p.status === 'OPEN');
  const closedPositions = botPositions.filter((p) => p.status === 'CLOSED');
  const filteredClosed =
    activeFilterTf === 'ALL'
      ? closedPositions
      : closedPositions.filter((p) => p.timeframe === activeFilterTf);

  const avgRiskReward = useMemo(() => {
    const ratios = botPositions
      .map((p) => {
        const risk = Math.abs(p.entryPrice - p.stopLoss);
        const reward = Math.abs(p.takeProfit - p.entryPrice);
        return risk > 0 ? reward / risk : 0;
      })
      .filter((ratio) => ratio > 0);
    if (ratios.length === 0) return null;
    return ratios.reduce((a, b) => a + b, 0) / ratios.length;
  }, [botPositions]);

  const handleTestTrade = () => {
    triggerBotTrade(
      selectedInstrument.symbol,
      '15m',
      selectedInstrument.change24h >= 0 ? 'BUY' : 'SELL',
      roundPrice(selectedInstrument.price * 0.985),
      roundPrice(selectedInstrument.price * 1.025)
    );
  };

  return (
    <div className="space-y-6 max-w-[1720px] mx-auto pb-12">
      {/* Header and controls */}
      <header className="bg-[#0e1627] border border-[#1e2d47] rounded-2xl p-5 shadow-xl flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-[#00E676] to-[#00E5FF] p-0.5 shrink-0">
            <div className="w-full h-full bg-[#0b101c] rounded-[10px] flex items-center justify-center">
              <Bot className="w-6 h-6 text-[#00E676]" aria-hidden="true" />
            </div>
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-extrabold text-white tracking-tight">
                Automated trading bot
              </h1>
              <span
                className={`text-[11px] font-mono px-2 py-0.5 rounded-full font-bold flex items-center gap-1 ${
                  botEnabled ? 'bg-[#00E676]/20 text-[#4ADE80]' : 'bg-yellow-500/20 text-yellow-300'
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    botEnabled ? 'bg-[#00E676] animate-ping motion-reduce:animate-none' : 'bg-yellow-400'
                  }`}
                  aria-hidden="true"
                />
                {botEnabled ? 'ACTIVE' : 'PAUSED'}
              </span>
            </div>
            <p className="text-xs text-gray-300 max-w-2xl mt-0.5">
              Paper-trading engine. Signals open paper positions at live prices and close at the
              TP or SL level. No real orders are placed.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              setBotEnabled(!botEnabled);
              addToast(botEnabled ? 'Bot paused.' : 'Bot resumed.', 'info');
            }}
            aria-pressed={botEnabled}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              botEnabled
                ? 'bg-[#FF3366]/20 hover:bg-[#FF3366]/30 text-[#FF8099] border border-[#FF3366]/40'
                : 'bg-[#00E676] hover:bg-[#00c864] text-black shadow-lg'
            }`}
          >
            {botEnabled ? (
              <Pause className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Play className="w-4 h-4" aria-hidden="true" />
            )}
            <span>{botEnabled ? 'Pause bot' : 'Start bot'}</span>
          </button>

          <button
            type="button"
            onClick={handleTestTrade}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-[#2962FF] hover:bg-[#1f4cdb] text-white rounded-xl text-xs font-bold shadow-lg transition-all"
          >
            <Zap className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Open paper trade ({selectedInstrument.symbol})</span>
          </button>

          <button
            type="button"
            onClick={resetBotEngine}
            aria-label="Reset paper-trading workspace"
            title="Reset paper-trading workspace"
            className="p-2 bg-[#121c32] hover:bg-[#1a2845] text-gray-300 hover:text-white rounded-xl border border-[#203150] transition-colors"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </header>

      {/* Metrics */}
      <section aria-labelledby="bot-metrics-heading">
        <h2 id="bot-metrics-heading" className="sr-only">
          Bot performance summary
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
          <div className="bg-[#0e1627] p-4 rounded-xl border border-[#1c2c45] shadow-md">
            <div className="text-[11px] font-semibold text-gray-300 uppercase tracking-wider mb-1">
              Win rate
            </div>
            <div className="text-2xl font-black font-mono text-[#4ADE80]">
              {botMetrics.winCount + botMetrics.lossCount > 0 ? `${botMetrics.winRate}%` : '—'}
            </div>
            <div className="text-[11px] text-gray-300 font-mono mt-1">
              {botMetrics.winCount} wins / {botMetrics.lossCount} losses
            </div>
          </div>

          <div className="bg-[#0e1627] p-4 rounded-xl border border-[#1c2c45] shadow-md">
            <div className="text-[11px] font-semibold text-gray-300 uppercase tracking-wider mb-1">
              Net return
            </div>
            <div
              className={`text-2xl font-black font-mono ${
                botMetrics.totalPnlUsd >= 0 ? 'text-[#4ADE80]' : 'text-[#FF8099]'
              }`}
            >
              {formatSignedUsd(botMetrics.totalPnlUsd)}
            </div>
            <div
              className={`text-[11px] font-mono mt-1 ${
                botMetrics.totalPnlPercent >= 0 ? 'text-[#4ADE80]' : 'text-[#FF8099]'
              }`}
            >
              {formatSignedPercent(botMetrics.totalPnlPercent)} ROI
            </div>
          </div>

          <div className="bg-[#0e1627] p-4 rounded-xl border border-[#1c2c45] shadow-md">
            <div className="text-[11px] font-semibold text-gray-300 uppercase tracking-wider mb-1">
              Profit factor
            </div>
            <div className="text-2xl font-black font-mono text-[#00E5FF]">
              {botMetrics.profitFactor > 0 ? `${botMetrics.profitFactor}x` : '—'}
            </div>
            <div className="text-[11px] text-gray-300 font-mono mt-1">Gross win / loss</div>
          </div>

          <div className="bg-[#0e1627] p-4 rounded-xl border border-[#1c2c45] shadow-md">
            <div className="text-[11px] font-semibold text-gray-300 uppercase tracking-wider mb-1">
              Portfolio equity
            </div>
            <div className="text-2xl font-black font-mono text-white">
              ${botMetrics.currentEquity.toLocaleString()}
            </div>
            <div className="text-[11px] text-gray-300 font-mono mt-1">
              Base: ${botMetrics.startingBalance.toLocaleString()}
            </div>
          </div>

          <div className="bg-[#0e1627] p-4 rounded-xl border border-[#1c2c45] shadow-md">
            <div className="text-[11px] font-semibold text-gray-300 uppercase tracking-wider mb-1">
              Total orders
            </div>
            <div className="text-2xl font-black font-mono text-gray-100">
              {botMetrics.totalTrades}
            </div>
            <div className="text-[11px] text-gray-300 font-mono mt-1">
              {openPositions.length} open
            </div>
          </div>

          <div className="bg-[#0e1627] p-4 rounded-xl border border-[#1c2c45] shadow-md">
            <div className="text-[11px] font-semibold text-gray-300 uppercase tracking-wider mb-1">
              Avg risk / reward
            </div>
            <div className="text-2xl font-black font-mono text-[#FFB800]">
              {avgRiskReward !== null ? `1:${avgRiskReward.toFixed(2)}` : '—'}
            </div>
            <div className="text-[11px] text-gray-300 font-mono mt-1">From TP and SL levels</div>
          </div>
        </div>
      </section>

      {/* Timeframe breakdown */}
      <section aria-labelledby="tf-breakdown-heading">
        <h2 id="tf-breakdown-heading" className="sr-only">
          Performance by timeframe
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {TIMEFRAMES.map((tf) => {
            const stats = botMetrics.timeframeStats[tf];
            return (
              <article key={tf} className="bg-[#0e1627] rounded-xl border border-[#1b2840] p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h3 className="font-mono font-bold text-sm text-white">{TF_TITLES[tf].title}</h3>
                    <p className="text-[11px] text-gray-300">{TF_TITLES[tf].subtitle}</p>
                  </div>
                  <span className="text-xs font-mono font-bold bg-[#141e33] text-[#00E5FF] px-2 py-0.5 rounded border border-[#203152]">
                    {tf.toUpperCase()}
                  </span>
                </div>

                <dl className="grid grid-cols-2 gap-2 text-xs font-mono bg-[#090e18] p-2.5 rounded-lg border border-[#172338]">
                  <div>
                    <dt className="text-gray-300 text-[11px]">Win rate</dt>
                    <dd className="font-bold text-[#4ADE80]">
                      {stats.trades > 0 ? `${stats.winRate}%` : '—'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-gray-300 text-[11px]">Net PnL</dt>
                    <dd className={`font-bold ${stats.pnlUsd >= 0 ? 'text-[#4ADE80]' : 'text-[#FF8099]'}`}>
                      {stats.trades > 0 ? formatSignedUsd(stats.pnlUsd) : '—'}
                    </dd>
                  </div>
                  <div className="col-span-2">
                    <dt className="sr-only">Closed trades</dt>
                    <dd className="text-[11px] text-gray-300">{stats.trades} closed trades</dd>
                  </div>
                </dl>
              </article>
            );
          })}
        </div>
      </section>

      {/* Open positions */}
      <section
        className="bg-[#0e1627] rounded-2xl border border-[#1d2d47] p-5 shadow-xl"
        aria-labelledby="open-positions-heading"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#00E676] animate-pulse" aria-hidden="true" />
            <h2 id="open-positions-heading" className="text-base font-bold text-white">
              Open positions ({openPositions.length})
            </h2>
          </div>
          <span className="text-xs text-gray-300 font-mono">
            Marked to the live Binance price stream
          </span>
        </div>

        {openPositions.length === 0 ? (
          <p className="text-center py-8 text-gray-300 text-sm bg-[#090e18] rounded-xl border border-[#162238]">
            No open trades. Open a trade from the Verdict tab or use "Open paper trade" above.
          </p>
        ) : (
          <div
            className="overflow-x-auto"
            role="region"
            aria-label="Open positions table. Scroll sideways to see all columns."
            tabIndex={0}
          >
            <table className="w-full text-left text-xs font-mono min-w-[900px]">
              <caption className="sr-only">Open paper-trading positions</caption>
              <thead>
                <tr className="border-b border-[#1b2840] text-gray-300 text-[11px]">
                  <th scope="col" className="pb-3 pl-3">Instrument</th>
                  <th scope="col" className="pb-3">TF</th>
                  <th scope="col" className="pb-3">Side</th>
                  <th scope="col" className="pb-3">Entry time</th>
                  <th scope="col" className="pb-3">Entry price</th>
                  <th scope="col" className="pb-3">Current price</th>
                  <th scope="col" className="pb-3">Stop loss</th>
                  <th scope="col" className="pb-3">Take profit</th>
                  <th scope="col" className="pb-3">Position size</th>
                  <th scope="col" className="pb-3">Unrealized PnL</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#152035]">
                {openPositions.map((pos) => {
                  const isBuy = pos.side === 'BUY';
                  const isPnlPositive = pos.unrealizedPnl >= 0;
                  return (
                    <tr key={pos.id} className="hover:bg-[#121c32] transition-colors">
                      <td className="py-3 pl-3 font-bold text-white">{pos.symbol}</td>
                      <td className="py-3 text-gray-200 font-semibold">{pos.timeframe.toUpperCase()}</td>
                      <td className="py-3">
                        <span
                          className={`px-2 py-0.5 rounded font-bold text-[10px] ${
                            isBuy
                              ? 'bg-[#00E676]/20 text-[#4ADE80]'
                              : 'bg-[#FF3366]/20 text-[#FF8099]'
                          }`}
                        >
                          {pos.side}
                        </span>
                      </td>
                      <td className="py-3 text-gray-300 text-[11px] whitespace-nowrap">
                        {formatTimestamp(pos.openTime)}
                      </td>
                      <td className="py-3 text-gray-200">${formatPrice(pos.entryPrice)}</td>
                      <td className="py-3 text-white font-bold">${formatPrice(pos.currentPrice)}</td>
                      <td className="py-3 text-[#FF8099] font-semibold">${formatPrice(pos.stopLoss)}</td>
                      <td className="py-3 text-[#4ADE80] font-semibold">${formatPrice(pos.takeProfit)}</td>
                      <td className="py-3 text-gray-200">${pos.sizeUsd.toLocaleString()}</td>
                      <td className="py-3">
                        <span
                          className={`font-bold px-2 py-1 rounded whitespace-nowrap ${
                            isPnlPositive
                              ? 'bg-[#00E676]/15 text-[#4ADE80]'
                              : 'bg-[#FF3366]/15 text-[#FF8099]'
                          }`}
                        >
                          {formatSignedUsd(pos.unrealizedPnl)} ({formatSignedPercent(pos.unrealizedPnlPercent)})
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Closed trades journal */}
      <section
        className="bg-[#0e1627] rounded-2xl border border-[#1d2d47] p-5 shadow-xl"
        aria-labelledby="closed-trades-heading"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-[#FFB800]" aria-hidden="true" />
            <h2 id="closed-trades-heading" className="text-base font-bold text-white">
              Trade journal ({filteredClosed.length})
            </h2>
          </div>

          <div
            className="flex items-center gap-1 bg-[#090e18] p-1 rounded-lg border border-[#1b263b] text-xs font-mono"
            role="group"
            aria-label="Filter journal by timeframe"
          >
            {(['ALL', ...TIMEFRAMES] as const).map((tf) => (
              <button
                type="button"
                key={tf}
                onClick={() => setActiveFilterTf(tf)}
                aria-pressed={activeFilterTf === tf}
                className={`px-2.5 py-1 rounded transition-all ${
                  activeFilterTf === tf
                    ? 'bg-[#2962FF] text-white font-bold shadow'
                    : 'text-gray-300 hover:text-white'
                }`}
              >
                {tf}
              </button>
            ))}
          </div>
        </div>

        <p className="mb-4 text-xs text-gray-200 bg-[#0b101c] border border-[#1c2940] rounded-lg px-3 py-2 flex items-start gap-2">
          <Info className="w-4 h-4 text-[#FFB800] shrink-0 mt-0.5" aria-hidden="true" />
          Closed trades include paper-trading history. When an open position hits TP or SL, it
          closes at that level and the realized PnL uses the TP/SL price.
        </p>

        {filteredClosed.length === 0 ? (
          <p className="text-center py-8 text-gray-300 text-sm bg-[#090e18] rounded-xl border border-[#162238]">
            No closed trades for this timeframe.
          </p>
        ) : (
          <div
            className="overflow-x-auto"
            role="region"
            aria-label="Closed trades table. Scroll sideways to see all columns."
            tabIndex={0}
          >
            <table className="w-full text-left text-xs font-mono min-w-[950px]">
              <caption className="sr-only">Closed paper-trading positions</caption>
              <thead>
                <tr className="border-b border-[#1b2840] text-gray-300 text-[11px]">
                  <th scope="col" className="pb-3 pl-3">Order ID</th>
                  <th scope="col" className="pb-3">Instrument</th>
                  <th scope="col" className="pb-3">TF</th>
                  <th scope="col" className="pb-3">Side</th>
                  <th scope="col" className="pb-3">Entry time</th>
                  <th scope="col" className="pb-3">Exit time</th>
                  <th scope="col" className="pb-3">Entry price</th>
                  <th scope="col" className="pb-3">Exit price</th>
                  <th scope="col" className="pb-3">Outcome</th>
                  <th scope="col" className="pb-3">Realized PnL</th>
                  <th scope="col" className="pb-3">ROI</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#152035]">
                {filteredClosed.map((pos) => {
                  const isWin = (pos.realizedPnl || 0) > 0;
                  const isTarget = pos.closeReason === 'TP_HIT';
                  return (
                    <tr key={pos.id} className="hover:bg-[#121c32] transition-colors">
                      <td className="py-3 pl-3 text-gray-300">{pos.id.slice(-8)}</td>
                      <td className="py-3 font-bold text-white">{pos.symbol}</td>
                      <td className="py-3 text-gray-200 font-semibold">{pos.timeframe.toUpperCase()}</td>
                      <td className="py-3">
                        <span
                          className={`px-2 py-0.5 rounded font-bold text-[10px] ${
                            pos.side === 'BUY'
                              ? 'bg-[#00E676]/20 text-[#4ADE80]'
                              : 'bg-[#FF3366]/20 text-[#FF8099]'
                          }`}
                        >
                          {pos.side}
                        </span>
                      </td>
                      <td className="py-3 text-gray-300 whitespace-nowrap">
                        {formatTimestamp(pos.openTime)}
                      </td>
                      <td className="py-3 text-gray-300 whitespace-nowrap">
                        {formatTimestamp(pos.closeTime)}
                      </td>
                      <td className="py-3 text-gray-200">${formatPrice(pos.entryPrice)}</td>
                      <td className="py-3 text-white font-bold">
                        {pos.closePrice !== undefined ? `$${formatPrice(pos.closePrice)}` : '—'}
                      </td>
                      <td className="py-3">
                        <span
                          className={`inline-flex items-center gap-1 font-bold px-2 py-0.5 rounded text-[10px] ${
                            isTarget
                              ? 'bg-[#00E676]/20 text-[#4ADE80]'
                              : 'bg-[#FF3366]/20 text-[#FF8099]'
                          }`}
                        >
                          {isTarget ? (
                            <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
                          ) : (
                            <XCircle className="w-3 h-3" aria-hidden="true" />
                          )}
                          {isTarget ? 'TARGET HIT' : 'STOP HIT'}
                        </span>
                      </td>
                      <td className={`py-3 font-bold ${isWin ? 'text-[#4ADE80]' : 'text-[#FF8099]'}`}>
                        {formatSignedUsd(pos.realizedPnl || 0)}
                      </td>
                      <td className={`py-3 font-bold ${isWin ? 'text-[#4ADE80]' : 'text-[#FF8099]'}`}>
                        {formatSignedPercent(pos.realizedPnlPercent || 0)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};
