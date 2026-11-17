import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { Instrument, Timeframe, SignalVerdict, BotPosition, BotMetrics, UserAccount } from '../types';
import { INITIAL_INSTRUMENTS } from '../utils/instrumentsData';
import { binanceService } from '../services/binanceApi';
import { fetchFearAndGreed, FearAndGreedData } from '../services/fearAndGreedApi';
import { INITIAL_BOT_POSITIONS, calculateBotMetrics, processBotTick } from '../services/botEngine';

export type AppTab = 'search' | 'verdict' | 'performance' | 'calendar' | 'signup' | 'login';

interface ToastItem {
  id: string;
  text: string;
  type: 'success' | 'info' | 'warning' | 'error';
}

interface AppContextType {
  // Navigation & Instruments
  activeTab: AppTab;
  setActiveTab: (tab: AppTab) => void;
  selectedInstrument: Instrument;
  setSelectedInstrument: (inst: Instrument) => void;
  instruments: Instrument[];
  fearAndGreed: FearAndGreedData;
  activeTimeframe: Timeframe;
  setActiveTimeframe: (tf: Timeframe) => void;
  
  // Auth & OTP
  user: UserAccount | null;
  pendingOtpUser: { email: string; name: string; phone: string; password?: string; otp: string } | null;
  sendSignupOtp: (name: string, phone: string, email: string, password: string) => { success: boolean; simulatedOtp: string };
  verifySignupOtp: (enteredOtp: string) => boolean;
  loginUser: (email: string, password?: string) => boolean;
  logoutUser: () => void;
  toggleVipStatus: () => void;
  
  // Paywall & Free Verdict Limit (2 free views barred after that)
  viewedVerdictSymbols: string[];
  maxFreeVerdicts: number;
  canAccessVerdict: (symbol: string) => boolean;
  markVerdictAsViewed: (symbol: string) => void;
  resetVerdictAccessCounter: () => void;
  
  // Trading Bot
  botPositions: BotPosition[];
  botMetrics: BotMetrics;
  botEnabled: boolean;
  setBotEnabled: (enabled: boolean) => void;
  triggerBotTrade: (symbol: string, timeframe: Timeframe, side: SignalVerdict, sl: number, tp: number) => void;
  resetBotEngine: () => void;

  // Toasts
  toasts: ToastItem[];
  addToast: (text: string, type?: 'success' | 'info' | 'warning' | 'error') => void;
  removeToast: (id: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const STORAGE_KEY_USER = 'gnc_user_session';
const STORAGE_KEY_VERDICTS = 'gnc_viewed_verdicts';
const STORAGE_KEY_POSITIONS = 'gnc_bot_positions';

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeTab, setActiveTab] = useState<AppTab>('search');
  const [activeTimeframe, setActiveTimeframe] = useState<Timeframe>('1h');
  const [instruments, setInstruments] = useState<Instrument[]>(INITIAL_INSTRUMENTS);
  const [selectedInstrument, setSelectedInstrumentState] = useState<Instrument>(INITIAL_INSTRUMENTS[0]);
  
  const [fearAndGreed, setFearAndGreed] = useState<FearAndGreedData>({
    value: 68,
    classification: 'Greed',
    timestamp: String(Math.floor(Date.now() / 1000))
  });

