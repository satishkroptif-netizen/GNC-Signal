import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { Instrument, Timeframe, SignalVerdict, BotPosition, BotMetrics, UserAccount } from '../types';
import { INITIAL_INSTRUMENTS } from '../utils/instrumentsData';
import { binanceService, FeedStatus } from '../services/binanceApi';
import { fetchFearAndGreed, FearAndGreedData } from '../services/fearAndGreedApi';
import { INITIAL_BOT_POSITIONS, calculateBotMetrics, processBotTick } from '../services/botEngine';
import {
  APP_STORAGE_KEYS,
  ConsentRecord,
  buildDataExport as createDataExport,
  clearAppData,
  readConsent,
  readStored,
  removeConsent,
  removeStored,
  writeConsent,
  writeStored,
} from '../utils/privacy';

export type AppTab = 'search' | 'verdict' | 'performance' | 'calendar' | 'signup' | 'login' | 'privacy';

export interface PendingOtpUser {
  name: string;
  email: string;
  phone: string;
  otp: string;
}

interface ToastItem {
  id: string;
  text: string;
  type: 'success' | 'info' | 'warning' | 'error';
}

interface AppContextType {
  // Navigation and instruments
  activeTab: AppTab;
  setActiveTab: (tab: AppTab) => void;
  selectedInstrument: Instrument;
  setSelectedInstrument: (inst: Instrument) => void;
  instruments: Instrument[];
  fearAndGreed: FearAndGreedData;
  activeTimeframe: Timeframe;
  setActiveTimeframe: (tf: Timeframe) => void;
  dxyInput: number;
  setDxyInput: (value: number) => void;
  feedStatus: FeedStatus;

  // Auth and OTP (demo only: no password, OTP is simulated in the browser)
  user: UserAccount | null;
  pendingOtpUser: PendingOtpUser | null;
  sendSignupOtp: (name: string, phone: string, email: string) => { success: boolean; simulatedOtp: string };
  verifySignupOtp: (enteredOtp: string) => boolean;
  loginUser: (email: string) => boolean;
  logoutUser: () => void;
  toggleVipStatus: () => void;

  // Paywall and free verdict limit (2 free views, then blocked)
  viewedVerdictSymbols: string[];
  maxFreeVerdicts: number;
  canAccessVerdict: (symbol: string) => boolean;
  markVerdictAsViewed: (symbol: string) => void;
  resetVerdictAccessCounter: () => void;

  // Trading bot (simulated paper trading)
  botPositions: BotPosition[];
  botMetrics: BotMetrics;
  botEnabled: boolean;
  setBotEnabled: (enabled: boolean) => void;
  triggerBotTrade: (symbol: string, timeframe: Timeframe, side: SignalVerdict, sl: number, tp: number) => void;
  resetBotEngine: () => void;

  // Privacy (DPDP Act, 2023)
  consent: ConsentRecord | null;
  grantConsent: () => void;
  declineConsent: () => void;
  withdrawConsent: () => void;
  eraseAllData: () => void;
  getDataExport: () => string;

