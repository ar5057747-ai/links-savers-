import { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  KeyRound,
  LayoutDashboard,
  LogOut,
  Mail,
  RefreshCw,
  Settings,
  ShieldCheck,
  UserPlus,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useSiteData } from '../context/SiteDataContext';
import { BrandLogo } from '../components/BrandLogo';
import type { AppRoute } from '../components/Navbar';

interface AuthPageProps {
  onNavigate: (route: AppRoute) => void;
}

type AuthTab = 'signin' | 'signup' | 'reset';

function mapAuthError(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes('auth/invalid-credential') || raw.includes('auth/wrong-password') || raw.includes('auth/user-not-found')) {
    return 'Incorrect email or password. Please verify your credentials and try again.';
  }
  if (raw.includes('auth/email-already-in-use')) {
    return 'An account with this email already exists. Try signing in instead.';
  }
  if (raw.includes('auth/weak-password')) {
    return 'Password should be at least 6 characters long.';
  }
  if (raw.includes('auth/invalid-email')) {
    return 'Please enter a valid email address.';
  }
  if (raw.includes('auth/popup-closed-by-user')) {
    return 'Google sign-in popup was closed before completing authentication.';
  }
  if (raw.includes('auth/operation-not-allowed')) {
    return 'Email/Password sign-in is not yet enabled in Firebase Console (Authentication → Sign-in method → Enable Email/Password). You can sign in immediately with Google below.';
  }
  if (raw.includes('auth/too-many-requests')) {
    return 'Too many attempts. Please wait a moment before trying again.';
  }
  return raw;
}

