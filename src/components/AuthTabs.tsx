import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { 
  UserPlus, 
  LogIn, 
  Mail, 
  Phone, 
  Lock, 
  User as UserIcon, 
  KeyRound, 
  CheckCircle2, 
  AlertCircle, 
  ArrowRight, 
  RotateCw,
  Crown,
  LogOut,
  ShieldCheck
} from 'lucide-react';

interface AuthTabsProps {
  initialMode?: 'signup' | 'login';
}

export const AuthTabs: React.FC<AuthTabsProps> = ({ initialMode = 'signup' }) => {
  const { 
    activeTab, 
    setActiveTab, 
    user, 
    pendingOtpUser, 
    sendSignupOtp, 
    verifySignupOtp, 
    loginUser, 
    logoutUser, 
    toggleVipStatus,
    addToast
  } = useApp();

  const [mode, setMode] = useState<'signup' | 'login' | 'otp'>(
    pendingOtpUser ? 'otp' : activeTab === 'login' ? 'login' : 'signup'
  );

  // Signup fields
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // OTP fields
  const [enteredOtp, setEnteredOtp] = useState('');
  const [countdown, setCountdown] = useState(60);
  const [errorMsg, setErrorMsg] = useState('');
  const [lastGeneratedOtp, setLastGeneratedOtp] = useState<string | null>(null);

  useEffect(() => {
    if (pendingOtpUser) {
      setMode('otp');
      setLastGeneratedOtp(pendingOtpUser.otp);
    } else if (activeTab === 'login') {
      setMode('login');
    } else if (activeTab === 'signup') {
      setMode('signup');
    }
  }, [activeTab, pendingOtpUser]);

  // Countdown timer for OTP resend
  useEffect(() => {
    if (mode === 'otp' && countdown > 0) {
      const timer = setInterval(() => setCountdown(prev => prev - 1), 1000);
      return () => clearInterval(timer);
    }
  }, [mode, countdown]);

  const handleSignupSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!name || !phone || !email || !password) {
      setErrorMsg('All fields (Name, Phone, Email, Password) are required.');
      return;
    }

    if (password.length < 6) {
      setErrorMsg('Password should be at least 6 characters.');
      return;
    }

    const res = sendSignupOtp(name, phone, email, password);
    if (res.success) {
      setLastGeneratedOtp(res.simulatedOtp);
      setMode('otp');
      setCountdown(60);
    }
  };

  const handleOtpVerify = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (enteredOtp.length !== 6) {
      setErrorMsg('Please enter the full 6-digit OTP code.');
      return;
    }

    const verified = verifySignupOtp(enteredOtp);
    if (verified) {
      setActiveTab('verdict');
    } else {
      setErrorMsg('Invalid OTP code. Please check the code sent to your email.');
    }
  };

  const handleResendOtp = () => {
    if (!pendingOtpUser) return;
    const res = sendSignupOtp(
      pendingOtpUser.name,
      pendingOtpUser.phone,
      pendingOtpUser.email,
      pendingOtpUser.password || 'password'
    );
    setLastGeneratedOtp(res.simulatedOtp);
    setCountdown(60);
    addToast(`New OTP sent to ${pendingOtpUser.email}`, 'info');
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      setErrorMsg('Please enter your email address.');
      return;
    }
    loginUser(email, password);
    setActiveTab('verdict');
  };

  // If user is already authenticated, show Profile Management Card
  if (user) {
    return (
      <div className="max-w-xl mx-auto py-8">
        <div className="bg-[#0e1627] border border-[#1e2d47] rounded-3xl p-8 shadow-2xl space-y-6 text-center">
          <div className="w-16 h-16 rounded-full bg-[#00E676]/20 border border-[#00E676]/40 flex items-center justify-center mx-auto text-[#00E676]">
            <ShieldCheck className="w-8 h-8" />
          </div>

          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#00E676]/20 text-[#00E676] text-xs font-bold font-mono mb-2">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Email OTP Authenticated</span>
            </div>
            <h2 className="text-2xl font-black text-white">{user.name}</h2>
            <p className="text-xs text-gray-400 font-mono mt-0.5">{user.email}</p>
          </div>

          <div className="bg-[#090e18] p-4 rounded-2xl border border-[#1a263c] text-left text-xs space-y-3 font-mono">
            <div className="flex justify-between items-center py-1 border-b border-[#152033]">
              <span className="text-gray-400">Phone Number:</span>
              <span className="text-white font-semibold">{user.phone}</span>
            </div>
            <div className="flex justify-between items-center py-1 border-b border-[#152033]">
              <span className="text-gray-400">Membership Tier:</span>
              <span className={`font-bold ${user.memberTier === 'vip' ? 'text-[#FFB800]' : 'text-gray-300'}`}>
                {user.memberTier.toUpperCase()}
              </span>
            </div>
            <div className="flex justify-between items-center py-1">
              <span className="text-gray-400">Verdict Access:</span>
              <span className="text-[#00E676] font-bold">
                {user.memberTier === 'vip' ? 'UNLIMITED VIP' : '2 FREE CREDITS PER SESSION'}
              </span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              onClick={toggleVipStatus}
              className={`flex-1 py-3 px-4 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all ${
                user.memberTier === 'vip'
                  ? 'bg-[#152035] hover:bg-[#1d2d4a] text-gray-300 border border-[#233454]'
                  : 'bg-gradient-to-r from-[#FFB800] to-[#FF9100] text-black shadow-lg shadow-[#FFB800]/25'
              }`}
            >
              <Crown className="w-4 h-4" />
              <span>{user.memberTier === 'vip' ? 'Switch to Free Tier' : 'Upgrade to VIP (Instant)'}</span>
            </button>

            <button
              onClick={() => setActiveTab('verdict')}
              className="flex-1 py-3 px-4 bg-[#2962FF] hover:bg-[#1e4cd6] text-white rounded-xl font-bold text-xs shadow-lg shadow-[#2962FF]/25 transition-all"
            >
              Go to Verdict Terminal →
            </button>
          </div>

          <button
            onClick={logoutUser}
            className="text-xs text-gray-500 hover:text-red-400 flex items-center justify-center gap-1 mx-auto"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign out of account</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto py-8">
      <div className="bg-[#0e1627] border border-[#1e2d47] rounded-3xl p-7 shadow-2xl space-y-6">
        
        {/* Switcher Header */}
        <div className="flex bg-[#090e18] p-1 rounded-xl border border-[#19243a]">
          <button
            onClick={() => {
              setMode('signup');
              setErrorMsg('');
            }}
            className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
              mode === 'signup' || mode === 'otp'
                ? 'bg-[#2962FF] text-white shadow'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>Signup</span>
          </button>
          <button
            onClick={() => {
              setMode('login');
              setErrorMsg('');
            }}
            className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
              mode === 'login'
                ? 'bg-[#2962FF] text-white shadow'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>Login</span>
          </button>
        </div>

        {errorMsg && (
          <div className="bg-[#FF3366]/15 border border-[#FF3366]/40 p-3 rounded-xl flex items-center gap-2 text-xs text-[#FF3366]">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* MODE 1: SIGNUP FORM (Name, Phone, Email, Password) */}
        {mode === 'signup' && (
          <form onSubmit={handleSignupSubmit} className="space-y-4">
            <div>
              <h2 className="text-xl font-black text-white tracking-tight">Create GnC Account</h2>
              <p className="text-xs text-gray-400 mt-1">
                Authenticate through Email OTP after registration to unlock predictive signals.
              </p>
            </div>

            {/* Name */}
            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1.5">
                Full Name
              </label>
              <div className="relative">
                <UserIcon className="w-4 h-4 text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="e.g. Alexander Vance"
                  className="w-full bg-[#121c32] border border-[#203150] focus:border-[#2962FF] rounded-xl pl-10 pr-3.5 py-2.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-[#2962FF]"
                />
              </div>
            </div>

            {/* Phone */}
            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1.5">
                Phone Number
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={e => setPhone(e.target.value)}
                  placeholder="+1 (555) 019-2834"
                  className="w-full bg-[#121c32] border border-[#203150] focus:border-[#2962FF] rounded-xl pl-10 pr-3.5 py-2.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-[#2962FF]"
                />
              </div>
            </div>

            {/* Email */}
            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full bg-[#121c32] border border-[#203150] focus:border-[#2962FF] rounded-xl pl-10 pr-3.5 py-2.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-[#2962FF]"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full bg-[#121c32] border border-[#203150] focus:border-[#2962FF] rounded-xl pl-10 pr-3.5 py-2.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-[#2962FF]"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-[#2962FF] hover:bg-[#1e4bd8] text-white font-bold text-xs py-3 rounded-xl shadow-lg shadow-[#2962FF]/25 transition-all flex items-center justify-center gap-2 mt-2"
            >
              <span>Continue to Email OTP</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        )}

        {/* MODE 2: EMAIL OTP AUTHENTICATION */}
        {mode === 'otp' && (
          <form onSubmit={handleOtpVerify} className="space-y-5">
            <div className="text-center">
              <div className="w-12 h-12 rounded-2xl bg-[#00E5FF]/20 border border-[#00E5FF]/40 text-[#00E5FF] flex items-center justify-center mx-auto mb-3">
                <KeyRound className="w-6 h-6 animate-pulse" />
              </div>
              <h2 className="text-lg font-black text-white">Email OTP Verification</h2>
              <p className="text-xs text-gray-300 mt-1">
                Enter the 6-digit authentication code sent to:
              </p>
              <p className="text-xs font-mono font-bold text-[#00E5FF] mt-0.5">
                {pendingOtpUser?.email || email}
              </p>
            </div>

            {/* Quick Helper Badge for instant testing */}
            {lastGeneratedOtp && (
              <div className="bg-[#0b101c] p-3 rounded-xl border border-[#00E5FF]/30 text-center">
                <div className="text-[10px] text-gray-400 uppercase font-mono">
                  ⚡ Simulation Mail Dispatcher
                </div>
                <div className="text-base font-extrabold font-mono text-[#00E676] tracking-widest mt-0.5">
                  {lastGeneratedOtp}
                </div>
                <div className="text-[10px] text-gray-400">
                  (Simulated instant email delivery code)
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-gray-300 text-center mb-2">
                Enter 6-Digit OTP Code
              </label>
              <input
                type="text"
                maxLength={6}
                value={enteredOtp}
                onChange={e => setEnteredOtp(e.target.value.replace(/\D/g, ''))}
                placeholder="123456"
                className="w-full text-center text-2xl font-mono font-bold tracking-[0.4em] bg-[#121c32] border border-[#223354] focus:border-[#00E5FF] rounded-xl py-3 text-white placeholder-gray-600 focus:outline-none focus:ring-1 focus:ring-[#00E5FF]"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-[#00E676] hover:bg-[#00c864] text-black font-extrabold text-xs py-3 rounded-xl shadow-lg shadow-[#00E676]/25 transition-all flex items-center justify-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Verify OTP & Complete Signup</span>
            </button>

            <div className="flex items-center justify-between text-xs text-gray-400 pt-2 font-mono">
              <button
                type="button"
                onClick={() => setMode('signup')}
                className="hover:text-white"
              >
                ← Back to Edit
              </button>

              <button
                type="button"
                disabled={countdown > 0}
                onClick={handleResendOtp}
                className={`flex items-center gap-1 ${countdown > 0 ? 'opacity-50 cursor-not-allowed' : 'text-[#00E5FF] hover:underline'}`}
              >
                <RotateCw className="w-3 h-3" />
                <span>{countdown > 0 ? `Resend in ${countdown}s` : 'Resend OTP'}</span>
              </button>
            </div>
          </form>
        )}

        {/* MODE 3: LOGIN FORM */}
        {mode === 'login' && (
          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <div>
              <h2 className="text-xl font-black text-white tracking-tight">Terminal Login</h2>
              <p className="text-xs text-gray-400 mt-1">
                Access your trading portfolio and saved predictive watchlist.
              </p>
            </div>

            {/* Email */}
            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="trader@gncsignal.io"
                  className="w-full bg-[#121c32] border border-[#203150] focus:border-[#2962FF] rounded-xl pl-10 pr-3.5 py-2.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-[#2962FF]"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full bg-[#121c32] border border-[#203150] focus:border-[#2962FF] rounded-xl pl-10 pr-3.5 py-2.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-[#2962FF]"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-[#2962FF] hover:bg-[#1e4bd8] text-white font-bold text-xs py-3 rounded-xl shadow-lg shadow-[#2962FF]/25 transition-all flex items-center justify-center gap-2 mt-2"
            >
              <span>Sign In to Terminal</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => {
                loginUser('demo.trader@gncsignal.com');
                setActiveTab('verdict');
              }}
              className="w-full bg-[#141e33] hover:bg-[#1a2845] border border-[#203152] text-[#00E5FF] font-semibold text-xs py-2.5 rounded-xl transition-all"
            >
              Instant 1-Click Demo Login
            </button>
          </form>
        )}

      </div>
    </div>
  );
};
