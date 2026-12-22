import React, { useEffect, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { Timeframe, TimeframeVerdict } from '../types';
import { useVerdict } from '../hooks/useVerdict';
import { getSampleNews } from '../services/newsApi';
import { VerdictCard } from './verdict/VerdictCard';
import { FactorPanels } from './verdict/FactorPanels';
import { NewsPanel } from './verdict/NewsPanel';
import { Paywall } from './verdict/Paywall';
import { Activity, Crown, RefreshCw, Sliders, CheckCircle } from 'lucide-react';

const TIMEFRAMES: Timeframe[] = ['15m', '1h', '4h', '1d'];

export const VerdictTerminal: React.FC = () => {
  const {
    selectedInstrument,
    setSelectedInstrument,
    instruments,
    fearAndGreed,
    user,
    canAccessVerdict,
    markVerdictAsViewed,
    viewedVerdictSymbols,
    maxFreeVerdicts,
    resetVerdictAccessCounter,
    toggleVipStatus,
    triggerBotTrade,
    setActiveTab,
    activeTimeframe,
    setActiveTimeframe,
    dxyInput,
    setDxyInput,
  } = useApp();

  const news = useMemo(() => getSampleNews(), []);
  const activeTf = activeTimeframe;
  const { verdict: verdictData, candleSummary, liveTimeframes } = useVerdict(
    selectedInstrument,
    fearAndGreed.value,
    dxyInput
  );

  const isAccessible = canAccessVerdict(selectedInstrument.symbol);

  useEffect(() => {
    if (isAccessible) {
      markVerdictAsViewed(selectedInstrument.symbol);
    }
  }, [selectedInstrument.symbol, isAccessible, markVerdictAsViewed]);

  const activeTfData = verdictData.timeframes[activeTf];
  const isVip = user?.memberTier === 'vip';
  const freeRemaining = Math.max(0, maxFreeVerdicts - viewedVerdictSymbols.length);

  const handleExecute = (tf: Timeframe, data: TimeframeVerdict) => {
    if (data.verdict === 'NEUTRAL') return;
    triggerBotTrade(selectedInstrument.symbol, tf, data.verdict, data.stopLoss, data.takeProfit1);
  };

  const candleSummaryText =
    candleSummary === 'live'
      ? 'Live Binance candles (all timeframes)'
      : candleSummary === 'mixed'
      ? `Mixed candles: ${liveTimeframes} of 4 timeframes live, others simulated`
      : candleSummary === 'loading'
      ? 'Loading candles…'
      : 'Simulated candles (live candle feed unavailable)';

  return (
    <div className="space-y-6 max-w-[1720px] mx-auto pb-12">
      {/* Header and access status */}
      <div className="bg-[#0e1627] border border-[#1e2d47] rounded-2xl p-5 shadow-xl flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-[#2962FF] to-[#00E5FF] p-0.5">
            <div className="w-full h-full bg-[#0b101c] rounded-[10px] flex items-center justify-center">
              <Activity className="w-6 h-6 text-[#00E5FF]" aria-hidden="true" />
            </div>
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-extrabold text-white tracking-tight">
                Quantitative Verdict Terminal
              </h1>
              <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-[#2962FF]/20 border border-[#2962FF]/40 text-[#9DB8FF] font-semibold">
                6-FACTOR ENGINE
              </span>
            </div>
            <p className="text-xs text-gray-300 mt-0.5">
              Educational analysis. Not investment advice. Some inputs are sample data.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 bg-[#131d31] px-4 py-2.5 rounded-xl border border-[#233555]">
          <div>
            <div className="text-xs font-semibold text-gray-200 flex items-center gap-1.5">
              <span>Access level:</span>
              <strong className={isVip ? 'text-[#FFB800]' : 'text-white'}>
                {isVip ? 'VIP (demo, unlimited)' : 'Free tier'}
              </strong>
            </div>
            <div className="text-[11px] text-gray-300 font-mono">
              {isVip ? (
                <span className="text-[#00E676]">All crypto and metals unlocked</span>
              ) : (
                <span>
                  {freeRemaining} of {maxFreeVerdicts} free verdict views left
                </span>
              )}
            </div>
          </div>

          {!isVip && (
            <button
              type="button"
              onClick={toggleVipStatus}
              className="bg-gradient-to-r from-[#FFB800] to-[#FF9100] text-black font-bold text-xs px-3 py-2 rounded-lg shadow-md hover:brightness-110 flex items-center gap-1.5 transition-all"
            >
              <Crown className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Demo VIP pass</span>
            </button>
          )}

          <button
            type="button"
            onClick={resetVerdictAccessCounter}
            aria-label="Demo: reset free verdict counter"
            title="Demo: reset free verdict counter"
            className="p-2 text-gray-300 hover:text-white bg-[#19243b] rounded-lg border border-[#293c60]"
          >
            <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Instrument selector */}
      <div
        className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1"
        role="group"
        aria-label="Select instrument"
      >
        <span className="text-xs text-gray-300 font-semibold uppercase tracking-wider shrink-0 mr-1">
          Select asset:
        </span>
        {instruments.map((inst) => {
          const isSelected = inst.symbol === selectedInstrument.symbol;
          const isAlreadyViewed = viewedVerdictSymbols.includes(inst.symbol);
          return (
            <button
              type="button"
              key={inst.symbol}
              onClick={() => setSelectedInstrument(inst)}
              aria-pressed={isSelected}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold font-mono transition-all shrink-0 ${
                isSelected
                  ? 'bg-[#2962FF] text-white shadow-lg shadow-[#2962FF]/30 border border-[#487aff]'
                  : 'bg-[#101726] hover:bg-[#18233a] text-gray-200 border border-[#1f2d45]'
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  inst.category === 'metal' ? 'bg-[#FFB800]' : 'bg-[#00E5FF]'
                }`}
                aria-hidden="true"
              />
              <span>{inst.symbol}</span>
              {inst.category === 'metal' && (
                <span className="text-[10px] bg-[#FFB800]/20 text-[#FFB800] px-1 rounded">
                  {inst.priceSource === 'derived' ? 'DERIVED' : 'METAL'}
                </span>
              )}
              {!isVip && isAlreadyViewed && (
                <CheckCircle className="w-3 h-3 text-[#4ADE80]" aria-label="Viewed" />
              )}
            </button>
          );
        })}
      </div>

      {!isAccessible ? (
        <Paywall
          onActivateVip={toggleVipStatus}
          onSignup={() => setActiveTab('signup')}
          onReset={resetVerdictAccessCounter}
        />
      ) : (
        <div className="space-y-6">
          {/* Timeframe verdict cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
            {TIMEFRAMES.map((tf) => (
              <VerdictCard
                key={tf}
                tf={tf}
                data={verdictData.timeframes[tf]}
                isSelected={activeTf === tf}
                onSelect={setActiveTimeframe}
                onExecute={handleExecute}
              />
            ))}
          </div>

          {/* Analysis model */}
          <section
            className="bg-[#0e1627] rounded-2xl border border-[#1d2d47] p-6 shadow-xl"
            aria-labelledby="analysis-heading"
          >
            <div className="flex flex-wrap items-start justify-between gap-4 mb-4 pb-4 border-b border-[#1b2a43]">
              <div>
                <h2
                  id="analysis-heading"
                  className="text-lg font-extrabold text-white flex items-center gap-2"
                >
                  <Sliders className="w-5 h-5 text-[#00E5FF]" aria-hidden="true" />
                  <span>
                    Analysis model: {selectedInstrument.name} ({activeTf.toUpperCase()})
                  </span>
                </h2>
                <p className="text-xs text-gray-300 mt-1">
                  Technicals, macro shifts, order flow, DXY, sentiment and rates.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span
                  role="status"
                  className={`text-[11px] font-mono px-2.5 py-1.5 rounded-lg border ${
                    activeTfData.klineSource === 'live'
                      ? 'bg-[#00E676]/10 border-[#00E676]/30 text-[#4ADE80]'
                      : 'bg-[#FFB800]/10 border-[#FFB800]/30 text-[#FFC94D]'
                  }`}
                >
                  {activeTfData.klineSource === 'live'
                    ? 'This timeframe: live Binance candles'
                    : 'This timeframe: simulated candles'}
                </span>

                <div className="flex items-center gap-2 bg-[#121c32] px-3 py-1.5 rounded-xl border border-[#21314f] text-xs">
                  <label htmlFor="dxy-slider" className="text-gray-200 font-mono">
                    DXY input (manual)
                  </label>
                  <input
                    id="dxy-slider"
                    type="range"
                    min="100"
                    max="108"
                    step="0.1"
                    value={dxyInput}
                    onChange={(e) => setDxyInput(parseFloat(e.target.value))}
                    aria-valuetext={`${dxyInput.toFixed(1)}`}
                    className="w-24 accent-[#2962FF] cursor-pointer"
                  />
                  <output htmlFor="dxy-slider" className="font-mono font-bold text-white min-w-[3ch]">
                    {dxyInput.toFixed(1)}
                  </output>
                </div>
              </div>
            </div>

            <div className="mb-4 rounded-xl bg-[#0b101c] border border-[#1c2940] px-4 py-3 text-[11px] text-gray-300 space-y-1">
              <p>
                <strong className="text-gray-200">Candle feed:</strong> {candleSummaryText}.
              </p>
              <p>
                <strong className="text-gray-200">Sample inputs:</strong> 10-year yield, rate cycle,
                inflation, funding rate and order flow are fixed demo values. DXY is a manual input
                shared by the chart and this panel.
              </p>
              <p>
                <strong className="text-gray-200">Fear &amp; Greed index:</strong>{' '}
                {fearAndGreed.isFallback
                  ? `sample fallback value (${fearAndGreed.value}) because the live fetch failed`
                  : `live value (${fearAndGreed.value})`}
                .
              </p>
            </div>

            <FactorPanels data={activeTfData} instrument={selectedInstrument} activeTf={activeTf} />
          </section>

          <NewsPanel news={news} />
        </div>
      )}
    </div>
  );
};
