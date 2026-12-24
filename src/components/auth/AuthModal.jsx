import { useState } from 'react';
import { X, Zap, ShieldCheck, AlertCircle, CheckCircle2, ArrowRight, Eye } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function AuthModal({ open, onClose, initialMode = 'signin', reason }) {
  const { signInWithEmail, signUpWithEmail, signInWithGoogle, signInAsGuest, sendPasswordReset } =
    useAuth();

  const [mode, setMode] = useState(initialMode); // 'signin' | 'signup' | 'reset'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(null);

  if (!open) return null;

  async function handleSubmit(e) {
    e.preventDefault();
    setBusy(true);
    setMessage(null);
    try {
      if (mode === 'signup') {
        await signUpWithEmail({ name, email, password });
        onClose?.();
      } else if (mode === 'signin') {
        await signInWithEmail({ email, password });
        onClose?.();
      } else {
        await sendPasswordReset(email);
        setMessage({
          type: 'success',
          text: 'Password reset link sent. Check your email inbox.',
        });
      }
    } catch (error) {
      setMessage({ type: 'error', text: error.message });
    } finally {
      setBusy(false);
    }
  }

  async function handleGoogle() {
    setBusy(true);
    setMessage(null);
    try {
      await signInWithGoogle();
      onClose?.();
    } catch (error) {
      setMessage({ type: 'error', text: error.message });
    } finally {
      setBusy(false);
    }
  }

  async function handleGuest() {
    setBusy(true);
    setMessage(null);
    try {
      await signInAsGuest();
      onClose?.();
    } catch (error) {
      setMessage({ type: 'error', text: error.message });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4 py-6 backdrop-blur-sm">
      <div className="relative w-full max-w-md space-y-5 rounded-2xl border border-border-strong bg-surface p-6 shadow-2xl shadow-black/60 sm:p-7">
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sign in dialog"
            className="absolute top-4 right-4 rounded-lg p-1.5 text-ink-muted transition hover:bg-surface-elevated hover:text-ink-primary"
          >
            <X className="h-4 w-4" />
          </button>
        )}

        <div className="space-y-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-amber-grid/30 bg-amber-soft text-amber-grid">
              <Zap className="h-4 w-4" strokeWidth={2.3} />
            </div>
            <span className="text-base font-semibold tracking-tight text-ink-primary">
              Bijli Buddy
            </span>
          </div>
          <h2 className="pt-1 text-lg font-semibold text-ink-primary">
            {mode === 'signup'
              ? 'Create a verified household account'
              : mode === 'reset'
                ? 'Reset your password'
                : 'Sign in to Bijli Buddy'}
          </h2>
          {reason && (
            <p className="rounded-lg border border-amber-grid/25 bg-amber-soft px-3 py-2 text-xs text-amber-200">
              {reason}
            </p>
          )}
        </div>

        {/* Mode Tabs */}
        {mode !== 'reset' && (
          <div className="grid grid-cols-2 rounded-xl border border-border-subtle bg-surface-elevated p-1 text-xs font-medium">
            <button
              type="button"
              onClick={() => {
                setMode('signin');
                setMessage(null);
              }}
              className={`rounded-lg py-2 transition ${
                mode === 'signin'
                  ? 'bg-surface text-ink-primary shadow-sm'
                  : 'text-ink-muted hover:text-ink-secondary'
              }`}
            >
              Sign in
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('signup');
                setMessage(null);
              }}
              className={`rounded-lg py-2 transition ${
                mode === 'signup'
                  ? 'bg-surface text-ink-primary shadow-sm'
                  : 'text-ink-muted hover:text-ink-secondary'
              }`}
            >
              Create account
            </button>
          </div>
        )}

        {message && (
          <div
            className={`flex items-start gap-2 rounded-xl border px-3.5 py-2.5 text-xs ${
              message.type === 'success'
                ? 'border-emerald-safe/30 bg-emerald-soft text-emerald-safe'
                : 'border-crimson-out/30 bg-crimson-soft text-crimson-out'
            }`}
          >
            {message.type === 'success' ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            ) : (
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            )}
            <span>{message.text}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {mode === 'signup' && (
            <div>
              <label className="mb-1.5 block text-xs font-medium text-ink-secondary">
                Full name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Ayesha Khan"
                className="w-full rounded-xl border border-border-strong bg-surface-elevated px-3.5 py-2.5 text-sm text-ink-primary placeholder:text-ink-muted outline-none transition focus:border-amber-grid"
              />
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-xs font-medium text-ink-secondary">
              Email address
            </label>
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="w-full rounded-xl border border-border-strong bg-surface-elevated px-3.5 py-2.5 text-sm text-ink-primary placeholder:text-ink-muted outline-none transition focus:border-amber-grid"
            />
          </div>

          {mode !== 'reset' && (
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label className="text-xs font-medium text-ink-secondary">Password</label>
                {mode === 'signin' && (
                  <button
                    type="button"
                    onClick={() => {
                      setMode('reset');
                      setMessage(null);
                    }}
                    className="text-xs text-amber-grid hover:underline"
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <input
                type="password"
                required
                minLength={mode === 'signup' ? 8 : 6}
                autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={mode === 'signup' ? 'Minimum 8 characters' : 'Enter password'}
                className="w-full rounded-xl border border-border-strong bg-surface-elevated px-3.5 py-2.5 text-sm text-ink-primary placeholder:text-ink-muted outline-none transition focus:border-amber-grid"
              />
            </div>
          )}

          {mode === 'signup' && (
            <p className="flex items-center gap-1.5 text-[11px] text-ink-muted">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-safe" />
              A verification link will be emailed to activate your account.
            </p>
          )}

          <button
            type="submit"
            disabled={busy}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-amber-grid px-4 py-2.5 text-sm font-semibold text-[#0B0F14] transition hover:brightness-110 disabled:opacity-60"
          >
            {busy
              ? 'Please wait...'
              : mode === 'signup'
                ? 'Create account & send link'
                : mode === 'reset'
                  ? 'Send reset link'
                  : 'Sign in'}
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        {mode === 'reset' ? (
          <button
            type="button"
            onClick={() => {
              setMode('signin');
              setMessage(null);
            }}
            className="w-full text-center text-xs font-medium text-ink-secondary hover:text-ink-primary"
          >
            Back to sign in
          </button>
        ) : (
          <>
            <div className="flex items-center gap-3 text-[11px] uppercase tracking-wider text-ink-muted">
              <span className="h-px flex-1 bg-border-subtle" />
              or continue with
              <span className="h-px flex-1 bg-border-subtle" />
            </div>

            <div className="grid gap-2.5 sm:grid-cols-2">
              <button
                type="button"
                disabled={busy}
                onClick={handleGoogle}
                className="flex items-center justify-center gap-2 rounded-xl border border-border-strong bg-surface-elevated px-3 py-2.5 text-xs font-medium text-ink-primary transition hover:bg-surface-hover disabled:opacity-60"
              >
                <span className="font-semibold text-amber-grid">G</span>
                Google
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={handleGuest}
                className="flex items-center justify-center gap-2 rounded-xl border border-border-subtle bg-surface-elevated px-3 py-2.5 text-xs font-medium text-ink-secondary transition hover:bg-surface-hover hover:text-ink-primary disabled:opacity-60"
              >
                <Eye className="h-3.5 w-3.5" />
                Guest preview
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
