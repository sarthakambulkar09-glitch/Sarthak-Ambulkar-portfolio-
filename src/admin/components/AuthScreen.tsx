import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  Copy,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  ShieldCheck
} from 'lucide-react';
import { apiRequest, ApiError, setSessionToken } from '../api';
import type { AdminUser } from '../types';

interface AuthScreenProps {
  initialized: boolean;
  externalError?: string;
  onAuthenticated: (user: AdminUser) => Promise<void> | void;
}

type AuthMode = 'login' | 'setup' | '2fa' | 'forgot' | 'recovery-shown';

export const AuthScreen: React.FC<AuthScreenProps> = ({ initialized, externalError, onAuthenticated }) => {
  const [mode, setMode] = useState<AuthMode>(initialized ? 'login' : 'setup');
  const [email, setEmail] = useState('');
  const [name, setName] = useState('Sarthak Ambulkar');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);

  const [challengeToken, setChallengeToken] = useState('');
  const [totpCode, setTotpCode] = useState('');

  const [recoveryKeyInput, setRecoveryKeyInput] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [generatedRecoveryKey, setGeneratedRecoveryKey] = useState('');
  const [pendingUser, setPendingUser] = useState<AdminUser | null>(null);
  const [copiedRecovery, setCopiedRecovery] = useState(false);

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  const handleSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const res = await apiRequest<{ ok: boolean; user: AdminUser; recoveryKey: string; sessionToken?: string }>(
        '/api/auth/setup',
        {
          method: 'POST',
          body: JSON.stringify({ email, name, password })
        }
      );
      if (res.sessionToken) setSessionToken(res.sessionToken);
      setGeneratedRecoveryKey(res.recoveryKey);
      setPendingUser(res.user);
      setMode('recovery-shown');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unable to initialize admin account.');
    } finally {
      setBusy(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfo('');
    setBusy(true);
    try {
      const res = await apiRequest<{
        ok?: boolean;
        requires2fa?: boolean;
        challengeToken?: string;
        user?: AdminUser;
        sessionToken?: string;
      }>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password, rememberMe })
      });
      if (res.requires2fa && res.challengeToken) {
        setChallengeToken(res.challengeToken);
        setMode('2fa');
        return;
      }
      if (res.sessionToken) setSessionToken(res.sessionToken);
      if (res.user) {
        onAuthenticated(res.user);
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Authentication failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleVerify2fa = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const res = await apiRequest<{ ok: boolean; user: AdminUser; sessionToken?: string }>('/api/auth/verify-2fa', {
        method: 'POST',
        body: JSON.stringify({ challengeToken, code: totpCode })
      });
      if (res.sessionToken) setSessionToken(res.sessionToken);
      onAuthenticated(res.user);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Invalid authenticator code.');
    } finally {
      setBusy(false);
    }
  };

  const handleForgotReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfo('');
    setBusy(true);
    try {
      const res = await apiRequest<{ ok: boolean; message: string; newRecoveryKey: string }>(
        '/api/auth/forgot-password',
        {
          method: 'POST',
          body: JSON.stringify({
            email,
            recoveryKey: recoveryKeyInput,
            newPassword
          })
        }
      );
      setGeneratedRecoveryKey(res.newRecoveryKey);
      setInfo(res.message);
      setPassword('');
      setNewPassword('');
      setRecoveryKeyInput('');
      setMode('recovery-shown');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unable to verify recovery key.');
    } finally {
      setBusy(false);
    }
  };

  const copyRecoveryKey = async () => {
    if (!generatedRecoveryKey || !navigator.clipboard) return;
    await navigator.clipboard.writeText(generatedRecoveryKey);
    setCopiedRecovery(true);
    window.setTimeout(() => setCopiedRecovery(false), 2000);
  };

  return (
    <div className="min-h-screen bg-[#08090C] text-[#F5F7FA] flex flex-col justify-center items-center px-4 py-10 relative overflow-hidden">
      <div
        className="pointer-events-none fixed inset-0 opacity-20"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(85,91,100,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(85,91,100,0.22) 1px, transparent 1px)',
          backgroundSize: '36px 36px'
        }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none fixed top-0 left-1/2 -translate-x-1/2 w-[540px] h-[220px] rounded-full blur-3xl opacity-20 bg-[#DC263B]"
        aria-hidden="true"
      />

      <div className="w-full max-w-md relative z-10">
        <div className="mb-6 flex items-center justify-between">
          <a
            href="/"
            className="inline-flex items-center gap-2 text-xs font-medium text-[#9AA2AE] hover:text-[#F5F7FA] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Return to Portfolio
          </a>
          <span className="text-[11px] font-mono-code uppercase tracking-[0.16em] text-[#9AA2AE]">
            Protected CMS
          </span>
        </div>

        <div className="cms-card p-7 shadow-2xl border border-white/10">
          <div className="flex items-center gap-3.5 mb-6 pb-5 border-b border-white/10">
            <div className="w-11 h-11 rounded-md bg-[#DC263B] text-white font-display text-xl font-bold grid place-items-center tracking-wider shadow-lg shadow-[#DC263B]/25">
              SA
            </div>
            <div>
              <h1 className="font-display text-xl tracking-wide uppercase text-[#F5F7FA]">
                {mode === 'setup'
                  ? 'Initialize Admin Access'
                  : mode === '2fa'
                    ? 'Two-Factor Verification'
                    : mode === 'forgot'
                      ? 'Password Recovery'
                      : mode === 'recovery-shown'
                        ? 'Save Recovery Key'
                        : 'Portfolio Admin Sign In'}
              </h1>
              <p className="text-xs text-[#9AA2AE] mt-0.5">
                {mode === 'setup'
                  ? 'Create your private Super Admin credentials.'
                  : mode === '2fa'
                    ? 'Enter the 6-digit code from your authenticator app.'
                    : mode === 'forgot'
                      ? 'Reset password with your saved one-time recovery key.'
                      : mode === 'recovery-shown'
                        ? 'Store this key offline before continuing.'
                        : 'Server-verified session required for all edits.'}
              </p>
            </div>
          </div>

          {(error || externalError) && (
            <div className="mb-4 rounded-md border border-[#DC263B]/50 bg-[#DC263B]/12 px-3.5 py-2.5 text-xs text-[#FFB3BB] flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-[#DC263B]" />
              <span>{error || externalError}</span>
            </div>
          )}

          {info && (
            <div className="mb-4 rounded-md border border-emerald-500/40 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-200">
              {info}
            </div>
          )}

          {mode === 'setup' && (
            <form onSubmit={handleSetup} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#CBD2DC] mb-1.5" htmlFor="setupName">
                  Display Name
                </label>
                <input
                  id="setupName"
                  type="text"
                  className="cms-input"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#CBD2DC] mb-1.5" htmlFor="setupEmail">
                  Admin Email
                </label>
                <input
                  id="setupEmail"
                  type="email"
                  className="cms-input"
                  placeholder="you@domain.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#CBD2DC] mb-1.5" htmlFor="setupPass">
                  Master Password (min 8 characters)
                </label>
                <div className="relative">
                  <input
                    id="setupPass"
                    type={showPassword ? 'text' : 'password'}
                    className="cms-input pr-10"
                    placeholder="Create strong password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    minLength={8}
                    autoComplete="new-password"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#9AA2AE] hover:text-white p-1"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              <button type="submit" disabled={busy} className="cms-btn cms-btn-primary w-full py-2.5">
                <ShieldCheck className="w-4 h-4" />
                {busy ? 'Initializing...' : 'Create Super Admin Account'}
              </button>
            </form>
          )}

          {mode === 'login' && (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#CBD2DC] mb-1.5" htmlFor="loginEmail">
                  Admin Email
                </label>
                <input
                  id="loginEmail"
                  type="email"
                  className="cms-input"
                  placeholder="admin@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  required
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-semibold text-[#CBD2DC]" htmlFor="loginPassword">
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setError('');
                      setMode('forgot');
                    }}
                    className="text-xs text-[#DC263B] hover:underline font-medium"
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="relative">
                  <input
                    id="loginPassword"
                    type={showPassword ? 'text' : 'password'}
                    className="cms-input pr-10"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="current-password"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#9AA2AE] hover:text-white p-1"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <label className="flex items-center gap-2.5 text-xs text-[#CBD2DC] cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="accent-[#DC263B] rounded"
                />
                Keep this session signed in (HTTP-only cookie)
              </label>

              <button type="submit" disabled={busy} className="cms-btn cms-btn-primary w-full py-2.5">
                <Lock className="w-4 h-4" />
                {busy ? 'Verifying...' : 'Sign In to Dashboard'}
              </button>
            </form>
          )}

          {mode === '2fa' && (
            <form onSubmit={handleVerify2fa} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#CBD2DC] mb-1.5" htmlFor="totpInput">
                  6-Digit Authenticator Code
                </label>
                <input
                  id="totpInput"
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]{6}"
                  maxLength={6}
                  className="cms-input text-center font-mono-code text-lg tracking-[0.35em]"
                  placeholder="000000"
                  value={totpCode}
                  onChange={(e) => setTotpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  required
                />
              </div>
              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setError('');
                    setMode('login');
                  }}
                  className="cms-btn cms-btn-secondary flex-1"
                >
                  Back
                </button>
                <button type="submit" disabled={busy || totpCode.length !== 6} className="cms-btn cms-btn-primary flex-1">
                  {busy ? 'Checking...' : 'Verify Code'}
                </button>
              </div>
            </form>
          )}

          {mode === 'forgot' && (
            <form onSubmit={handleForgotReset} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#CBD2DC] mb-1.5" htmlFor="recEmail">
                  Admin Email
                </label>
                <input
                  id="recEmail"
                  type="email"
                  className="cms-input"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#CBD2DC] mb-1.5" htmlFor="recKey">
                  Saved Recovery Key
                </label>
                <input
                  id="recKey"
                  type="text"
                  className="cms-input font-mono-code uppercase"
                  placeholder="SA-REC-XXXXXXXXXXXX"
                  value={recoveryKeyInput}
                  onChange={(e) => setRecoveryKeyInput(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#CBD2DC] mb-1.5" htmlFor="recNewPass">
                  New Password (min 8 chars)
                </label>
                <input
                  id="recNewPass"
                  type="password"
                  className="cms-input"
                  minLength={8}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                />
              </div>
              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setError('');
                    setMode('login');
                  }}
                  className="cms-btn cms-btn-secondary flex-1"
                >
                  Cancel
                </button>
                <button type="submit" disabled={busy} className="cms-btn cms-btn-primary flex-1">
                  <KeyRound className="w-4 h-4" />
                  {busy ? 'Resetting...' : 'Reset Password'}
                </button>
              </div>
            </form>
          )}

          {mode === 'recovery-shown' && (
            <div className="space-y-4">
              <p className="text-xs text-[#CBD2DC] leading-relaxed">
                Your emergency password-recovery key is shown below once. Save it in a password manager — anyone with
                this key and your email can reset your admin password.
              </p>
              <div className="flex items-center justify-between gap-2 rounded-md border border-[#DC263B]/40 bg-[#0D0F13] px-3.5 py-3">
                <code className="font-mono-code text-sm text-[#F5F7FA] tracking-wider select-all">
                  {generatedRecoveryKey}
                </code>
                <button type="button" onClick={copyRecoveryKey} className="cms-btn cms-btn-secondary py-1.5 px-2.5">
                  {copiedRecovery ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedRecovery ? 'Copied' : 'Copy'}
                </button>
              </div>
              <button
                type="button"
                onClick={() => {
                  if (pendingUser) {
                    onAuthenticated(pendingUser);
                  } else {
                    setMode('login');
                  }
                }}
                className="cms-btn cms-btn-primary w-full py-2.5"
              >
                {pendingUser ? 'Continue to Admin Dashboard' : 'Sign In With New Password'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
