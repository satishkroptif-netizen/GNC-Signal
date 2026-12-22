import React from 'react';
import { ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';

/**
 * DPDP Act consent banner. Shown until the user accepts or declines.
 * No box is pre-ticked and both choices are one click.
 */
export const PrivacyBanner: React.FC = () => {
  const { consent, activeTab, setActiveTab, grantConsent, declineConsent } = useApp();

  if (consent !== null || activeTab === 'privacy') return null;

  return (
    <section
      role="region"
      aria-labelledby="privacy-banner-title"
      className="fixed bottom-16 sm:bottom-4 left-3 right-3 sm:left-auto sm:right-4 sm:max-w-md z-[60] bg-[#0e1627] border border-[#2a3d61] rounded-2xl shadow-2xl p-4 space-y-3"
    >
      <div className="flex items-start gap-2.5">
        <ShieldCheck className="w-5 h-5 text-[#00E5FF] shrink-0 mt-0.5" aria-hidden="true" />
        <div>
          <h2 id="privacy-banner-title" className="text-sm font-bold text-white">
            Your privacy choice
          </h2>
          <p className="text-xs text-gray-200 leading-relaxed mt-1">
            We store this data on your device only: account details you enter at signup (name,
            email, phone), your session, viewed verdicts and simulated bot positions. Purpose: run
            the app and remember your settings. We use no analytics or ad tracking. The TradingView
            chart loads only if you accept.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={grantConsent}
          className="px-3 py-2 rounded-lg bg-[#2962FF] hover:bg-[#1f4cdb] text-white text-xs font-bold"
        >
          Accept
        </button>
        <button
          type="button"
          onClick={declineConsent}
          className="px-3 py-2 rounded-lg bg-[#16223b] hover:bg-[#203052] text-gray-200 text-xs font-bold border border-[#263a61]"
        >
          Decline
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('privacy')}
          className="px-2 py-2 text-[#00E5FF] hover:underline text-xs font-semibold"
        >
          Read the notice
        </button>
      </div>

      <p className="text-[11px] text-gray-300">
        You can decline and still use the app. You can change this choice later in Privacy &amp; Data.
      </p>
    </section>
  );
};
