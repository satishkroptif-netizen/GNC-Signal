import React from 'react';
import { Instrument, Timeframe, TimeframeVerdict } from '../../types';
import {
  BarChart3,
  Globe,
  Scale,
  DollarSign,
  Gauge,
  Percent,
  CheckCircle,
} from 'lucide-react';
import { formatPrice } from '../../utils/format';

interface FactorPanelsProps {
  data: TimeframeVerdict;
  instrument: Instrument;
  activeTf: Timeframe;
}

interface PillarProps {
  title: string;
  tag: string;
  headingClass: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}

const Pillar: React.FC<PillarProps> = ({ title, tag, headingClass, icon, children }) => (
  <section className="bg-[#0b101c] p-4 rounded-xl border border-[#19253d] space-y-3">
    <div className="flex items-center justify-between gap-2 text-xs font-bold">
      <h3 className={`flex items-center gap-1.5 ${headingClass}`}>
        {icon}
        {title}
      </h3>
      <span className="font-mono text-gray-400 text-[10px] whitespace-nowrap">{tag}</span>
    </div>
    <dl className="space-y-2 text-xs font-mono">{children}</dl>
  </section>
);

const Row: React.FC<{ label: string; value: React.ReactNode; valueClass?: string }> = ({
  label,
  value,
  valueClass = 'text-white',
}) => (
  <div className="flex justify-between gap-3 text-gray-300">
    <dt>{label}</dt>
    <dd className={`font-semibold text-right break-words ${valueClass}`}>{value}</dd>
  </div>
);

