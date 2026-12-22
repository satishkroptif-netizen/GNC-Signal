import React from 'react';
import { Timeframe, TimeframeVerdict } from '../../types';
import { TrendingUp, TrendingDown, Minus, Target, ShieldAlert, Zap } from 'lucide-react';
import { formatPrice } from '../../utils/format';

const TF_LABEL: Record<Timeframe, string> = {
  '15m': '15M Scalp',
  '1h': '1H Intraday',
  '4h': '4H Swing',
  '1d': '1D Macro',
};

interface VerdictCardProps {
  tf: Timeframe;
  data: TimeframeVerdict;
  isSelected: boolean;
  onSelect: (tf: Timeframe) => void;
  onExecute: (tf: Timeframe, data: TimeframeVerdict) => void;
}

export const VerdictCard: React.FC<VerdictCardProps> = ({
  tf,
  data,
  isSelected,
  onSelect,
  onExecute,
}) => {
  const isBuy = data.verdict === 'BUY';
  const isSell = data.verdict === 'SELL';
  const isNeutral = data.verdict === 'NEUTRAL';

  const verdictColor = isBuy
    ? 'text-[#00E676]'
    : isSell
    ? 'text-[#FF3366]'
    : 'text-yellow-400';

  return (
    <article
      className={`bg-[#0e1626] rounded-2xl border transition-all relative overflow-hidden ${
        isSelected
          ? 'border-[#2962FF] shadow-[0_0_20px_rgba(41,98,255,0.25)] bg-[#121c32]'
          : 'border-[#1b263b] hover:border-[#2b3c5c]'
      }`}
    >
      <button
        type="button"
        onClick={() => onSelect(tf)}
        aria-pressed={isSelected}
        aria-label={`Show ${TF_LABEL[tf]} analysis. ${data.verdict}, ${data.confidence}% conviction.`}
        className="w-full text-left p-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00E5FF] rounded-2xl"
      >
        <div className="flex items-center justify-between mb-3 gap-2">
          <span className="font-mono text-xs font-bold text-gray-300 uppercase tracking-wider">
            {TF_LABEL[tf]}
          </span>
          <span
            className={`text-xs font-mono font-bold px-2 py-0.5 rounded-full ${
              data.confidence >= 75
                ? 'bg-[#00E676]/20 text-[#00E676]'
                : 'bg-[#FFB800]/20 text-[#FFB800]'
            }`}
          >
            {data.confidence}% conviction
          </span>
        </div>

        <div className="flex items-center gap-3 mb-4">
          <div
            className={`p-2.5 rounded-xl ${
              isBuy
                ? 'bg-[#00E676]/20 text-[#00E676]'
                : isSell
                ? 'bg-[#FF3366]/20 text-[#FF3366]'
                : 'bg-yellow-500/20 text-yellow-400'
            }`}
          >
            {isBuy ? (
              <TrendingUp className="w-6 h-6" aria-hidden="true" />
            ) : isSell ? (
              <TrendingDown className="w-6 h-6" aria-hidden="true" />
            ) : (
              <Minus className="w-6 h-6" aria-hidden="true" />
            )}
          </div>
          <div>
            <div className={`text-xl font-extrabold font-mono tracking-tight ${verdictColor}`}>
              {data.verdict}
            </div>
            <div className="text-[11px] text-gray-300">
              {isNeutral ? 'No active setup' : `R:R 1:${data.riskRewardRatio}`} · 1H trend: {data.indicators.trend1h}
            </div>
          </div>
        </div>

        {isNeutral ? (
          <div className="bg-[#090e18] p-3 rounded-xl border border-yellow-500/30 text-xs font-mono text-center text-yellow-400 mb-4">
            <div className="font-bold flex items-center justify-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-yellow-400" aria-hidden="true" />
              <span>STAND ASIDE</span>
            </div>
            <div className="text-[11px] text-gray-300 mt-1">No active trade setup (range-bound)</div>
          </div>
        ) : (
          <dl className="space-y-2 bg-[#090e18] p-3 rounded-xl border border-[#19253c] text-xs font-mono mb-4">
            <div className="flex justify-between items-center gap-2">
              <dt className="text-gray-300">Entry</dt>
              <dd className="text-white font-bold">${formatPrice(data.entryPrice)}</dd>
            </div>
            <div className="flex justify-between items-center gap-2 text-[#00E676]">
              <dt className="flex items-center gap-1 font-semibold">
                <Target className="w-3.5 h-3.5" aria-hidden="true" /> Take profit
              </dt>
              <dd className="font-bold">${formatPrice(data.takeProfit1)}</dd>
            </div>
            <div className="flex justify-between items-center gap-2 text-[#FF3366]">
              <dt className="flex items-center gap-1 font-semibold">
                <ShieldAlert className="w-3.5 h-3.5" aria-hidden="true" /> Stop loss
              </dt>
              <dd className="font-bold">${formatPrice(data.stopLoss)}</dd>
            </div>
          </dl>
        )}
      </button>

      <div className="px-5 pb-5">
        <button
          type="button"
          disabled={isNeutral}
          onClick={() => onExecute(tf, data)}
          className={`w-full text-xs font-semibold py-2 rounded-xl transition-all flex items-center justify-center gap-1.5 ${
            isNeutral
              ? 'bg-[#101726] text-gray-400 border border-[#1b2538] cursor-not-allowed'
              : 'bg-[#16223b] hover:bg-[#203052] border border-[#263a61] hover:border-[#2962FF] text-white'
          }`}
        >
          <Zap
            className={`w-3.5 h-3.5 ${isNeutral ? 'text-gray-400' : 'text-[#FFB800]'}`}
            aria-hidden="true"
          />
          <span>{isNeutral ? 'Neutral — stand aside' : 'Execute simulated trade on bot'}</span>
        </button>
        <p className="mt-2 text-[11px] text-center text-gray-400">
          {data.klineSource === 'live' ? 'Live Binance candles' : 'Simulated candles'}
        </p>
      </div>
    </article>
  );
};
