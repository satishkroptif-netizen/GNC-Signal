import React, { useState, useEffect, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { Timeframe, SignalVerdict } from '../types';
import { generateVerdictForInstrument } from '../services/indicators';
import { fetchLiveNews, INITIAL_NEWS } from '../services/newsApi';
import { 
  TrendingUp, 
  TrendingDown, 
  Minus, 
  ShieldAlert, 
  Target, 
  Zap, 
  Lock, 
  Unlock, 
  Activity, 
  Globe, 
  Gauge, 
  Scale, 
  DollarSign, 
  Percent, 
  BarChart3, 
  Newspaper, 
  Crown, 
  RefreshCw,
  Sliders,
  CheckCircle,
  HelpCircle,
  ChevronRight
} from 'lucide-react';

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
    setActiveTimeframe
  } = useApp();

  const [news, setNews] = useState(INITIAL_NEWS);
  const [dxyInput, setDxyInput] = useState<number>(104.2);

  const activeTf = activeTimeframe;
  const setActiveTf = setActiveTimeframe;

  // Check if current instrument verdict is accessible under the 2-verdict rule
  const isAccessible = canAccessVerdict(selectedInstrument.symbol);

  // Mark as viewed when opened if accessible
  useEffect(() => {
    if (isAccessible) {
      markVerdictAsViewed(selectedInstrument.symbol);
    }
  }, [selectedInstrument.symbol, isAccessible, markVerdictAsViewed]);

  useEffect(() => {
    fetchLiveNews().then(setNews);
  }, []);

  const verdictData = useMemo(() => {
    return generateVerdictForInstrument(selectedInstrument, fearAndGreed.value, dxyInput);
  }, [selectedInstrument, fearAndGreed.value, dxyInput]);

  const activeTfData = verdictData.timeframes[activeTf];
  const isVip = user?.memberTier === 'vip';
  const freeRemaining = Math.max(0, maxFreeVerdicts - viewedVerdictSymbols.length);

  return (
    <div className="space-y-6 max-w-[1720px] mx-auto pb-12">
      
      {/* Top Header & Instrument Switcher */}
      <div className="bg-[#0e1627] border border-[#1e2d47] rounded-2xl p-5 shadow-xl flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-[#2962FF] to-[#00E5FF] p-0.5 shadow-lg shadow-[#2962FF]/20">
            <div className="w-full h-full bg-[#0b101c] rounded-[10px] flex items-center justify-center">
              <Activity className="w-6 h-6 text-[#00E5FF]" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-extrabold text-white tracking-tight">
                Quantitative Verdict Terminal
              </h1>
              <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-[#2962FF]/20 border border-[#2962FF]/40 text-[#2962FF] font-semibold">
                6-FACTOR ENGINE
              </span>
            </div>
          </div>
        </div>

        {/* Free Verdict Quota / VIP Status Bar */}
        <div className="flex items-center gap-3 bg-[#131d31] px-4 py-2 rounded-xl border border-[#233555]">
          <div className="text-right">
            <div className="text-xs font-semibold text-gray-300 flex items-center justify-end gap-1.5">
              <span>Access Level:</span>
              <strong className={isVip ? 'text-[#FFB800]' : 'text-gray-200'}>
                {isVip ? 'VIP UNLIMITED' : 'FREE TIER (2 VERDICTS)'}
              </strong>
            </div>
            <div className="text-[11px] text-gray-400 font-mono">
              {isVip ? (
                <span className="text-[#00E676]">All Crypto & Metals Unlocked</span>
              ) : (
                <span>Used: <strong>{viewedVerdictSymbols.length}</strong> / <strong>{maxFreeVerdicts}</strong> free views</span>
              )}
            </div>
          </div>

          {!isVip && (
            <button
              onClick={toggleVipStatus}
              className="bg-gradient-to-r from-[#FFB800] to-[#FF9100] text-black font-bold text-xs px-3 py-1.5 rounded-lg shadow-md hover:brightness-110 flex items-center gap-1.5 transition-all"
            >
              <Crown className="w-3.5 h-3.5" />
              <span>Unlock VIP Pass</span>
            </button>
          )}

          <button
            onClick={resetVerdictAccessCounter}
            title="Reset free verdict credits"
            className="p-1.5 text-gray-400 hover:text-white bg-[#19243b] rounded-lg border border-[#293c60]"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Quick Select Asset Pills */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
        <span className="text-xs text-gray-400 font-semibold uppercase tracking-wider shrink-0 mr-1">
          Select Asset:
        </span>
        {instruments.map(inst => {
          const isSelected = inst.symbol === selectedInstrument.symbol;
          const isAlreadyViewed = viewedVerdictSymbols.includes(inst.symbol);
          return (
            <button
              key={inst.symbol}
              onClick={() => setSelectedInstrument(inst)}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold font-mono transition-all shrink-0 ${
                isSelected
                  ? 'bg-[#2962FF] text-white shadow-lg shadow-[#2962FF]/30 border border-[#487aff]'
                  : 'bg-[#101726] hover:bg-[#18233a] text-gray-300 border border-[#1f2d45]'
              }`}
            >
              <span className={`w-2 h-2 rounded-full ${inst.category === 'metal' ? 'bg-[#FFB800]' : 'bg-[#00E5FF]'}`} />
              <span>{inst.symbol}</span>
              {inst.category === 'metal' && (
                <span className="text-[9px] bg-[#FFB800]/20 text-[#FFB800] px-1 rounded">
                  METAL
                </span>
              )}
              {!isVip && isAlreadyViewed && (
                <CheckCircle className="w-3 h-3 text-[#00E676]" />
              )}
            </button>
          );
        })}
      </div>

      {/* PAYWALL / BARRED VIEW ENFORCEMENT */}
      {!isAccessible ? (
        <div className="bg-[#101728] border-2 border-[#FF3366]/40 rounded-3xl p-8 sm:p-12 text-center max-w-2xl mx-auto shadow-2xl relative overflow-hidden backdrop-blur-xl">
          <div className="absolute top-0 right-0 left-0 h-1 bg-gradient-to-r from-transparent via-[#FF3366] to-transparent" />
          <div className="w-16 h-16 rounded-2xl bg-[#FF3366]/20 border border-[#FF3366]/40 flex items-center justify-center mx-auto mb-4 text-[#FF3366] shadow-[0_0_30px_rgba(255,51,102,0.3)]">
            <Lock className="w-8 h-8 animate-pulse" />
          </div>

          <h2 className="text-2xl font-black text-white tracking-tight mb-2">
            Free Verdict Quota Reached
          </h2>
          <p className="text-gray-300 text-sm max-w-md mx-auto mb-6 leading-relaxed">
            You have viewed your <span className="text-[#FFB800] font-bold">2 free verdicts</span> for this session. To maintain institutional prediction accuracy and continuous algorithmic feeds, please sign in or activate full VIP terminal access.
          </p>

          <div className="bg-[#0b101c] p-4 rounded-xl border border-[#1d2b45] text-left text-xs mb-6 max-w-md mx-auto space-y-2">
            <div className="flex items-center gap-2 text-gray-300">
              <CheckCircle className="w-4 h-4 text-[#00E676] shrink-0" />
              <span>Unlimited Crypto & Metal multi-timeframe predictions</span>
            </div>
            <div className="flex items-center gap-2 text-gray-300">
              <CheckCircle className="w-4 h-4 text-[#00E676] shrink-0" />
              <span>Dynamic ATR Stop Loss & Take Profit targets</span>
            </div>
            <div className="flex items-center gap-2 text-gray-300">
              <CheckCircle className="w-4 h-4 text-[#00E676] shrink-0" />
              <span>Inbuilt automated trading bot execution engine</span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              onClick={toggleVipStatus}
              className="w-full sm:w-auto bg-gradient-to-r from-[#FFB800] to-[#FF9100] text-black font-extrabold text-sm px-6 py-3 rounded-xl shadow-lg shadow-[#FFB800]/25 hover:brightness-110 transition-all flex items-center justify-center gap-2"
            >
              <Crown className="w-4 h-4" />
              <span>Activate VIP Pass (Instant Access)</span>
            </button>

            <button
              onClick={() => setActiveTab('signup')}
              className="w-full sm:w-auto bg-[#2962FF] hover:bg-[#1f4cdb] text-white font-bold text-sm px-6 py-3 rounded-xl shadow-lg shadow-[#2962FF]/25 transition-all flex items-center justify-center gap-2"
            >
              <span>Signup with OTP</span>
              <ChevronRight className="w-4 h-4" />
            </button>

            <button
              onClick={resetVerdictAccessCounter}
              className="w-full sm:w-auto bg-[#18233a] hover:bg-[#202f4e] text-gray-300 text-xs px-4 py-3 rounded-xl border border-[#2b3e63] transition-all"
            >
              Reset 2 Free Credits
            </button>
          </div>
        </div>
      ) : (
        /* ACTIVE VERDICT TERMINAL VIEW */
        <div className="space-y-6">

          {/* Timeframe Verdict Grid (15m, 1h, 4h, 1d) */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
            {(['15m', '1h', '4h', '1d'] as Timeframe[]).map(tf => {
              const item = verdictData.timeframes[tf];
              const isBuy = item.verdict === 'BUY';
              const isSell = item.verdict === 'SELL';
              const isSelectedTf = activeTf === tf;

              return (
                <div
                  key={tf}
                  onClick={() => setActiveTf(tf)}
                  className={`bg-[#0e1626] rounded-2xl p-5 border transition-all cursor-pointer relative overflow-hidden ${
                    isSelectedTf 
                      ? 'border-[#2962FF] shadow-[0_0_20px_rgba(41,98,255,0.25)] bg-[#121c32]' 
                      : 'border-[#1b263b] hover:border-[#2b3c5c]'
                  }`}
                >
                  {/* Top Bar of TF card */}
                  <div className="flex items-center justify-between mb-3">
                    <span className="font-mono text-xs font-bold text-gray-400 uppercase tracking-wider">
                      {tf === '15m' ? '15M Scalp' : tf === '1h' ? '1H Intraday' : tf === '4h' ? '4H Swing' : '1D Macro'}
                    </span>
                    <span className={`text-xs font-mono font-bold px-2 py-0.5 rounded-full ${
                      item.confidence >= 75 ? 'bg-[#00E676]/20 text-[#00E676]' : 'bg-[#FFB800]/20 text-[#FFB800]'
                    }`}>
                      {item.confidence}% Conviction
                    </span>
                  </div>

                  {/* Verdict Badge */}
                  <div className="flex items-center gap-3 mb-4">
                    <div className={`p-2.5 rounded-xl ${
                      isBuy ? 'bg-[#00E676]/20 text-[#00E676]' : isSell ? 'bg-[#FF3366]/20 text-[#FF3366]' : 'bg-yellow-500/20 text-yellow-400'
                    }`}>
                      {isBuy ? <TrendingUp className="w-6 h-6" /> : isSell ? <TrendingDown className="w-6 h-6" /> : <Minus className="w-6 h-6" />}
                    </div>
                    <div>
                      <div className={`text-xl font-extrabold font-mono tracking-tight ${
                        isBuy ? 'text-[#00E676]' : isSell ? 'text-[#FF3366]' : 'text-yellow-400'
                      }`}>
                        {item.verdict}
                      </div>
                      <div className="text-[11px] text-gray-400">
                        R:R <strong>1:{item.riskRewardRatio}</strong> | 1H: {item.indicators.trend1h}
                      </div>
                    </div>
                  </div>

                  {/* Stop Loss & Take Profit targets - Only shown when NOT NEUTRAL */}
                  {item.verdict === 'NEUTRAL' ? (
                    <div className="bg-[#090e18] p-3 rounded-xl border border-yellow-500/30 text-xs font-mono text-center text-yellow-400/90 mb-4">
                      <div className="font-bold flex items-center justify-center gap-1.5 text-yellow-400">
                        <span className="w-1.5 h-1.5 rounded-full bg-yellow-400" />
                        <span>STAND ASIDE</span>
                      </div>
                      <div className="text-[10px] text-gray-400 mt-1">No Active Trade Setup (Range-Bound)</div>
                    </div>
                  ) : (
                    <div className="space-y-2 bg-[#090e18] p-3 rounded-xl border border-[#19253c] text-xs font-mono mb-4">
                      <div className="flex justify-between items-center">
                        <span className="text-gray-400">Entry:</span>
                        <span className="text-white font-bold">${item.entryPrice.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between items-center text-[#00E676]">
                        <span className="flex items-center gap-1 font-semibold">
                          <Target className="w-3.5 h-3.5" /> TP Target:
                        </span>
                        <span className="font-bold">${item.takeProfit1.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between items-center text-[#FF3366]">
                        <span className="flex items-center gap-1 font-semibold">
                          <ShieldAlert className="w-3.5 h-3.5" /> ATR Stop Loss:
                        </span>
                        <span className="font-bold">${item.stopLoss.toFixed(2)}</span>
                      </div>
                    </div>
                  )}

                  {/* Bot Trigger Button */}
                  <button
                    disabled={item.verdict === 'NEUTRAL'}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (item.verdict !== 'NEUTRAL') {
                        triggerBotTrade(selectedInstrument.symbol, tf, item.verdict, item.stopLoss, item.takeProfit1);
                      }
                    }}
                    className={`w-full text-xs font-semibold py-2 rounded-xl transition-all flex items-center justify-center gap-1.5 ${
                      item.verdict === 'NEUTRAL'
                        ? 'bg-[#101726] text-gray-500 border border-[#1b2538] cursor-not-allowed'
                        : 'bg-[#16223b] hover:bg-[#203052] border border-[#263a61] hover:border-[#2962FF] text-white'
                    }`}
                  >
                    <Zap className={`w-3.5 h-3.5 ${item.verdict === 'NEUTRAL' ? 'text-gray-500' : 'text-[#FFB800]'}`} />
                    <span>{item.verdict === 'NEUTRAL' ? 'Neutral — Stand Aside' : 'Execute on Bot'}</span>
                  </button>
                </div>
              );
            })}
          </div>

          {/* Deep Multi-Factor Quantitative Breakdown */}
          <div className="bg-[#0e1627] rounded-2xl border border-[#1d2d47] p-6 shadow-xl">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-6 pb-4 border-b border-[#1b2a43]">
              <div>
                <h2 className="text-lg font-extrabold text-white flex items-center gap-2">
                  <Sliders className="w-5 h-5 text-[#00E5FF]" />
                  <span>Comprehensive Analysis Model: {selectedInstrument.name} ({activeTf.toUpperCase()})</span>
                </h2>
                <p className="text-xs text-gray-400 mt-0.5">
                  Institutional multi-variable breakdown: technicals, macro liquidity, DXY index, order book flow, and sentiment
                </p>
              </div>

              {/* DXY Live Tester / Slider */}
              <div className="flex items-center gap-2 bg-[#121c32] px-3 py-1.5 rounded-xl border border-[#21314f] text-xs">
                <span className="text-gray-400 font-mono">DXY Simulation:</span>
                <input
                  type="range"
                  min="100"
                  max="108"
                  step="0.1"
                  value={dxyInput}
                  onChange={e => setDxyInput(parseFloat(e.target.value))}
                  className="w-24 accent-[#2962FF] cursor-pointer"
                />
                <span className="font-mono font-bold text-white">{dxyInput}</span>
              </div>
            </div>

            {/* 6 Factor Pillars Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              
              {/* Pillar 1: Technical Indicators */}
              <div className="bg-[#0b101c] p-4 rounded-xl border border-[#19253d] space-y-3">
                <div className="flex items-center justify-between text-xs font-bold text-[#00E5FF]">
                  <span className="flex items-center gap-1.5">
                    <BarChart3 className="w-4 h-4" /> 1. Technical Indicators
                  </span>
                  <span className="font-mono text-gray-400">ATR & EMAs</span>
                </div>
                
                <div className="space-y-2 text-xs font-mono">
                  <div className="flex justify-between text-gray-300">
                    <span>10 EMA:</span>
                    <span className="font-semibold text-white">${activeTfData.indicators.ema10.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-gray-300">
                    <span>30 EMA:</span>
                    <span className="font-semibold text-white">${activeTfData.indicators.ema30.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-gray-300">
                    <span>EMA Trend Cross:</span>
                    <span className={`font-bold ${activeTfData.indicators.ema10 > activeTfData.indicators.ema30 ? 'text-[#00E676]' : 'text-[#FF3366]'}`}>
                      {activeTfData.indicators.ema10 > activeTfData.indicators.ema30 ? 'BULLISH (10 > 30)' : 'BEARISH (10 < 30)'}
                    </span>
                  </div>
                  <div className="flex justify-between text-gray-300">
                    <span>ADX (14) Strength:</span>
                    <span className="font-semibold text-[#FFB800]">{activeTfData.indicators.adx} ({activeTfData.indicators.adx > 25 ? 'Strong Trend' : 'Consolidating'})</span>
                  </div>
                  <div className="flex justify-between text-gray-300">
                    <span>ATR (14 Volatility):</span>
                    <span className="font-semibold text-white">${activeTfData.indicators.atr.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-gray-300">
                    <span>1-Hour Base Trend:</span>
                    <span className="font-bold text-[#00E5FF]">{activeTfData.indicators.trend1h}</span>
                  </div>
                </div>
              </div>

              {/* Pillar 2: Macroeconomic Shifts & Interest Rates */}
              <div className="bg-[#0b101c] p-4 rounded-xl border border-[#19253d] space-y-3">
                <div className="flex items-center justify-between text-xs font-bold text-[#FFB800]">
                  <span className="flex items-center gap-1.5">
                    <Globe className="w-4 h-4" /> 2. Macro Shifts & Fed Rates
                  </span>
                  <span className="font-mono text-gray-400">FOMC / CPI</span>
                </div>

                <div className="space-y-2 text-xs font-mono">
                  <div className="flex justify-between text-gray-300">
                    <span>Fed Policy Stance:</span>
                    <span className="font-bold text-[#00E676]">{activeTfData.macro.fedPolicy}</span>
                  </div>
                  <div className="flex justify-between text-gray-300">
                    <span>Interest Rate Cycle:</span>
                    <span className="font-bold text-white">RATE {activeTfData.macro.interestRateTrend}S ACTIVE</span>
                  </div>
                  <div className="flex justify-between text-gray-300">
                    <span>Inflation Pressure:</span>
                    <span className="font-semibold text-[#00E676]">{activeTfData.macro.inflationPressure}</span>
                  </div>
                  <div className="flex justify-between text-gray-300">
                    <span>10-Yr US Treasury Yield:</span>
                    <span className="font-semibold text-white">{activeTfData.macro.yield10Y}%</span>
                  </div>
                  <div className="flex justify-between text-gray-300">
                    <span>Real Yield Status:</span>
                    <span className="font-semibold text-[#FFB800]">{activeTfData.macro.realYieldStatus}</span>
                  </div>
                </div>
              </div>

              {/* Pillar 3: Supply & Demand Dynamics */}
              <div className="bg-[#0b101c] p-4 rounded-xl border border-[#19253d] space-y-3">
                <div className="flex items-center justify-between text-xs font-bold text-[#00E676]">
                  <span className="flex items-center gap-1.5">
                    <Scale className="w-4 h-4" /> 3. Supply & Demand Dynamics
                  </span>
                  <span className="font-mono text-gray-400">Order Flow</span>
                </div>

                <div className="space-y-2 text-xs font-mono">
                  <div className="flex justify-between text-gray-300">
                    <span>Bid/Ask Volume Ratio:</span>
                    <span className="font-bold text-white">{activeTfData.supplyDemand.orderImbalanceRatio}x</span>
                  </div>
                  <div className="flex justify-between text-gray-300">
                    <span>Institutional Flow:</span>
                    <span className={`font-bold ${activeTfData.supplyDemand.institutionalFlow === 'ACCUMULATION' ? 'text-[#00E676]' : 'text-[#FF3366]'}`}>
                      {activeTfData.supplyDemand.institutionalFlow}
                    </span>
                  </div>
                  <div className="flex justify-between text-gray-300">
                    <span>24h Volume Delta:</span>
                    <span className="font-semibold text-gray-200">
                      ${(activeTfData.supplyDemand.volumeDelta24h / 1000000).toFixed(1)}M USD
                    </span>
                  </div>
                  <div className="flex justify-between text-gray-300">
                    <span>Order Depth Strength:</span>
                    <span className="font-semibold text-[#00E5FF]">{activeTfData.supplyDemand.marketDepthScore}/100</span>
                  </div>
                </div>
              </div>

              {/* Pillar 4: U.S. Dollar Strength (DXY) */}
              <div className="bg-[#0b101c] p-4 rounded-xl border border-[#19253d] space-y-3">
                <div className="flex items-center justify-between text-xs font-bold text-[#7C4DFF]">
                  <span className="flex items-center gap-1.5">
                    <DollarSign className="w-4 h-4" /> 4. U.S. Dollar Strength (DXY)
                  </span>
                  <span className="font-mono text-gray-400">Inverse Beta</span>
                </div>

                <div className="space-y-2 text-xs font-mono">
                  <div className="flex justify-between text-gray-300">
                    <span>DXY Benchmark Index:</span>
                    <span className="font-bold text-white">{activeTfData.macro.dxyValue.toFixed(1)}</span>
                  </div>
                  <div className="flex justify-between text-gray-300">
                    <span>Dollar Momentum:</span>
                    <span className={`font-bold ${activeTfData.macro.dxyStrength === 'WEAKENING' ? 'text-[#00E676]' : 'text-[#FF3366]'}`}>
                      {activeTfData.macro.dxyStrength}
                    </span>
                  </div>
                  <div className="flex justify-between text-gray-300">
                    <span>Impact on Bullion/Crypto:</span>
                    <span className="font-semibold text-[#00E676]">
                      {selectedInstrument.category === 'metal' ? 'High Sensitivity (Bullish Gold)' : 'Liquidity Tailwinds'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Pillar 5: Market Sentiment & Speculation */}
              <div className="bg-[#0b101c] p-4 rounded-xl border border-[#19253d] space-y-3">
                <div className="flex items-center justify-between text-xs font-bold text-[#FF3366]">
                  <span className="flex items-center gap-1.5">
                    <Gauge className="w-4 h-4" /> 5. Sentiment & Speculation
                  </span>
                  <span className="font-mono text-gray-400">Fear & Greed</span>
                </div>

                <div className="space-y-2 text-xs font-mono">
                  <div className="flex justify-between text-gray-300">
                    <span>Fear & Greed Index:</span>
                    <span className="font-bold text-[#FFB800]">
                      {activeTfData.sentiment.fearAndGreedIndex} ({activeTfData.sentiment.fearAndGreedClassification})
                    </span>
                  </div>
                  <div className="flex justify-between text-gray-300">
                    <span>Funding Rate (8h):</span>
                    <span className="font-semibold text-white">+{activeTfData.sentiment.fundingRate}%</span>
                  </div>
                  <div className="flex justify-between text-gray-300">
                    <span>Crowd Positioning:</span>
                    <span className="font-semibold text-[#00E5FF]">{activeTfData.sentiment.crowdBias}</span>
                  </div>
                </div>
              </div>

              {/* Pillar 6: Interest Rates & Opportunity Cost */}
              <div className="bg-[#0b101c] p-4 rounded-xl border border-[#19253d] space-y-3">
                <div className="flex items-center justify-between text-xs font-bold text-[#00E5FF]">
                  <span className="flex items-center gap-1.5">
                    <Percent className="w-4 h-4" /> 6. Rates & Opportunity Cost
                  </span>
                  <span className="font-mono text-gray-400">Cost of Carry</span>
                </div>

                <div className="space-y-2 text-xs font-mono">
                  <div className="flex justify-between text-gray-300">
                    <span>Cost of Holding Bullion:</span>
                    <span className="font-semibold text-[#00E676]">{activeTfData.macro.opportunityCostLevel}</span>
                  </div>
                  <div className="flex justify-between text-gray-300">
                    <span>Central Bank Accumulation:</span>
                    <span className="font-bold text-[#FFB800]">RECORD HIGH NET BUYING</span>
                  </div>
                  <div className="flex justify-between text-gray-300">
                    <span>Fiat Currency Debasement:</span>
                    <span className="font-semibold text-[#00E676]">STRUCTURAL HEDGE</span>
                  </div>
                </div>
              </div>

            </div>

            {/* Algorithmic Reasons List */}
            <div className="mt-6 p-4 rounded-xl bg-[#090e18] border border-[#1c2940]">
              <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-2 font-mono">
                Algorithmic Conviction Factors ({activeTf.toUpperCase()}):
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
                {activeTfData.reasons.map((r, i) => (
                  <div key={i} className="flex items-start gap-2 text-gray-300">
                    <span className="text-[#00E676] font-bold">✓</span>
                    <span>{r}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Live News from World Monitor (Requirement 5) */}
          <div className="bg-[#0e1627] rounded-2xl border border-[#1d2d47] p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#1b2a43]">
              <div className="flex items-center gap-2">
                <Newspaper className="w-5 h-5 text-[#FFB800]" />
                <h3 className="text-base font-extrabold text-white">
                  Live Market News & World Monitor Intelligence
                </h3>
              </div>
              <span className="text-[11px] font-mono text-gray-400 flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-[#00E676] animate-ping" /> Real-time feed
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {news.map(item => (
                <div
                  key={item.id}
                  className="bg-[#0b101c] p-4 rounded-xl border border-[#19253d] hover:border-[#2a3c5e] transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="text-[10px] font-mono font-bold text-gray-400">
                        {item.source} • {item.timestamp}
                      </span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded font-mono ${
                        item.sentiment === 'BULLISH'
                          ? 'bg-[#00E676]/20 text-[#00E676]'
                          : item.sentiment === 'BEARISH'
                          ? 'bg-[#FF3366]/20 text-[#FF3366]'
                          : item.sentiment === 'MACRO_ALERT'
                          ? 'bg-[#FFB800]/20 text-[#FFB800]'
                          : 'bg-gray-700 text-gray-300'
                      }`}>
                        {item.sentiment}
                      </span>
                    </div>
                    <h4 className="text-sm font-bold text-white mb-2 leading-snug">
                      {item.title}
                    </h4>
                    <p className="text-xs text-gray-400 leading-relaxed mb-3">
                      {item.summary}
                    </p>
                  </div>
                  <div className="text-[11px] font-mono text-[#00E5FF] pt-2 border-t border-[#162136]">
                    Asset: {item.relatedAsset}
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      )}

    </div>
  );
};
