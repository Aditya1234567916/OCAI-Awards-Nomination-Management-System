import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, KeyRound, ShieldCheck, Sparkles, User } from 'lucide-react';
import { extractErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { BrandMark } from '../components/BrandMark';

export function AuthPage({ initialMode = 'login' }: { initialMode?: 'login' | 'register' }) {
  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [organization, setOrganization] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const { login, register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTarget = (location.state as { from?: string } | null)?.from;

  const validate = () => {
    if (mode === 'register') {
      if (fullName.trim().length < 2) return 'Please enter your full name (at least 2 characters).';
      if (phone.trim().length < 7) return 'Please enter a valid mobile number.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return 'Please enter a valid email address.';
    }
    if (password.length < 6) {
      return 'Password must be at least 6 characters.';
    }
    return '';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const validationError = validate();
    if (validationError) {
      setErrorMsg(validationError);
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'login') {
        const loggedUser = await login(email.trim(), password);
        showToast('success', `Welcome back, ${loggedUser.fullName}!`);
        if (loggedUser.role === 'admin') {
          navigate('/admin', { replace: true });
        } else {
          navigate(redirectTarget || '/dashboard', { replace: true });
        }
      } else {
        const newUser = await register({
          fullName: fullName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          password,
          organization: organization.trim(),
        });
        showToast('success', 'Account created!', `Welcome to OCAI Awards 2026, ${newUser.fullName}.`);
        navigate(redirectTarget || '/dashboard', { replace: true });
      }
    } catch (err) {
      const msg = extractErrorMessage(err, 'Authentication failed.');
      setErrorMsg(msg);
      showToast('error', 'Authentication Error', msg);
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (role: 'user' | 'admin') => {
    setMode('login');
    setErrorMsg('');
    if (role === 'admin') {
      setEmail('admin@ocai-awards.test');
      setPassword('AdminPassword123!');
    } else {
      setEmail('aarav@example.test');
      setPassword('UserPassword123!');
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-16">
      <div className="grid lg:grid-cols-12 gap-8 items-stretch">
        {/* Left Gala Narrative Panel */}
        <div className="lg:col-span-5 rounded-3xl p-8 bg-gradient-to-br from-[#2B0A22] via-[#4A153B] to-[#1D0717] text-[#FAF5F0] flex flex-col justify-between shadow-2xl border border-[#C89B3C]/30">
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <BrandMark className="w-11 h-11" />
              <div>
                <p className="text-[11px] font-mono-id uppercase tracking-[0.2em] text-[#F0CD77]">
                  OCAI Awards 2026
                </p>
                <h2 className="font-display text-2xl font-bold">Official Portal Access</h2>
              </div>
            </div>

            <p className="text-sm text-white/80 leading-relaxed">
              Sign in or create an account to nominate visionary individuals, attach guardian consent
              for youth nominees (8–17 years), and monitor committee review status in real time.
            </p>

            <div className="space-y-3 text-xs">
              <div className="flex items-center gap-2.5 text-white/85">
                <Sparkles className="w-4 h-4 text-[#F0CD77] shrink-0" />
                Up to 2 distinct award category nominations per account
              </div>
              <div className="flex items-center gap-2.5 text-white/85">
                <ShieldCheck className="w-4 h-4 text-[#F0CD77] shrink-0" />
                Protected dashboard with JWT security &amp; instant Nomination IDs
              </div>
            </div>
          </div>

          {/* Quick Demo Helper */}
          <div className="mt-8 pt-6 border-t border-white/15 space-y-3">
            <p className="text-[11px] font-mono-id uppercase tracking-wider text-[#F0CD77] flex items-center gap-1.5">
              <KeyRound className="w-3.5 h-3.5" />
              Demo Accounts (Fictional Sample Data)
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2">
              <button
                type="button"
                onClick={() => fillDemo('user')}
                className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 text-left text-xs transition cursor-pointer"
              >
                <span className="flex items-center gap-2 font-semibold">
                  <User className="w-3.5 h-3.5 text-[#F0CD77]" />
                  Fill Customer Demo
                </span>
                <span className="font-mono-id text-[10px] text-white/70">aarav@example.test</span>
              </button>
              <button
                type="button"
                onClick={() => fillDemo('admin')}
                className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 text-left text-xs transition cursor-pointer"
              >
                <span className="flex items-center gap-2 font-semibold">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#F0CD77]" />
                  Fill Admin Jury Demo
                </span>
                <span className="font-mono-id text-[10px] text-white/70">admin@ocai-awards.test</span>
              </button>
            </div>
          </div>
        </div>

        {/* Right Form */}
        <div className="lg:col-span-7 gala-surface rounded-3xl p-7 sm:p-9">
          <div className="flex rounded-2xl bg-[var(--bg-secondary)] p-1 mb-7 border border-[var(--border-subtle)]">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setErrorMsg('');
              }}
              className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition cursor-pointer ${
                mode === 'login'
                  ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)] shadow-sm'
                  : 'text-[var(--text-muted)]'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setErrorMsg('');
              }}
              className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition cursor-pointer ${
                mode === 'register'
                  ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)] shadow-sm'
                  : 'text-[var(--text-muted)]'
              }`}
            >
              Create Account
            </button>
          </div>

          <h1 className="font-display text-3xl font-bold mb-1">
            {mode === 'login' ? 'Welcome Back' : 'Register for OCAI Awards 2026'}
          </h1>
          <p className="text-sm text-[var(--text-muted)] mb-6">
            {mode === 'login'
              ? 'Access your protected portal to submit or track nominations.'
              : 'Create your nominator profile in under a minute.'}
          </p>

          {errorMsg && (
            <div className="mb-5 rounded-2xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-700 dark:text-rose-300">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1.5">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Priya Sharma"
                    className="w-full px-4 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] text-sm focus:outline-none focus:border-[#C89B3C]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1.5">Mobile Number *</label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+1 555-010-2026"
                    className="w-full px-4 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] text-sm focus:outline-none focus:border-[#C89B3C]"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold mb-1.5">Email Address *</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-4 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] text-sm focus:outline-none focus:border-[#C89B3C]"
              />
            </div>

            {mode === 'register' && (
              <div>
                <label className="block text-xs font-semibold mb-1.5">
                  Organization / School <span className="text-[var(--text-muted)]">(Optional)</span>
                </label>
                <input
                  type="text"
                  value={organization}
                  onChange={(e) => setOrganization(e.target.value)}
                  placeholder="e.g. Horizon Youth Collective"
                  className="w-full px-4 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] text-sm focus:outline-none focus:border-[#C89B3C]"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold mb-1.5">Password *</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="w-full px-4 py-2.5 pr-11 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] text-sm focus:outline-none focus:border-[#C89B3C]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 rounded-2xl bg-[#4A153B] text-white hover:bg-[#611C4E] dark:bg-[#E6B951] dark:text-[#1A0D18] dark:hover:bg-[#f0ca6d] font-semibold text-sm shadow-lg transition disabled:opacity-60 cursor-pointer mt-2"
            >
              {submitting
                ? 'Please wait...'
                : mode === 'login'
                ? 'Sign In to Portal'
                : 'Create Account & Continue'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
