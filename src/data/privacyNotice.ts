import { NOTICE_VERSION } from '../utils/privacy';

export interface NoticeSection {
  heading: string;
  paragraphs?: string[];
  items?: string[];
}

export interface NoticeContent {
  title: string;
  updatedLabel: string;
  intro: string;
  sections: NoticeSection[];
  contactHeading: string;
  rightsHeading: string;
}

export const PRIVACY_CONTACT = {
  role: 'Grievance Officer',
  organisation: 'GnC Signal',
  email: 'privacy@gncsignal.com',
  responseDays: 15,
  boardName: 'Data Protection Board of India',
  boardUrl: 'https://www.meity.gov.in/',
};

export const NOTICE_UPDATED = '22 December 2026';
export { NOTICE_VERSION };

export const PRIVACY_NOTICE: Record<'en' | 'hi', NoticeContent> = {
  en: {
    title: 'Privacy Notice and Consent',
    updatedLabel: `Version ${NOTICE_VERSION} · Last updated ${NOTICE_UPDATED}`,
    intro:
      'This notice explains what personal data GnC Signal collects, why we use it, and how you can control it. It is written in plain language and is complete on its own. Please read it before you give consent.',
    sections: [
      {
        heading: '1. Who we are',
        paragraphs: [
          'GnC Signal is an educational market analysis terminal for crypto and precious metals. We decide why and how personal data is used, so we are a Data Fiduciary under the Digital Personal Data Protection Act, 2023 (DPDP Act).',
          'The app runs fully in your browser. We do not operate a server that stores your personal data.',
        ],
      },
      {
        heading: '2. Personal data we collect',
        paragraphs: ['We collect only the data needed for the purposes below:'],
        items: [
          'Full name — only if you create an account.',
          'Email address — only if you create an account; used for the verification step.',
          'Phone number — only if you create an account; shown in your profile.',
          'Verification code (OTP) — generated inside your browser for signup. It is not emailed and is not stored.',
          'App settings — the list of verdicts you opened and your paper-trading bot positions. These are saved in your browser storage only after you consent.',
          'Consent record — your choice (accepted or declined) and the time you made it. This is saved so we can honour your choice.',
        ],
      },
      {
        heading: '3. Data we do not collect',
        items: [
          'No password. The signup and login forms do not ask for a password and never store one.',
          'No payment or card data. VIP access is an access tier; we do not collect payment details.',
          'No government ID, address, location or biometric data.',
          'No analytics, advertising pixels or tracking cookies of our own.',
        ],
      },
      {
        heading: '4. Why we use your data (purposes)',
        items: [
          'To create and show your account, and to run the browser verification step.',
          'To count your free verdict views and remember your preferences.',
          'To save and show your paper-trading positions on this device.',
          'To show market prices, the Fear & Greed index and charts.',
        ],
        paragraphs: [
          'We do not sell your data, share it for marketing, or use it for automated decision-making that has legal effect on you.',
        ],
      },
      {
        heading: '5. Consent and local storage',
        paragraphs: [
          'We ask for your consent before we save app data in your browser. Consent must be free, specific, informed, unconditional and unambiguous, given by a clear action. You can decline and still use the app: your data is then kept in memory only and is lost when you refresh the page.',
          'You can withdraw consent at any time from the Privacy & Data page or the footer link. Withdrawal is as easy as giving consent. When you withdraw, we erase the saved data in your browser.',
          'The consent checkbox on the signup form is a separate, optional action. It is never pre-ticked. We confirmed you are 18 or older before signup.',
        ],
      },
      {
        heading: '6. Third-party services that load in your browser',
        paragraphs: [
          'Some parts of the app load resources from other companies. When they load, those companies may receive your IP address and browser details, and may set their own cookies. We do not send them your account details.',
        ],
        items: [
          'Binance public market API (api.binance.com and stream.binance.com) — live prices and candles. Always loaded because it is the price feed.',
          'Alternative.me Fear & Greed API — market sentiment index. Always loaded.',
          'TradingView (s3.tradingview.com) — the market chart. Loaded only after you accept storage consent. TradingView may set cookies in its own frames.',
          'Google Fonts (fonts.googleapis.com) — web fonts. Loaded to show the interface text.',
        ],
      },
      {
        heading: '7. Derived, fallback and model data',
        paragraphs: [
          'Spot Gold, Spot Silver and Spot Platinum prices are calculated from PAXG/USDT (gold token) prices and are marked "Derived". Macro inputs (10-year yield, rate cycle, inflation, funding rate and order flow) are model assumptions. Market headlines and the economic calendar are editorial content. Live Binance candles are used for verdicts; if the feed fails, the app uses clearly marked fallback candles.',
        ],
      },
      {
        heading: '8. How long we keep data',
        paragraphs: [
          'We keep your data only until you erase it, withdraw consent, or sign out. Sign out removes your saved session from this browser. Because there is no server, we hold no copy elsewhere. You can also erase all data in one click from the Privacy & Data page.',
        ],
      },
      {
        heading: '9. Children',
        paragraphs: [
          'The service is only for people aged 18 or older. We do not knowingly collect or process personal data of children. Do not create an account if you are under 18. If you believe a child has given us data, contact us and we will erase it.',
        ],
      },
      {
        heading: '10. Security',
        paragraphs: [
          'Your data stays in your browser storage and is not sent to us. Keep your device and browser secure. No method of storage is fully secure. If a data breach affects you, we will notify you and the Data Protection Board of India as required by the DPDP Act and its Rules.',
        ],
      },
      {
        heading: '11. Changes to this notice',
        paragraphs: [
          'If we change this notice, we update the version number above. When the version changes, we ask for your consent again before saving new data.',
        ],
      },
    ],
    contactHeading: 'Grievance redressal and contact',
    rightsHeading: 'Your rights under the DPDP Act',
  },
  hi: {
    title: 'गोपनीयता सूचना और सहमति',
    updatedLabel: `संस्करण ${NOTICE_VERSION} · अंतिम अद्यतन ${NOTICE_UPDATED}`,
    intro:
      'यह सूचना बताती है कि GnC Signal कौन सा व्यक्तिगत डेटा एकत्र करता है, क्यों उपयोग करता है, और आप उसे कैसे नियंत्रित कर सकते हैं। कृपया सहमति देने से पहले इसे पढ़ें।',
    sections: [
      {
        heading: '1. हम कौन हैं',
        paragraphs: [
          'GnC Signal क्रिप्टो और कीमती धातुओं के बाजार विश्लेषण के लिए एक शैक्षिक टर्मिनल है। डिजिटल व्यक्तिगत डेटा संरक्षण अधिनियम, 2023 (DPDP Act) के तहत हम डेटा फिड्यूशियरी हैं। ऐप पूरी तरह आपके ब्राउज़र में चलता है; हमारा कोई सर्वर आपका डेटा संग्रहीत नहीं करता।',
        ],
      },
      {
        heading: '2. हम कौन सा डेटा एकत्र करते हैं',
        items: [
          'पूरा नाम, ईमेल पता और फ़ोन नंबर — केवल खाता बनाने पर।',
          'सत्यापन कोड (OTP) — साइनअप के लिए आपके ब्राउज़र में बनता है, ईमेल नहीं होता और संग्रहीत नहीं होता।',
          'ऐप सेटिंग्स — आपके देखे गए वर्डिक्ट और पेपर-ट्रेडिंग बॉट पोज़िशन, केवल आपकी सहमति के बाद ब्राउज़र स्टोरेज में सहेजे जाते हैं।',
          'सहमति रिकॉर्ड — आपका चयन और समय, ताकि हम आपके चयन का सम्मान कर सकें।',
        ],
      },
      {
        heading: '3. हम क्या एकत्र नहीं करते',
        items: [
          'कोई पासवर्ड नहीं, कोई भुगतान डेटा नहीं, कोई सरकारी पहचान पत्र नहीं।',
          'कोई एनालिटिक्स या विज्ञापन ट्रैकिंग कुकीज़ नहीं।',
        ],
      },
      {
        heading: '4. उपयोग का उद्देश्य',
        paragraphs: [
          'खाता बनाना और दिखाना, ब्राउज़र सत्यापन, मुफ़्त वर्डिक्ट गिनती, सेटिंग्स सहेजना और बाजार डेटा दिखाना। हम आपका डेटा नहीं बेचते और मार्केटिंग के लिए साझा नहीं करते।',
        ],
      },
      {
        heading: '5. सहमति और स्थानीय स्टोरेज',
        paragraphs: [
          'ऐप डेटा सहेजने से पहले हम आपकी सहमति लेते हैं। आप मना भी कर सकते हैं और ऐप चला सकते हैं; तब डेटा केवल मेमोरी में रहता है और रीफ़्रेश करने पर मिट जाता है। आप कभी भी "प्राइवेसी और डेटा" पेज से सहमति वापस ले सकते हैं। सहमति वापस लेना उतना ही आसान है जितना देना।',
        ],
      },
      {
        heading: '6. तीसरे पक्ष की सेवाएँ',
        items: [
          'Binance API — लाइव कीमतें और कैंडल्स।',
          'Alternative.me — फियर एंड ग्रीड इंडेक्स।',
          'TradingView — चार्ट, केवल आपकी सहमति के बाद लोड होता है; यह अपनी कुकीज़ सेट कर सकता है।',
          'Google Fonts — इंटरफ़ेस फ़ॉन्ट।',
        ],
        paragraphs: ['ये सेवाएँ लोड होने पर आपका IP पता और ब्राउज़र जानकारी प्राप्त कर सकती हैं। हम उन्हें आपके खाते का विवरण नहीं भेजते।'],
      },
      {
        heading: '7. डेटा कितने समय तक रखा जाता है',
        paragraphs: [
          'जब तक आप उसे मिटाते नहीं या सहमति वापस नहीं लेते। साइन आउट करने पर सत्र हट जाता है। हमारा सर्वर नहीं है, इसलिए हमारे पास कोई प्रति नहीं रहती।',
        ],
      },
      {
        heading: '8. बच्चे और सुरक्षा',
        paragraphs: [
          'यह सेवा केवल 18 वर्ष या उससे अधिक आयु के लोगों के लिए है। हम बच्चों का डेटा जानबूझकर एकत्र नहीं करते। डेटा आपके ब्राउज़र में रहता है; अपने डिवाइस को सुरक्षित रखें।',
        ],
      },
    ],
    contactHeading: 'शिकायत निवारण और संपर्क',
    rightsHeading: 'DPDP अधिनियम के तहत आपके अधिकार',
  },
};

/** Rights list shown in both languages (English text used as the canonical list). */
export const DATA_PRINCIPAL_RIGHTS: string[] = [
  'Right to access — download a copy of your data from the Privacy & Data page.',
  'Right to correction — edit or erase your details and create your account again.',
  'Right to erasure — erase all saved data in one click.',
  'Right to withdraw consent — withdraw at any time; it is as easy as giving consent.',
  'Right to grievance redressal — contact the Grievance Officer; you may also complain to the Data Protection Board of India.',
  'Right to nominate — you may nominate a person to exercise your rights in case of death or incapacity.',
];