  // Toasts
  toasts: ToastItem[];
  addToast: (text: string, type?: 'success' | 'info' | 'warning' | 'error') => void;
  removeToast: (id: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const INITIAL_FEAR_AND_GREED: FearAndGreedData = {
  value: 68,
  classification: 'Greed',
  timestamp: String(Math.floor(Date.now() / 1000)),
  isFallback: true,
};

/** Reads saved bot positions, replacing outdated sample levels. */
function loadInitialBotPositions(): BotPosition[] {
  const parsed = readStored<BotPosition[] | null>(APP_STORAGE_KEYS.positions, null);
  if (parsed && parsed.length > 0) {
    const hasOutdated = parsed.some(
      (p) =>
        (p.symbol === 'PAXGUSDT' && p.entryPrice < 3500) ||
        (p.symbol === 'SOLUSDT' && p.entryPrice > 120) ||
        (p.symbol === 'BTCUSDT' && p.entryPrice < 70000)
    );
    if (!hasOutdated) return parsed;
  }
  return INITIAL_BOT_POSITIONS;
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeTab, setActiveTab] = useState<AppTab>('search');
  const [activeTimeframe, setActiveTimeframe] = useState<Timeframe>('1h');
  const [dxyInput, setDxyInput] = useState<number>(104.2);
  const [instruments, setInstruments] = useState<Instrument[]>(INITIAL_INSTRUMENTS);
  const [selectedInstrument, setSelectedInstrumentState] = useState<Instrument>(INITIAL_INSTRUMENTS[0]);
  const [fearAndGreed, setFearAndGreed] = useState<FearAndGreedData>(INITIAL_FEAR_AND_GREED);
  const [feedStatus, setFeedStatus] = useState<FeedStatus>(() => binanceService.getStatus());

  // Privacy consent (DPDP Act)
  const [consent, setConsent] = useState<ConsentRecord | null>(() => readConsent());

  // Auth state
  const [user, setUser] = useState<UserAccount | null>(() =>
    readStored<UserAccount | null>(APP_STORAGE_KEYS.user, null)
  );
  const [pendingOtpUser, setPendingOtpUser] = useState<PendingOtpUser | null>(null);

  // Free verdict gate: 2 verdicts free, then blocked
  const maxFreeVerdicts = 2;
  const [viewedVerdictSymbols, setViewedVerdictSymbols] = useState<string[]>(() =>
    readStored<string[]>(APP_STORAGE_KEYS.verdicts, [])
  );

  // Simulated bot state
  const [botPositions, setBotPositions] = useState<BotPosition[]>(loadInitialBotPositions);
  const [botEnabled, setBotEnabled] = useState(true);

  // Toasts
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const addToast = useCallback(
    (text: string, type: 'success' | 'info' | 'warning' | 'error' = 'info') => {
      const id = Math.random().toString(36).substring(2, 9);
      setToasts((prev) => [...prev, { id, text, type }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4500);
    },
    []
  );

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Feed status subscription
  useEffect(() => binanceService.subscribeStatus(setFeedStatus), []);

  // Sync instruments with the Binance feed
  useEffect(() => {
    binanceService.fetch24hrTickers().then((updates) => {
      if (Object.keys(updates).length > 0) {
        setInstruments((prev) =>
          prev.map((inst) => (updates[inst.symbol] ? { ...inst, ...updates[inst.symbol] } : inst))
        );
      }
    });

    const unsubscribe = binanceService.subscribe((updates) => {
      setInstruments((prev) =>
        prev.map((inst) => (updates[inst.symbol] ? { ...inst, ...updates[inst.symbol] } : inst))
      );
    });

    return () => unsubscribe();
  }, []);

  // Keep the selected instrument in sync with live prices
  useEffect(() => {
    const updated = instruments.find((i) => i.symbol === selectedInstrument.symbol);
    if (
      updated &&
      (updated.price !== selectedInstrument.price ||
        updated.change24h !== selectedInstrument.change24h ||
        updated.priceSource !== selectedInstrument.priceSource)
    ) {
      setSelectedInstrumentState(updated);
    }
  }, [instruments, selectedInstrument.symbol, selectedInstrument.price, selectedInstrument.change24h, selectedInstrument.priceSource]);

  // Fear & Greed index
  useEffect(() => {
    fetchFearAndGreed().then(setFearAndGreed);
  }, []);

  // Save app data only with consent (DPDP Act: storage after consent)
  useEffect(() => {
    writeStored(APP_STORAGE_KEYS.verdicts, viewedVerdictSymbols);
  }, [viewedVerdictSymbols, consent]);

  useEffect(() => {
    writeStored(APP_STORAGE_KEYS.positions, botPositions);
  }, [botPositions, consent]);

  useEffect(() => {
    if (user) writeStored(APP_STORAGE_KEYS.user, user);
    else removeStored(APP_STORAGE_KEYS.user);
  }, [user, consent]);

  // Process bot ticks when prices change
  useEffect(() => {
    if (!botEnabled) return;
    const priceMap: Record<string, number> = {};
    instruments.forEach((i) => {
      priceMap[i.symbol] = i.price;
    });

    const { updatedPositions, triggeredEvents } = processBotTick(botPositions, priceMap);
    const hasChanges = JSON.stringify(updatedPositions) !== JSON.stringify(botPositions);
    if (hasChanges) setBotPositions(updatedPositions);

    triggeredEvents.forEach((evt) => {
      addToast(evt, evt.includes('TP hit') ? 'success' : 'warning');
    });
  }, [instruments, botEnabled, botPositions, addToast]);

  const botMetrics = useMemo(() => calculateBotMetrics(botPositions), [botPositions]);

  const setSelectedInstrument = useCallback((inst: Instrument) => {
    setSelectedInstrumentState(inst);
  }, []);

  // Auth methods
  const sendSignupOtp = useCallback(
    (name: string, phone: string, email: string) => {
      // Signing up stores account data, so record consent for it.
      if (readConsent()?.granted !== true) {
        const record = writeConsent(true);
        setConsent(record);
      }

      const randomValues = new Uint32Array(1);
      crypto.getRandomValues(randomValues);
      const generatedOtp = String(100000 + (randomValues[0] % 900000));

      setPendingOtpUser({ name, phone, email, otp: generatedOtp });
      addToast(`Verification code (simulated, not emailed): ${generatedOtp}`, 'info');
      return { success: true, simulatedOtp: generatedOtp };
    },
    [addToast]
  );

  const verifySignupOtp = useCallback(
    (enteredOtp: string): boolean => {
      if (!pendingOtpUser) return false;
      if (enteredOtp.trim() === pendingOtpUser.otp.trim()) {
        const newUser: UserAccount = {
          id: 'usr_' + Date.now().toString(36),
          name: pendingOtpUser.name,
          email: pendingOtpUser.email,
          phone: pendingOtpUser.phone,
          isVerified: true,
          memberTier: 'free',
          createdAt: Date.now(),
        };
        setUser(newUser);
        setPendingOtpUser(null);
        addToast(`Account created (demo). Welcome, ${newUser.name}.`, 'success');
        return true;
      }
      return false;
    },
    [pendingOtpUser, addToast]
  );

  const loginUser = useCallback(
    (email: string): boolean => {
      // Demo login: any email signs in, no password is checked or stored.
      const loggedUser: UserAccount = {
        id: 'usr_' + Date.now().toString(36),
        name: email.split('@')[0].toUpperCase(),
        email,
        phone: 'Not provided',
        isVerified: true,
        memberTier: 'free',
        createdAt: Date.now(),
      };
      setUser(loggedUser);
      addToast(`Signed in (demo mode) as ${loggedUser.name}.`, 'success');
      return true;
    },
    [addToast]
  );

  const logoutUser = useCallback(() => {
    setUser(null);
    addToast('Signed out. Your saved session was removed from this browser.', 'info');
  }, [addToast]);

  const toggleVipStatus = useCallback(() => {
    if (!user) return;
    const newTier = user.memberTier === 'vip' ? 'free' : 'vip';
    setUser({ ...user, memberTier: newTier });
    addToast(`Demo membership switched to ${newTier.toUpperCase()}. No payment was taken.`, 'success');
  }, [user, addToast]);

  // Free verdict access rules
  const canAccessVerdict = useCallback(
    (symbol: string): boolean => {
      if (user && user.memberTier === 'vip') return true;
      if (viewedVerdictSymbols.includes(symbol)) return true;
      return viewedVerdictSymbols.length < maxFreeVerdicts;
    },
    [user, viewedVerdictSymbols, maxFreeVerdicts]
  );

  const markVerdictAsViewed = useCallback(
    (symbol: string) => {
      if (user && user.memberTier === 'vip') return;
      setViewedVerdictSymbols((prev) => (prev.includes(symbol) ? prev : [...prev, symbol]));
    },
    [user]
  );

  const resetVerdictAccessCounter = useCallback(() => {
    setViewedVerdictSymbols([]);
    addToast('Demo: free verdict counter reset.', 'info');
  }, [addToast]);

  const triggerBotTrade = useCallback(
    (symbol: string, timeframe: Timeframe, side: SignalVerdict, sl: number, tp: number) => {
      if (side === 'NEUTRAL') {
        addToast('Cannot place a trade on a Neutral verdict.', 'warning');
        return;
      }
      const inst = instruments.find((i) => i.symbol === symbol) || selectedInstrument;
      const newPos: BotPosition = {
        id: 'pos_' + Date.now(),
        symbol,
        timeframe,
        side: side as 'BUY' | 'SELL',
        entryPrice: inst.price,
        currentPrice: inst.price,
        stopLoss: sl,
        takeProfit: tp,
        sizeUsd: 2500,
        unrealizedPnl: 0,
        unrealizedPnlPercent: 0,
        status: 'OPEN',
        openTime: Date.now(),
      };
      setBotPositions((prev) => [newPos, ...prev]);
      addToast(`Simulated paper ${side} order on ${symbol} (${timeframe}) at $${inst.price}.`, 'success');
    },
    [instruments, selectedInstrument, addToast]
  );

  const resetBotEngine = useCallback(() => {
    setBotPositions(INITIAL_BOT_POSITIONS);
    addToast('Simulated bot history reset to the sample positions.', 'info');
  }, [addToast]);

  // Privacy methods (DPDP Act)
  const grantConsent = useCallback(() => {
    const record = writeConsent(true);
    setConsent(record);
    addToast('Consent saved. App data will be stored on this device only.', 'success');
  }, [addToast]);

  const applyDeclinedConsent = useCallback(() => {
    clearAppData();
    const record = writeConsent(false);
    setConsent(record);
    setUser(null);
    setViewedVerdictSymbols([]);
    setPendingOtpUser(null);
  }, []);

  const declineConsent = useCallback(() => {
    applyDeclinedConsent();
    addToast('Consent declined. Data is kept in memory for this visit only.', 'info');
  }, [applyDeclinedConsent, addToast]);

  const withdrawConsent = useCallback(() => {
    applyDeclinedConsent();
    addToast('Consent withdrawn and saved data erased.', 'info');
  }, [applyDeclinedConsent, addToast]);

  const eraseAllData = useCallback(() => {
    clearAppData();
    removeConsent();
    setConsent(null);
    setUser(null);
    setViewedVerdictSymbols([]);
    setPendingOtpUser(null);
    setBotPositions(INITIAL_BOT_POSITIONS);
    addToast('All saved data erased, including the consent record.', 'info');
  }, [addToast]);

  const getDataExport = useCallback(
    () => createDataExport(user, viewedVerdictSymbols, botPositions),
    [user, viewedVerdictSymbols, botPositions]
  );

  return (
    <AppContext.Provider
      value={{
        activeTab,
        setActiveTab,
        selectedInstrument,
        setSelectedInstrument,
        instruments,
        fearAndGreed,
        activeTimeframe,
        setActiveTimeframe,
        dxyInput,
        setDxyInput,
        feedStatus,
        user,
        pendingOtpUser,
        sendSignupOtp,
        verifySignupOtp,
        loginUser,
        logoutUser,
        toggleVipStatus,
        viewedVerdictSymbols,
        maxFreeVerdicts,
        canAccessVerdict,
        markVerdictAsViewed,
        resetVerdictAccessCounter,
        botPositions,
        botMetrics,
        botEnabled,
        setBotEnabled,
        triggerBotTrade,
        resetBotEngine,
        consent,
        grantConsent,
        declineConsent,
        withdrawConsent,
        eraseAllData,
        getDataExport,
        toasts,
        addToast,
        removeToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
};