  // Auth State
  const [user, setUser] = useState<UserAccount | null>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_USER);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [pendingOtpUser, setPendingOtpUser] = useState<{
    email: string;
    name: string;
    phone: string;
    password?: string;
    otp: string;
  } | null>(null);

  // Verdict Free Access Gate (Requirement: 2 verdicts free view barred after that)
  const maxFreeVerdicts = 2;
  const [viewedVerdictSymbols, setViewedVerdictSymbols] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_VERDICTS);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Bot State
  const [botPositions, setBotPositions] = useState<BotPosition[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_POSITIONS);
      if (saved) {
        const parsed: BotPosition[] = JSON.parse(saved);
        const hasOutdated = parsed.some(
          p => (p.symbol === 'PAXGUSDT' && p.entryPrice < 3500) ||
               (p.symbol === 'SOLUSDT' && p.entryPrice > 120) ||
               (p.symbol === 'BTCUSDT' && p.entryPrice < 70000)
        );
        if (!hasOutdated) return parsed;
      }
      return INITIAL_BOT_POSITIONS;
    } catch {
      return INITIAL_BOT_POSITIONS;
    }
  });
  const [botEnabled, setBotEnabled] = useState(true);

  // Toasts
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const addToast = useCallback((text: string, type: 'success' | 'info' | 'warning' | 'error' = 'info') => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts(prev => [...prev, { id, text, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4500);
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  // Sync instruments live with Binance service
  useEffect(() => {
    // Initial fetch of 24hr tickers
    binanceService.fetch24hrTickers().then(updates => {
      if (Object.keys(updates).length > 0) {
        setInstruments(prev =>
          prev.map(inst => (updates[inst.symbol] ? { ...inst, ...updates[inst.symbol] } : inst))
        );
      }
    });

    // Subscribe to live websocket updates
    const unsubscribe = binanceService.subscribe(updates => {
      setInstruments(prev =>
        prev.map(inst => {
          if (updates[inst.symbol]) {
            return { ...inst, ...updates[inst.symbol] };
          }
          return inst;
        })
      );
    });

    return () => unsubscribe();
  }, []);

  // Update selected instrument whenever instruments update
  useEffect(() => {
    const updated = instruments.find(i => i.symbol === selectedInstrument.symbol);
    if (updated && (updated.price !== selectedInstrument.price || updated.change24h !== selectedInstrument.change24h)) {
      setSelectedInstrumentState(updated);
    }
  }, [instruments, selectedInstrument.symbol]);

  // Fetch Fear & Greed index
  useEffect(() => {
    fetchFearAndGreed().then(fng => setFearAndGreed(fng));
  }, []);

  // Save viewed verdicts to localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_VERDICTS, JSON.stringify(viewedVerdictSymbols));
  }, [viewedVerdictSymbols]);

  // Save bot positions to localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_POSITIONS, JSON.stringify(botPositions));
  }, [botPositions]);

  // Save user session to localStorage
  useEffect(() => {
    if (user) {
      localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(user));
    } else {
      localStorage.removeItem(STORAGE_KEY_USER);
    }
  }, [user]);

  // Process trading bot ticks on every price change
  useEffect(() => {
    if (!botEnabled) return;
    const priceMap: Record<string, number> = {};
    instruments.forEach(i => {
      priceMap[i.symbol] = i.price;
    });

    const { updatedPositions, triggeredEvents } = processBotTick(botPositions, priceMap);
    
    // Check if any position changed
    const hasChanges = JSON.stringify(updatedPositions) !== JSON.stringify(botPositions);
    if (hasChanges) {
      setBotPositions(updatedPositions);
    }

    triggeredEvents.forEach(evt => {
      addToast(evt, evt.includes('TP Hit') ? 'success' : 'warning');
    });
  }, [instruments, botEnabled, botPositions, addToast]);

  const botMetrics = useMemo(() => calculateBotMetrics(botPositions), [botPositions]);

  const setSelectedInstrument = useCallback((inst: Instrument) => {
    setSelectedInstrumentState(inst);
  }, []);

  // Auth Methods
  const sendSignupOtp = useCallback((name: string, phone: string, email: string, password: string) => {
    // Generate secure 6-digit OTP code
    const generatedOtp = Math.floor(100000 + Math.random() * 900000).toString();
    setPendingOtpUser({
      name,
      phone,
      email,
      password,
      otp: generatedOtp
    });

    addToast(`📧 Verification OTP generated for ${email}: ${generatedOtp}`, 'info');
    return { success: true, simulatedOtp: generatedOtp };
  }, [addToast]);

  const verifySignupOtp = useCallback((enteredOtp: string): boolean => {
    if (!pendingOtpUser) return false;
    if (enteredOtp.trim() === pendingOtpUser.otp.trim()) {
      const newUser: UserAccount = {
        id: 'usr_' + Date.now().toString(36),
        name: pendingOtpUser.name,
        email: pendingOtpUser.email,
        phone: pendingOtpUser.phone,
        isVerified: true,
        memberTier: 'free',
        createdAt: Date.now()
      };
      setUser(newUser);
      setPendingOtpUser(null);
      addToast(`🎉 Account verified & created! Welcome, ${newUser.name}!`, 'success');
      return true;
    }
    return false;
  }, [pendingOtpUser, addToast]);

  const loginUser = useCallback((email: string, password?: string): boolean => {
    // Allows instant demo login or existing credentials
    const loggedUser: UserAccount = {
      id: 'usr_' + Date.now().toString(36),
      name: email.split('@')[0].toUpperCase(),
      email,
      phone: '+1 (555) 234-5678',
      isVerified: true,
      memberTier: 'free',
      createdAt: Date.now()
    };
    setUser(loggedUser);
    addToast(`✅ Welcome back, ${loggedUser.name}!`, 'success');
    return true;
  }, [addToast]);

  const logoutUser = useCallback(() => {
    setUser(null);
    addToast('Logged out successfully.', 'info');
  }, [addToast]);

  const toggleVipStatus = useCallback(() => {
    if (!user) return;
    const newTier = user.memberTier === 'vip' ? 'free' : 'vip';
    setUser({ ...user, memberTier: newTier });
    addToast(`⭐ Membership switched to ${newTier.toUpperCase()}`, 'success');
  }, [user, addToast]);

  // Free Verdict Access Rules:
  // "2 verdicts free view barred after that."
  const canAccessVerdict = useCallback((symbol: string): boolean => {
    // If user is VIP, unlimited access
    if (user && user.memberTier === 'vip') return true;
    
    // If this symbol has already been viewed, allow reviewing it
    if (viewedVerdictSymbols.includes(symbol)) return true;

    // Otherwise, allow if under the 2-verdict quota
    return viewedVerdictSymbols.length < maxFreeVerdicts;
  }, [user, viewedVerdictSymbols, maxFreeVerdicts]);

  const markVerdictAsViewed = useCallback((symbol: string) => {
    if (user && user.memberTier === 'vip') return;
    setViewedVerdictSymbols(prev => {
      if (!prev.includes(symbol)) {
        return [...prev, symbol];
      }
      return prev;
    });
  }, [user]);

  const resetVerdictAccessCounter = useCallback(() => {
    setViewedVerdictSymbols([]);
    addToast('Free verdict view counter reset (2 free credits granted)', 'info');
  }, [addToast]);

  const triggerBotTrade = useCallback((symbol: string, timeframe: Timeframe, side: SignalVerdict, sl: number, tp: number) => {
    if (side === 'NEUTRAL') {
      addToast('Cannot trigger trade on Neutral verdict.', 'warning');
      return;
    }
    const inst = instruments.find(i => i.symbol === symbol) || selectedInstrument;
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
      openTime: Date.now()
    };
    setBotPositions(prev => [newPos, ...prev]);
    addToast(`⚡ Trading Bot executed simulated ${side} order on ${symbol} (${timeframe}) at $${inst.price}`, 'success');
  }, [instruments, selectedInstrument, addToast]);

  const resetBotEngine = useCallback(() => {
    setBotPositions(INITIAL_BOT_POSITIONS);
    addToast('Trading Bot simulation reset to initial historical benchmark.', 'info');
  }, [addToast]);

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
        toasts,
        addToast,
        removeToast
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