export function AuthPage({ onNavigate }: AuthPageProps) {
  const {
    user,
    isAdmin,
    ownerUid,
    checkingRole,
    signInWithEmail,
    signUpWithEmail,
    signInWithGoogle,
    sendResetPassword,
    resendVerificationEmail,
    refreshVerification,
    claimOwnership,
    logout,
  } = useAuth();
  const { activeConfig } = useSiteData();

  const [tab, setTab] = useState<AuthTab>('signin');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const clearFeedback = () => {
    setErrorMsg(null);
    setSuccessMsg(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearFeedback();

    if (!email.trim()) {
      setErrorMsg('Please enter your email address.');
      return;
    }

    if (tab === 'reset') {
      setSubmitting(true);
      try {
        await sendResetPassword(email);
        setSuccessMsg('Password reset link sent! Check your email inbox.');
      } catch (err) {
        setErrorMsg(mapAuthError(err));
      } finally {
        setSubmitting(false);
      }
      return;
    }

    if (tab === 'signup') {
      if (!displayName.trim()) {
        setErrorMsg('Please enter your name.');
        return;
      }
      if (password.length < 6) {
        setErrorMsg('Password must be at least 6 characters.');
        return;
      }
      if (password !== confirmPassword) {
        setErrorMsg('Passwords do not match.');
        return;
      }
      setSubmitting(true);
      try {
        await signUpWithEmail(email, password, displayName);
        setSuccessMsg('Account created! A verification link has been sent to your email.');
      } catch (err) {
        setErrorMsg(mapAuthError(err));
      } finally {
        setSubmitting(false);
      }
      return;
    }

    // Sign in
    if (!password) {
      setErrorMsg('Please enter your password.');
      return;
    }
    setSubmitting(true);
    try {
      await signInWithEmail(email, password);
    } catch (err) {
      setErrorMsg(mapAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    clearFeedback();
    setSubmitting(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      setErrorMsg(mapAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleResendVerification = async () => {
    clearFeedback();
    setSubmitting(true);
    try {
      await resendVerificationEmail();
      setSuccessMsg('Verification email resent. Please check your inbox and spam folder.');
    } catch (err) {
      setErrorMsg(mapAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleCheckVerification = async () => {
    clearFeedback();
    setSubmitting(true);
    try {
      const verified = await refreshVerification();
      if (verified) {
        setSuccessMsg('Email verified! Your owner status has been refreshed.');
      } else {
        setErrorMsg('Your email is not verified yet. Please open the verification link in your inbox first.');
      }
    } catch (err) {
      setErrorMsg(mapAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleClaim = async () => {
    clearFeedback();
    setSubmitting(true);
    try {
      await claimOwnership();
      setSuccessMsg('Site ownership linked to your verified account.');
    } catch (err) {
      setErrorMsg(mapAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  // Authenticated state UI
  if (user) {
    return (
      <main className="max-w-lg mx-auto px-4 sm:px-6 py-12">
        <div className="glass-card rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6">
          <div className="flex items-center justify-between gap-4">
            <BrandLogo logoUrl={activeConfig.logoUrl} siteName={activeConfig.siteName} size="md" />
            <button
              type="button"
              onClick={() => void logout()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border hover:border-red-400/50 hover:text-red-400 transition-colors cursor-pointer"
              style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </button>
          </div>

          <div
            className="p-4 rounded-2xl border space-y-1"
            style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
          >
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              Signed in as
            </p>
            <p className="font-display font-semibold text-base">
              {user.displayName || 'Authenticated User'}
            </p>
            <p className="text-xs font-mono-tabular" style={{ color: 'var(--accent-bright)' }}>
              {user.email}
            </p>
          </div>

          {errorMsg && (
            <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-400/30 text-red-300 text-xs flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-400/30 text-emerald-300 text-xs flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{successMsg}</span>
            </div>
          )}

          {!user.emailVerified ? (
            <div className="p-5 rounded-2xl border border-amber-400/30 bg-amber-500/10 space-y-4">
              <div className="flex items-start gap-3">
                <Mail className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <h2 className="font-display font-semibold text-sm text-amber-200">
                    Email Verification Required
                  </h2>
                  <p className="text-xs mt-1 leading-relaxed text-amber-100/80">
                    Please verify your email address using the link we sent to{' '}
                    <span className="font-mono-tabular">{user.email}</span> before accessing protected
                    owner controls.
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleCheckVerification}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white transition-colors disabled:opacity-50 cursor-pointer"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${submitting ? 'animate-spin' : ''}`} />
                  I&apos;ve Verified — Refresh
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleResendVerification}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold border hover:border-sky-400/50 transition-colors disabled:opacity-50 cursor-pointer"
                  style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
                >
                  Resend Email
                </button>
              </div>
            </div>
          ) : checkingRole ? (
            <p className="text-xs text-center py-4" style={{ color: 'var(--text-muted)' }}>
              Verifying owner permissions...
            </p>
          ) : isAdmin ? (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl border border-sky-400/30 bg-blue-600/10 flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 text-sky-400 shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold">Verified Site Owner</p>
                  <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                    You have full permissions to edit links, profile, About sections, and theme settings.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate('/admin')}
                  className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-semibold bg-blue-600 hover:bg-blue-500 text-white transition-colors cursor-pointer"
                >
                  <LayoutDashboard className="w-4 h-4" />
                  Admin Dashboard
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('/settings')}
                  className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-semibold border hover:border-sky-400/50 transition-colors cursor-pointer"
                  style={{
                    borderColor: 'var(--border-subtle)',
                    backgroundColor: 'var(--bg-surface)',
                  }}
                >
                  <Settings className="w-4 h-4 text-sky-400" />
                  Site Settings
                </button>
              </div>
            </div>
          ) : !ownerUid ? (
            <div className="p-5 rounded-2xl border border-blue-400/30 bg-blue-600/10 space-y-3">
              <h2 className="font-display font-semibold text-sm">Claim Site Ownership</h2>
              <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                No owner has been bound to this sengraLINKS instance yet. Claim ownership to unlock
                the Admin Dashboard and Settings.
              </p>
              <button
                type="button"
                disabled={submitting}
                onClick={handleClaim}
                className="w-full py-2.5 rounded-xl text-sm font-semibold bg-blue-600 hover:bg-blue-500 text-white transition-colors disabled:opacity-50 cursor-pointer"
              >
                {submitting ? 'Claiming...' : 'Claim Ownership & Continue'}
              </button>
            </div>
          ) : (
            <div className="p-5 rounded-2xl border border-red-400/25 bg-red-500/10 space-y-3">
              <h2 className="font-display font-semibold text-sm text-red-200">
                Owner Access Restricted
              </h2>
              <p className="text-xs leading-relaxed text-red-100/80">
                This website is already managed by its authorized owner. Public visitors and other
                accounts can only view and open published links.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('/')}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-white/10 hover:bg-white/15 text-white transition-colors cursor-pointer"
              >
                Return to Public Profile
              </button>
            </div>
          )}
        </div>
      </main>
    );
  }

  return (
    <main className="max-w-md mx-auto px-4 sm:px-6 py-10 sm:py-14">
      <div className="glass-card rounded-3xl p-6 sm:p-8 shadow-2xl">
        <div className="text-center mb-6">
          <div className="flex justify-center mb-3">
            <BrandLogo logoUrl={activeConfig.logoUrl} siteName={activeConfig.siteName} size="md" />
          </div>
          <h1 className="font-display text-2xl font-bold tracking-tight">
            {tab === 'signin'
              ? 'Owner Sign In'
              : tab === 'signup'
                ? 'Create Account'
                : 'Reset Password'}
          </h1>
          <p className="text-xs mt-1.5" style={{ color: 'var(--text-muted)' }}>
            {tab === 'signin'
              ? 'Authenticate to manage links, profile & site settings'
              : tab === 'signup'
                ? 'Register with email verification powered by Firebase Auth'
                : 'Enter your email address to receive a password reset link'}
          </p>
        </div>

        {/* Mode Segmented Tabs */}
        <div
          className="grid grid-cols-3 gap-1 p-1 rounded-xl mb-6 border"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <button
            type="button"
            onClick={() => {
              setTab('signin');
              clearFeedback();
            }}
            className={`py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              tab === 'signin' ? 'bg-blue-600 text-white' : 'hover:text-sky-400'
            }`}
            style={tab !== 'signin' ? { color: 'var(--text-muted)' } : undefined}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('signup');
              clearFeedback();
            }}
            className={`py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              tab === 'signup' ? 'bg-blue-600 text-white' : 'hover:text-sky-400'
            }`}
            style={tab !== 'signup' ? { color: 'var(--text-muted)' } : undefined}
          >
            Sign Up
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('reset');
              clearFeedback();
            }}
            className={`py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              tab === 'reset' ? 'bg-blue-600 text-white' : 'hover:text-sky-400'
            }`}
            style={tab !== 'reset' ? { color: 'var(--text-muted)' } : undefined}
          >
            Forgot
          </button>
        </div>

        {errorMsg && (
          <div className="mb-4 p-3.5 rounded-xl bg-red-500/10 border border-red-400/30 text-red-300 text-xs flex items-start gap-2.5 leading-relaxed">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div className="mb-4 p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-400/30 text-emerald-300 text-xs flex items-start gap-2.5 leading-relaxed">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{successMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {tab === 'signup' && (
            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                Full Name
              </label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                maxLength={80}
                placeholder="Sengra Studio"
                required
                className="w-full px-3.5 py-2.5 rounded-xl text-sm border outline-none focus:border-sky-400 transition-colors"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-primary)',
                }}
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>
              Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              maxLength={160}
              placeholder="you@example.com"
              required
              className="w-full px-3.5 py-2.5 rounded-xl text-sm border outline-none focus:border-sky-400 transition-colors"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            />
          </div>

          {tab !== 'reset' && (
            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                minLength={6}
                className="w-full px-3.5 py-2.5 rounded-xl text-sm border outline-none focus:border-sky-400 transition-colors"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-primary)',
                }}
              />
            </div>
          )}

          {tab === 'signup' && (
            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                Confirm Password
              </label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                required
                minLength={6}
                className="w-full px-3.5 py-2.5 rounded-xl text-sm border outline-none focus:border-sky-400 transition-colors"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-primary)',
                }}
              />
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 rounded-xl text-sm font-semibold bg-blue-600 hover:bg-blue-500 text-white transition-colors disabled:opacity-50 inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            {tab === 'signup' ? (
              <UserPlus className="w-4 h-4" />
            ) : tab === 'reset' ? (
              <KeyRound className="w-4 h-4" />
            ) : null}
            {submitting
              ? 'Processing...'
              : tab === 'signin'
                ? 'Sign In'
                : tab === 'signup'
                  ? 'Create Account'
                  : 'Send Reset Link'}
          </button>
        </form>

        <div className="my-5 flex items-center gap-3">
          <div className="h-px flex-1" style={{ backgroundColor: 'var(--border-subtle)' }} />
          <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
            or continue with
          </span>
          <div className="h-px flex-1" style={{ backgroundColor: 'var(--border-subtle)' }} />
        </div>

        <button
          type="button"
          disabled={submitting}
          onClick={handleGoogleSignIn}
          className="w-full py-2.5 px-4 rounded-xl text-sm font-semibold border hover:border-sky-400/50 transition-colors inline-flex items-center justify-center gap-2.5 cursor-pointer disabled:opacity-50"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
            color: 'var(--text-primary)',
          }}
        >
          <svg viewBox="0 0 24 24" className="w-4 h-4" aria-hidden="true">
            <path
              fill="#4285F4"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09Z"
            />
            <path
              fill="#34A853"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23Z"
            />
            <path
              fill="#FBBC05"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62Z"
            />
            <path
              fill="#EA4335"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53Z"
            />
          </svg>
          Sign in with Google
        </button>
      </div>
    </main>
  );
}
