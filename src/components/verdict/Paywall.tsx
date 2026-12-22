import React from 'react';
import { Lock, Crown, ChevronRight, CheckCircle } from 'lucide-react';

interface PaywallProps {
  onActivateVip: () => void;
  onSignup: () => void;
  onReset: () => void;
}

export const Paywall: React.FC<PaywallProps> = ({ onActivateVip, onSignup, onReset }) => (
  <section
    className="bg-[#101728] border-2 border-[#FF3366]/40 rounded-3xl p-8 sm:p-12 text-center max-w-2xl mx-auto shadow-2xl relative overflow-hidden"
    aria-labelledby="paywall-heading"
  >
    <div className="w-16 h-16 rounded-2xl bg-[#FF3366]/20 border border-[#FF3366]/40 flex items-center justify-center mx-auto mb-4 text-[#FF3366]">
      <Lock className="w-8 h-8" aria-hidden="true" />
    </div>

    <h2 id="paywall-heading" className="text-2xl font-black text-white tracking-tight mb-2">
      Free verdict limit reached
    </h2>
    <p className="text-gray-300 text-sm max-w-md mx-auto mb-6 leading-relaxed">
      You have opened 2 free verdicts. Sign in or switch on the demo VIP pass to see all crypto and
      metal verdicts.
    </p>

    <ul className="bg-[#0b101c] p-4 rounded-xl border border-[#1d2b45] text-left text-xs mb-6 max-w-md mx-auto space-y-2">
      <li className="flex items-center gap-2 text-gray-200">
        <CheckCircle className="w-4 h-4 text-[#00E676] shrink-0" aria-hidden="true" />
        Multi-timeframe verdicts for all crypto and metals
      </li>
      <li className="flex items-center gap-2 text-gray-200">
        <CheckCircle className="w-4 h-4 text-[#00E676] shrink-0" aria-hidden="true" />
        ATR-based stop loss and take profit levels
      </li>
      <li className="flex items-center gap-2 text-gray-200">
        <CheckCircle className="w-4 h-4 text-[#00E676] shrink-0" aria-hidden="true" />
        Simulated trading bot
      </li>
    </ul>

    <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
      <button
        type="button"
        onClick={onActivateVip}
        className="w-full sm:w-auto bg-gradient-to-r from-[#FFB800] to-[#FF9100] text-black font-extrabold text-sm px-6 py-3 rounded-xl shadow-lg hover:brightness-110 transition-all flex items-center justify-center gap-2"
      >
        <Crown className="w-4 h-4" aria-hidden="true" />
        <span>Switch on demo VIP pass</span>
      </button>

      <button
        type="button"
        onClick={onSignup}
        className="w-full sm:w-auto bg-[#2962FF] hover:bg-[#1f4cdb] text-white font-bold text-sm px-6 py-3 rounded-xl shadow-lg transition-all flex items-center justify-center gap-2"
      >
        <span>Create an account</span>
        <ChevronRight className="w-4 h-4" aria-hidden="true" />
      </button>

      <button
        type="button"
        onClick={onReset}
        className="w-full sm:w-auto bg-[#18233a] hover:bg-[#202f4e] text-gray-200 text-xs px-4 py-3 rounded-xl border border-[#2b3e63] transition-all"
      >
        Demo: reset free counter
      </button>
    </div>
    <p className="mt-4 text-[11px] text-gray-400">
      Demo mode: the VIP pass is a free switch and no payment is taken.
    </p>
  </section>
);
