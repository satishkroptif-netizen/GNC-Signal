import React, { useState } from 'react';
import { ShieldCheck, Download, Trash2, Undo2, CheckCircle2, AlertCircle, Mail, Languages } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  DATA_PRINCIPAL_RIGHTS,
  PRIVACY_CONTACT,
  PRIVACY_NOTICE,
  NOTICE_UPDATED,
  NOTICE_VERSION,
} from '../data/privacyNotice';
import { downloadJson } from '../utils/privacy';

type NoticeLanguage = 'en' | 'hi';

export const PrivacyNotice: React.FC = () => {
  const {
    consent,
    grantConsent,
    declineConsent,
    withdrawConsent,
    eraseAllData,
    getDataExport,
    addToast,
  } = useApp();
  const [language, setLanguage] = useState<NoticeLanguage>('en');
  const notice = PRIVACY_NOTICE[language];

  const handleDownload = () => {
    downloadJson('gnc-signal-my-data.json', getDataExport());
    addToast('Your data file was downloaded.', 'success');
  };

  const handleWithdraw = () => {
    if (window.confirm('Withdraw consent and erase all saved app data from this browser?')) {
      withdrawConsent();
    }
  };

  const handleEraseAll = () => {
    if (
      window.confirm(
        'Erase all saved data, including your consent record? The privacy choice banner will show again.'
      )
    ) {
      eraseAllData();
    }
  };

  const consentLabel =
    consent === null
      ? 'Not decided yet'
      : consent.granted
      ? `Accepted on ${new Date(consent.decidedAt).toLocaleString()}`
      : `Declined on ${new Date(consent.decidedAt).toLocaleString()} (data kept in memory only)`;

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      <header className="bg-[#0e1627] border border-[#1e2d47] rounded-2xl p-6 shadow-xl">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-11 h-11 rounded-xl bg-[#00E5FF]/15 border border-[#00E5FF]/40 flex items-center justify-center text-[#00E5FF] shrink-0">
              <ShieldCheck className="w-6 h-6" aria-hidden="true" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
                {notice.title}
              </h1>
              <p className="text-xs text-gray-300 mt-1">{notice.updatedLabel}</p>
              <p className="text-[11px] text-gray-400 mt-1">
                Data Fiduciary under the Digital Personal Data Protection Act, 2023 (India)
              </p>
            </div>
          </div>

          <div
            className="flex items-center gap-1 bg-[#090e18] p-1 rounded-xl border border-[#1b273d]"
            role="group"
            aria-label="Notice language"
          >
            <Languages className="w-4 h-4 text-gray-400 mx-1.5" aria-hidden="true" />
            <button
              type="button"
              onClick={() => setLanguage('en')}
              aria-pressed={language === 'en'}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                language === 'en' ? 'bg-[#2962FF] text-white' : 'text-gray-300 hover:text-white'
              }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => setLanguage('hi')}
              aria-pressed={language === 'hi'}
              lang="hi"
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                language === 'hi' ? 'bg-[#2962FF] text-white' : 'text-gray-300 hover:text-white'
              }`}
            >
              हिंदी
            </button>
          </div>
        </div>
      </header>

      <article
        className="bg-[#0e1627] border border-[#1e2d47] rounded-2xl p-6 shadow-xl space-y-6"
        lang={language}
        aria-label={notice.title}
      >
        <p className="text-sm text-gray-200 leading-relaxed">{notice.intro}</p>

        {notice.sections.map((section) => (
          <section key={section.heading} className="space-y-2">
            <h2 className="text-base font-bold text-[#00E5FF]">{section.heading}</h2>
            {section.paragraphs?.map((text, index) => (
              <p key={index} className="text-sm text-gray-200 leading-relaxed">
                {text}
              </p>
            ))}
            {section.items && (
              <ul className="list-disc pl-5 space-y-1 text-sm text-gray-200">
                {section.items.map((item, index) => (
                  <li key={index}>{item}</li>
                ))}
              </ul>
            )}
          </section>
        ))}

        <section className="space-y-2" aria-labelledby="rights-heading">
          <h2 id="rights-heading" className="text-base font-bold text-[#00E5FF]">
            {notice.rightsHeading}
          </h2>
          <ul className="list-disc pl-5 space-y-1 text-sm text-gray-200">
            {DATA_PRINCIPAL_RIGHTS.map((right) => (
              <li key={right}>{right}</li>
            ))}
          </ul>
        </section>

        <section
          className="bg-[#0b101c] border border-[#1c2940] rounded-xl p-4 space-y-2"
          aria-labelledby="grievance-heading"
        >
          <h2 id="grievance-heading" className="text-base font-bold text-white">
            {notice.contactHeading}
          </h2>
          <p className="text-sm text-gray-200">
            {PRIVACY_CONTACT.role}, {PRIVACY_CONTACT.organisation}
          </p>
          <p className="text-sm text-gray-200 flex items-center gap-1.5">
            <Mail className="w-4 h-4 text-[#00E5FF]" aria-hidden="true" />
            <a href={`mailto:${PRIVACY_CONTACT.email}`} className="text-[#00E5FF] underline">
              {PRIVACY_CONTACT.email}
            </a>
          </p>
          <p className="text-sm text-gray-300">
            We reply to privacy requests within {PRIVACY_CONTACT.responseDays} days. If you are not
            satisfied, you can complain to the {PRIVACY_CONTACT.boardName} through{' '}
            <a
              href={PRIVACY_CONTACT.boardUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#00E5FF] underline"
            >
              meity.gov.in
            </a>
            .
          </p>
        </section>
      </article>

      <section
        className="bg-[#0e1627] border border-[#1e2d47] rounded-2xl p-6 shadow-xl space-y-4"
        aria-labelledby="controls-heading"
      >
        <h2 id="controls-heading" className="text-lg font-extrabold text-white">
          Your privacy controls
        </h2>

        <div className="bg-[#0b101c] border border-[#1c2940] rounded-xl p-4 flex items-start gap-2.5">
          {consent?.granted ? (
            <CheckCircle2 className="w-5 h-5 text-[#00E676] shrink-0 mt-0.5" aria-hidden="true" />
          ) : (
            <AlertCircle className="w-5 h-5 text-[#FFB800] shrink-0 mt-0.5" aria-hidden="true" />
          )}
          <div>
            <p className="text-sm font-bold text-white">Consent status</p>
            <p className="text-sm text-gray-200" role="status">
              {consentLabel}
            </p>
            <p className="text-xs text-gray-400 mt-1">
              Notice version {NOTICE_VERSION}. Last updated {NOTICE_UPDATED}.
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row flex-wrap gap-3">
          {consent?.granted ? (
            <button
              type="button"
              onClick={handleWithdraw}
              className="px-4 py-2.5 rounded-xl bg-[#16223b] hover:bg-[#203052] border border-[#263a61] text-gray-100 text-sm font-bold flex items-center justify-center gap-2"
            >
              <Undo2 className="w-4 h-4" aria-hidden="true" />
              Withdraw consent &amp; erase saved data
            </button>
          ) : (
            <button
              type="button"
              onClick={grantConsent}
              className="px-4 py-2.5 rounded-xl bg-[#2962FF] hover:bg-[#1f4cdb] text-white text-sm font-bold flex items-center justify-center gap-2"
            >
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              Accept consent
            </button>
          )}

          {consent === null && (
            <button
              type="button"
              onClick={declineConsent}
              className="px-4 py-2.5 rounded-xl bg-[#16223b] hover:bg-[#203052] border border-[#263a61] text-gray-100 text-sm font-bold"
            >
              Decline consent
            </button>
          )}

          <button
            type="button"
            onClick={handleDownload}
            className="px-4 py-2.5 rounded-xl bg-[#16223b] hover:bg-[#203052] border border-[#263a61] text-gray-100 text-sm font-bold flex items-center justify-center gap-2"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            Download my data
          </button>

          <button
            type="button"
            onClick={handleEraseAll}
            className="px-4 py-2.5 rounded-xl bg-[#FF3366]/15 hover:bg-[#FF3366]/25 border border-[#FF3366]/40 text-[#FF8099] text-sm font-bold flex items-center justify-center gap-2"
          >
            <Trash2 className="w-4 h-4" aria-hidden="true" />
            Erase all my data
          </button>
        </div>

        <p className="text-xs text-gray-300">
          The app keeps all personal data in this browser. It has no server, so no copy is sent to
          us. Withdrawing consent or erasing data clears your saved session, viewed verdicts and
          simulated bot positions.
        </p>
      </section>
    </div>
  );
};
