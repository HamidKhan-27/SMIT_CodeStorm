import { useEffect, useState } from 'react';
import { MailCheck, RefreshCw, LogOut, AlertCircle, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function VerifyEmailGate() {
  const { user, refreshVerificationStatus, resendVerificationEmail, signOutUser } = useAuth();
  const [checking, setChecking] = useState(false);
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const timer = setInterval(() => setCooldown((prev) => Math.max(0, prev - 1)), 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  async function handleCheckVerified() {
    setChecking(true);
    setFeedback(null);
    try {
      const verified = await refreshVerificationStatus();
      if (!verified) {
        setFeedback({
          type: 'error',
          text: 'Still not verified yet. Open the link from your inbox (check Spam/Junk too) and click again.',
        });
      }
    } catch {
      setFeedback({ type: 'error', text: 'Could not refresh status. Please retry.' });
    } finally {
      setChecking(false);
    }
  }

  async function handleResend() {
    setResending(true);
    setFeedback(null);
    try {
      await resendVerificationEmail();
      setCooldown(60);
      setFeedback({
        type: 'success',
        text: 'Verification email sent again. Please check your inbox and Spam folder.',
      });
    } catch (error) {
      setFeedback({ type: 'error', text: error.message });
    } finally {
      setResending(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-12">
      <div className="w-full max-w-md space-y-6 rounded-2xl border border-border-subtle bg-surface p-7 shadow-2xl shadow-black/40">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-amber-grid/30 bg-amber-soft text-amber-grid">
          <MailCheck className="h-6 w-6" />
        </div>

        <div className="space-y-2">
          <h1 className="text-xl font-semibold tracking-tight text-ink-primary">
            Verify your email address
          </h1>
          <p className="text-sm leading-relaxed text-ink-secondary">
            We sent a verification link to{' '}
            <span className="font-medium text-ink-primary">{user?.email}</span>. Click it to unlock
            saved appliances, bill history, and live Karachi outage reporting.
          </p>
        </div>

        {feedback && (
          <div
            className={`flex items-start gap-2.5 rounded-xl border px-3.5 py-3 text-xs ${
              feedback.type === 'success'
                ? 'border-emerald-safe/30 bg-emerald-soft text-emerald-safe'
                : 'border-crimson-out/30 bg-crimson-soft text-crimson-out'
            }`}
          >
            {feedback.type === 'success' ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            ) : (
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            )}
            <span>{feedback.text}</span>
          </div>
        )}

        <div className="space-y-2.5">
          <button
            type="button"
            onClick={handleCheckVerified}
            disabled={checking}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-amber-grid px-4 py-2.5 text-sm font-semibold text-[#0B0F14] transition hover:brightness-110 disabled:opacity-60"
          >
            <RefreshCw className={`h-4 w-4 ${checking ? 'animate-spin' : ''}`} />
            {checking ? 'Checking status...' : "I've verified — Continue"}
          </button>

          <button
            type="button"
            onClick={handleResend}
            disabled={resending || cooldown > 0}
            className="w-full rounded-xl border border-border-strong bg-surface-elevated px-4 py-2.5 text-sm font-medium text-ink-primary transition hover:bg-surface-hover disabled:cursor-not-allowed disabled:opacity-50"
          >
            {cooldown > 0
              ? `Resend link in ${cooldown}s`
              : resending
                ? 'Sending link...'
                : 'Resend verification email'}
          </button>
        </div>

        <div className="flex items-center justify-between border-t border-border-subtle pt-4 text-xs text-ink-muted">
          <span>Check Spam / Promotions if delayed.</span>
          <button
            type="button"
            onClick={signOutUser}
            className="inline-flex items-center gap-1.5 font-medium text-ink-secondary transition hover:text-ink-primary"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign out
          </button>
        </div>
      </div>
    </div>
  );
}