export const FactorPanels: React.FC<FactorPanelsProps> = ({ data, instrument, activeTf }) => {
  const { indicators, macro, supplyDemand, sentiment } = data;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
      <Pillar
        title="1. Technical indicators"
        tag="ATR & EMAs"
        headingClass="text-[#00E5FF]"
        icon={<BarChart3 className="w-4 h-4" aria-hidden="true" />}
      >
        <Row label="10 EMA" value={`$${formatPrice(indicators.ema10)}`} />
        <Row label="30 EMA" value={`$${formatPrice(indicators.ema30)}`} />
        <Row
          label="EMA cross"
          value={indicators.ema10 > indicators.ema30 ? 'BULLISH (10 > 30)' : 'BEARISH (10 < 30)'}
          valueClass={indicators.ema10 > indicators.ema30 ? 'text-[#00E676]' : 'text-[#FF3366]'}
        />
        <Row
          label="ADX (14)"
          value={`${indicators.adx} (${indicators.adx > 25 ? 'strong trend' : 'consolidating'})`}
          valueClass="text-[#FFB800]"
        />
        <Row label="RSI (14)" value={indicators.rsi.toFixed(1)} />
        <Row label="ATR (14)" value={`$${formatPrice(indicators.atr)}`} />
        <Row label="Support" value={`$${formatPrice(indicators.supportLevel)}`} />
        <Row label="Resistance" value={`$${formatPrice(indicators.resistanceLevel)}`} />
        <Row label="1-hour trend" value={indicators.trend1h} valueClass="text-[#00E5FF]" />
      </Pillar>

      <Pillar
        title="2. Macro shifts & Fed rates"
        tag="Fixed sample inputs"
        headingClass="text-[#FFB800]"
        icon={<Globe className="w-4 h-4" aria-hidden="true" />}
      >
        <Row
          label="Fed policy stance"
          value={macro.fedPolicy}
          valueClass={macro.fedPolicy === 'HAWKISH' ? 'text-[#FF3366]' : 'text-[#00E676]'}
        />
        <Row label="Rate cycle" value={`Rate ${macro.interestRateTrend.toLowerCase()}s assumed`} />
        <Row label="Inflation pressure" value={macro.inflationPressure} valueClass="text-[#00E676]" />
        <Row label="10-year US yield" value={`${macro.yield10Y}%`} />
        <Row label="Real yield status" value={macro.realYieldStatus} valueClass="text-[#FFB800]" />
      </Pillar>

      <Pillar
        title="3. Supply & demand"
        tag="Order flow (sample)"
        headingClass="text-[#00E676]"
        icon={<Scale className="w-4 h-4" aria-hidden="true" />}
      >
        <Row label="Bid/ask volume ratio" value={`${supplyDemand.orderImbalanceRatio}x`} />
        <Row
          label="Institutional flow"
          value={supplyDemand.institutionalFlow}
          valueClass={
            supplyDemand.institutionalFlow === 'ACCUMULATION' ? 'text-[#00E676]' : 'text-[#FF3366]'
          }
        />
        <Row
          label="24h volume delta"
          value={`$${(supplyDemand.volumeDelta24h / 1_000_000).toFixed(1)}M`}
        />
        <Row label="Order depth score" value={`${supplyDemand.marketDepthScore}/100`} valueClass="text-[#00E5FF]" />
      </Pillar>

      <Pillar
        title="4. US Dollar strength (DXY)"
        tag="Manual input"
        headingClass="text-[#A78BFA]"
        icon={<DollarSign className="w-4 h-4" aria-hidden="true" />}
      >
        <Row label="DXY value" value={macro.dxyValue.toFixed(1)} />
        <Row
          label="Dollar momentum"
          value={macro.dxyStrength}
          valueClass={macro.dxyStrength === 'WEAKENING' ? 'text-[#00E676]' : 'text-[#FF3366]'}
        />
        <Row
          label="Impact"
          value={
            instrument.category === 'metal'
              ? 'High sensitivity (gold and silver)'
              : 'Liquidity driver for crypto'
          }
          valueClass="text-gray-200"
        />
      </Pillar>

      <Pillar
        title="5. Sentiment & speculation"
        tag="Fear & Greed"
        headingClass="text-[#FF3366]"
        icon={<Gauge className="w-4 h-4" aria-hidden="true" />}
      >
        <Row
          label="Fear & Greed index"
          value={`${sentiment.fearAndGreedIndex} (${sentiment.fearAndGreedClassification})`}
          valueClass="text-[#FFB800]"
        />
        <Row
          label="Funding rate (sample)"
          value={`${sentiment.fundingRate >= 0 ? '+' : ''}${sentiment.fundingRate.toFixed(3)}%`}
        />
        <Row label="Crowd positioning" value={sentiment.crowdBias} valueClass="text-[#00E5FF]" />
        <Row label="Speculation score" value={`${sentiment.speculationScore}/100`} />
      </Pillar>

      <Pillar
        title="6. Rates & opportunity cost"
        tag="Sample assumptions"
        headingClass="text-[#00E5FF]"
        icon={<Percent className="w-4 h-4" aria-hidden="true" />}
      >
        <Row
          label="Cost of holding bullion"
          value={macro.opportunityCostLevel.replace(/_/g, ' ')}
          valueClass="text-[#00E676]"
        />
        <Row label="Central bank demand" value="Assumed high" valueClass="text-[#FFB800]" />
        <Row label="Fiat debasement view" value="Assumed structural hedge" valueClass="text-[#00E676]" />
      </Pillar>

      <section
        className="md:col-span-2 lg:col-span-3 p-4 rounded-xl bg-[#090e18] border border-[#1c2940]"
        aria-labelledby="conviction-factors-heading"
      >
        <h3
          id="conviction-factors-heading"
          className="text-xs font-bold uppercase tracking-wider text-gray-300 mb-2 font-mono"
        >
          Conviction factors ({activeTf.toUpperCase()})
        </h3>
        <ul className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
          {data.reasons.map((reason, index) => (
            <li key={index} className="flex items-start gap-2 text-gray-300">
              <CheckCircle
                className="w-3.5 h-3.5 text-[#00E676] shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <span>{reason}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
};
