import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import {
  UserPlus,
  LogIn,
  Mail,
  Phone,
  User as UserIcon,
  KeyRound,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  RotateCw,
  Crown,
  LogOut,
  ShieldCheck,
  Shield,
} from 'lucide-react';

interface AuthTabsProps {
  initialMode?: 'signup' | 'login';
}

const inputClass =
  'w-full bg-[#121c32] border border-[#203150] focus:border-[#2962FF] rounded-xl pl-10 pr-3.5 py-2.5 text-sm text-white placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-[#2962FF]';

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
    addToast,
  } = useApp();

  const [mode, setMode] = useState<'signup' | 'login' | 'otp'>(
    pendingOtpUser ? 'otp' : initialMode === 'login' || activeTab === 'login' ? 'login' : 'signup'
  );

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [agreePrivacy, setAgreePrivacy] = useState(false);
  const [isAdult, setIsAdult] = useState(false);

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

  useEffect(() => {
    if (mode === 'otp' && countdown > 0) {
      const timer = window.setInterval(() => setCountdown((prev) => prev - 1), 1000);
      return () => window.clearInterval(timer);
    }
  }, [mode, countdown]);

  const isValidEmail = (value: string) => /^\S+@\S+\.\S+$/.test(value.trim());

  const handleSignupSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!name.trim() || !phone.trim() || !email.trim()) {
      setErrorMsg('Name, phone number and email are required.');
      return;
    }
    if (!isValidEmail(email)) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (!isAdult) {
      setErrorMsg('You must be 18 or older to create an account.');
      return;
    }
    if (!agreePrivacy) {
      setErrorMsg('Please accept the privacy notice to create an account.');
      return;
    }

    const res = sendSignupOtp(name.trim(), phone.trim(), email.trim());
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
      setErrorMsg('Please enter the full 6-digit verification code.');
      return;
    }

    const verified = verifySignupOtp(enteredOtp);
    if (verified) {
      setActiveTab('verdict');
    } else {
      setErrorMsg('Invalid verification code. Check the simulated code shown above.');
    }
  };

  const handleResendOtp = () => {
    if (!pendingOtpUser) return;
    const res = sendSignupOtp(pendingOtpUser.name, pendingOtpUser.phone, pendingOtpUser.email);
    setLastGeneratedOtp(res.simulatedOtp);
    setCountdown(60);
    setEnteredOtp('');
    addToast('New simulated code generated.', 'info');
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!isValidEmail(email)) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    loginUser(email.trim());
    setActiveTab('verdict');
  };

  const switchMode = (next: 'signup' | 'login') => {
    setMode(next);
    setErrorMsg('');
  };

  const errorBox = errorMsg ? (
    <div
      id="auth-error"
      role="alert"
      className="bg-[#FF3366]/15 border border-[#FF3366]/40 p-3 rounded-xl flex items-center gap-2 text-xs text-[#FF8099]"
    >
      <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
      <span>{errorMsg}</span>
    </div>
  ) : null;

  // Signed-in profile card
  if (user) {
    return (
      <div className="max-w-xl mx-auto py-8">
        <section
          className="bg-[#0e1627] border border-[#1e2d47] rounded-3xl p-8 shadow-2xl space-y-6 text-center"
          aria-labelledby="profile-heading"
        >
          <div className="w-16 h-16 rounded-full bg-[#00E676]/20 border border-[#00E676]/40 flex items-center justify-center mx-auto text-[#00E676]">
            <ShieldCheck className="w-8 h-8" aria-hidden="true" />
          </div>

          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#00E676]/20 text-[#4ADE80] text-xs font-bold font-mono mb-2">
              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Demo account (simulated OTP)</span>
            </div>
            <h1 id="profile-heading" className="text-2xl font-black text-white">
              {user.name}
            </h1>
            <p className="text-xs text-gray-300 font-mono mt-0.5">{user.email}</p>
          </div>

          <dl className="bg-[#090e18] p-4 rounded-2xl border border-[#1a263c] text-left text-xs space-y-3 font-mono">
            <div className="flex justify-between items-center gap-3 py-1 border-b border-[#152033]">
              <dt className="text-gray-300">Phone number</dt>
              <dd className="text-white font-semibold">{user.phone}</dd>
            </div>
            <div className="flex justify-between items-center gap-3 py-1 border-b border-[#152033]">
              <dt className="text-gray-300">Membership tier</dt>
              <dd
                className={`font-bold ${
                  user.memberTier === 'vip' ? 'text-[#FFB800]' : 'text-gray-200'
                }`}
              >
                {user.memberTier === 'vip' ? 'VIP (demo)' : 'FREE'}
              </dd>
            </div>
            <div className="flex justify-between items-center gap-3 py-1">
              <dt className="text-gray-300">Verdict access</dt>
              <dd className="text-[#4ADE80] font-bold">
                {user.memberTier === 'vip' ? 'UNLIMITED' : '2 FREE VERDICTS'}
              </dd>
            </div>
          </dl>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              type="button"
              onClick={toggleVipStatus}
              className={`flex-1 py-3 px-4 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all ${
                user.memberTier === 'vip'
                  ? 'bg-[#152035] hover:bg-[#1d2d4a] text-gray-200 border border-[#233454]'
                  : 'bg-gradient-to-r from-[#FFB800] to-[#FF9100] text-black shadow-lg'
              }`}
            >
              <Crown className="w-4 h-4" aria-hidden="true" />
              <span>{user.memberTier === 'vip' ? 'Switch to free tier' : 'Switch on demo VIP pass'}</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('verdict')}
              className="flex-1 py-3 px-4 bg-[#2962FF] hover:bg-[#1e4cd6] text-white rounded-xl font-bold text-xs transition-all"
            >
              Go to verdict terminal
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4 pt-1">
            <button
              type="button"
              onClick={() => setActiveTab('privacy')}
              className="text-xs text-[#00E5FF] hover:underline flex items-center gap-1.5"
            >
              <Shield className="w-3.5 h-3.5" aria-hidden="true" />
              Privacy &amp; data controls
            </button>

            <button
              type="button"
              onClick={logoutUser}
              className="text-xs text-gray-300 hover:text-red-300 flex items-center gap-1.5"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              Sign out of account
            </button>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto py-8">
      <div className="bg-[#0e1627] border border-[#1e2d47] rounded-3xl p-7 shadow-2xl space-y-6">
        <div
          className="flex bg-[#090e18] p-1 rounded-xl border border-[#19243a]"
          role="group"
          aria-label="Account mode"
        >
          <button
            type="button"
            onClick={() => switchMode('signup')}
            aria-pressed={mode === 'signup' || mode === 'otp'}
            className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
              mode === 'signup' || mode === 'otp'
                ? 'bg-[#2962FF] text-white shadow'
                : 'text-gray-300 hover:text-white'
            }`}
          >
            <UserPlus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Sign up</span>
          </button>
          <button
            type="button"
            onClick={() => switchMode('login')}
            aria-pressed={mode === 'login'}
            className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
              mode === 'login'
                ? 'bg-[#2962FF] text-white shadow'
                : 'text-gray-300 hover:text-white'
            }`}
          >
            <LogIn className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Log in</span>
          </button>
        </div>

        {errorBox}

        {/* Signup */}
        {mode === 'signup' && (
          <form onSubmit={handleSignupSubmit} className="space-y-4" noValidate>
            <div>
              <h1 className="text-xl font-black text-white tracking-tight">Create a GnC account</h1>
              <p className="text-xs text-gray-300 mt-1">
                Demo signup: after this form, a 6-digit code is generated in your browser. No email
                is sent.
              </p>
            </div>

            <div>
              <label htmlFor="signup-name" className="block text-xs font-semibold text-gray-200 mb-1.5">
                Full name
              </label>
              <div className="relative">
                <UserIcon
                  className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
                <input
                  id="signup-name"
                  type="text"
                  required
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Asha Sharma"
                  aria-invalid={Boolean(errorMsg) || undefined}
                  aria-describedby={errorMsg ? 'auth-error' : undefined}
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <label htmlFor="signup-phone" className="block text-xs font-semibold text-gray-200 mb-1.5">
                Phone number
              </label>
              <div className="relative">
                <Phone
                  className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
                <input
                  id="signup-phone"
                  type="tel"
                  required
                  autoComplete="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  aria-invalid={Boolean(errorMsg) || undefined}
                  aria-describedby={errorMsg ? 'auth-error' : undefined}
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <label htmlFor="signup-email" className="block text-xs font-semibold text-gray-200 mb-1.5">
                Email address
              </label>
              <div className="relative">
                <Mail
                  className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
                <input
                  id="signup-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  aria-invalid={Boolean(errorMsg) || undefined}
                  aria-describedby={errorMsg ? 'auth-error' : undefined}
                  className={inputClass}
                />
              </div>
            </div>

            {/* DPDP: separate, un-ticked consent actions */}
            <fieldset className="space-y-2.5 border border-[#1c2940] rounded-xl p-3 bg-[#0b101c]">
              <legend className="text-[11px] font-semibold text-gray-300 px-1">
                Before you continue
              </legend>

              <div className="flex items-start gap-2.5">
                <input
                  id="signup-adult"
                  type="checkbox"
                  checked={isAdult}
                  onChange={(e) => setIsAdult(e.target.checked)}
                  className="mt-0.5 w-4 h-4 accent-[#2962FF] shrink-0"
                />
                <label htmlFor="signup-adult" className="text-xs text-gray-200 leading-relaxed">
                  I confirm that I am 18 years or older.
                </label>
              </div>

              <div className="flex items-start gap-2.5">
                <input
                  id="signup-privacy"
                  type="checkbox"
                  checked={agreePrivacy}
                  onChange={(e) => setAgreePrivacy(e.target.checked)}
                  aria-describedby="signup-privacy-hint"
                  className="mt-0.5 w-4 h-4 accent-[#2962FF] shrink-0"
                />
                <label htmlFor="signup-privacy" className="text-xs text-gray-200 leading-relaxed">
                  I agree that GnC Signal may store my name, email and phone on this device to
                  create and show my account. I have read the{' '}
                  <button
                    type="button"
                    onClick={() => setActiveTab('privacy')}
                    className="text-[#00E5FF] underline font-semibold"
                  >
                    privacy notice
                  </button>
                  .
                </label>
              </div>
              <p id="signup-privacy-hint" className="text-[11px] text-gray-400 pl-6">
                You can withdraw consent and erase this data at any time in Privacy &amp; Data. No
                password or payment data is collected. Data stays in this browser only.
              </p>
            </fieldset>

            <button
              type="submit"
              className="w-full bg-[#2962FF] hover:bg-[#1e4bd8] text-white font-bold text-sm py-3 rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 mt-2"
            >
              <span>Continue to verification code</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </form>
        )}

        {/* OTP */}
        {mode === 'otp' && (
          <form onSubmit={handleOtpVerify} className="space-y-5" noValidate>
            <div className="text-center">
              <div className="w-12 h-12 rounded-2xl bg-[#00E5FF]/20 border border-[#00E5FF]/40 text-[#00E5FF] flex items-center justify-center mx-auto mb-3">
                <KeyRound className="w-6 h-6" aria-hidden="true" />
              </div>
              <h1 className="text-lg font-black text-white">Verify your email (demo)</h1>
              <p className="text-xs text-gray-200 mt-1">
                Enter the 6-digit verification code for:
              </p>
              <p className="text-xs font-mono font-bold text-[#00E5FF] mt-0.5 break-all">
                {pendingOtpUser?.email || email}
              </p>
            </div>

            {lastGeneratedOtp && (
              <div className="bg-[#0b101c] p-3 rounded-xl border border-[#00E5FF]/30 text-center">
                <div className="text-[11px] text-gray-300 uppercase font-mono">
                  Simulated verification code (not emailed)
                </div>
                <div className="text-base font-extrabold font-mono text-[#4ADE80] tracking-widest mt-0.5">
                  {lastGeneratedOtp}
                </div>
              </div>
            )}

            <div>
              <label
                htmlFor="otp-code"
                className="block text-xs font-semibold text-gray-200 text-center mb-2"
              >
                Enter 6-digit verification code
              </label>
              <input
                id="otp-code"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                value={enteredOtp}
                onChange={(e) => setEnteredOtp(e.target.value.replace(/\D/g, ''))}
                placeholder="123456"
                aria-invalid={Boolean(errorMsg) || undefined}
                aria-describedby={errorMsg ? 'auth-error' : undefined}
                className="w-full text-center text-2xl font-mono font-bold tracking-[0.4em] bg-[#121c32] border border-[#223354] focus:border-[#00E5FF] rounded-xl py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-[#00E5FF]"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-[#00E676] hover:bg-[#00c864] text-black font-extrabold text-sm py-3 rounded-xl shadow-lg transition-all flex items-center justify-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
              <span>Verify and complete signup</span>
            </button>

            <div className="flex items-center justify-between text-xs text-gray-300 pt-2 font-mono">
              <button type="button" onClick={() => switchMode('signup')} className="hover:text-white">
                ← Back to edit
              </button>

              <button
                type="button"
                disabled={countdown > 0}
                onClick={handleResendOtp}
                className={`flex items-center gap-1 ${
                  countdown > 0 ? 'opacity-60 cursor-not-allowed' : 'text-[#00E5FF] hover:underline'
                }`}
              >
                <RotateCw className="w-3 h-3" aria-hidden="true" />
                <span>{countdown > 0 ? `Resend in ${countdown}s` : 'Resend code'}</span>
              </button>
            </div>
          </form>
        )}

        {/* Login */}
        {mode === 'login' && (
          <form onSubmit={handleLoginSubmit} className="space-y-4" noValidate>
            <div>
              <h1 className="text-xl font-black text-white tracking-tight">Terminal login</h1>
              <p className="text-xs text-gray-300 mt-1">
                Demo mode: any valid email signs you in. There is no password and no server check.
              </p>
            </div>

            <div>
              <label htmlFor="login-email" className="block text-xs font-semibold text-gray-200 mb-1.5">
                Email address
              </label>
              <div className="relative">
                <Mail
                  className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
                <input
                  id="login-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="trader@example.com"
                  aria-invalid={Boolean(errorMsg) || undefined}
                  aria-describedby={errorMsg ? 'auth-error' : undefined}
                  className={inputClass}
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-[#2962FF] hover:bg-[#1e4bd8] text-white font-bold text-sm py-3 rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 mt-2"
            >
              <span>Sign in (demo)</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => {
                loginUser('demo.trader@example.com');
                setActiveTab('verdict');
              }}
              className="w-full bg-[#141e33] hover:bg-[#1a2845] border border-[#203152] text-[#00E5FF] font-semibold text-xs py-2.5 rounded-xl transition-all"
            >
              Instant demo login
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
