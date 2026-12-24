import { useState } from 'react';
import { Radio, ZapOff, Zap, AlertCircle, CheckCircle2, Clock } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getAreaById } from '../../data/karachiAreas';

function formatRelativeTime(date) {
  const diffSec = Math.max(0, Math.floor((Date.now() - date.getTime()) / 1000));
  if (diffSec < 60) return 'just now';
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export default function LivePulsePanel({
  area,
  areaReports,
  allReports,
  consensus,
  loading,
  submitting,
  error,
  onSubmitReport,
  onRequireAuth,
}) {
  const { isVerified } = useAuth();
  const [feedback, setFeedback] = useState(null);

  async function handleReport(status) {
    setFeedback(null);
    if (!isVerified) {
      onRequireAuth(
        'signin',
        'Sign in with a verified email or Google account to post live Karachi outage reports.'
      );
      return;
    }

    try {
      await onSubmitReport(area.id, status);
      setFeedback({
        type: 'success',
        text:
          status === 'out'
            ? `Reported power out in ${area.name}. Neighbors see this live.`
            : `Reported power restored in ${area.name}. Thanks for updating!`,
      });
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  }

  return (
    <section className="flex flex-col gap-5 rounded-2xl border border-border-subtle bg-surface p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-ink-muted">
            <Radio className="h-3.5 w-3.5 text-amber-grid" />
            Live Community Pulse
          </div>
          <h2 className="mt-1 text-base font-semibold text-ink-primary">
            Real-time status in {area.name}
          </h2>
          <p className="mt-0.5 text-xs text-ink-secondary">
            Powered by Firebase Firestore — reports update live across every open screen.
          </p>
        </div>

        <span
          className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium ${
            consensus.state === 'out'
              ? 'border-crimson-out/40 bg-crimson-soft text-crimson-out'
              : consensus.state === 'back'
                ? 'border-emerald-safe/40 bg-emerald-soft text-emerald-safe'
                : 'border-border-strong bg-surface-elevated text-ink-secondary'
          }`}
        >
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              consensus.state === 'out'
                ? 'animate-pulse bg-crimson-out'
                : consensus.state === 'back'
                  ? 'bg-emerald-safe'
                  : 'bg-ink-muted'
            }`}
          />
          {consensus.state === 'out'
            ? `${consensus.outCount} Out`
            : consensus.state === 'back'
              ? `${consensus.backCount} Back`
              : 'Quiet (90m)'}
        </span>
      </div>

      {/* Action Buttons */}
      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          disabled={submitting}
          onClick={() => handleReport('out')}
          className="flex items-center justify-center gap-2 rounded-xl border border-crimson-out/40 bg-crimson-soft px-4 py-3 text-sm font-semibold text-crimson-out transition hover:bg-crimson-out/25 disabled:opacity-50"
        >
          <ZapOff className="h-4 w-4" />
          Power Out
        </button>
        <button
          type="button"
          disabled={submitting}
          onClick={() => handleReport('back')}
          className="flex items-center justify-center gap-2 rounded-xl border border-emerald-safe/40 bg-emerald-soft px-4 py-3 text-sm font-semibold text-emerald-safe transition hover:bg-emerald-safe/25 disabled:opacity-50"
        >
          <Zap className="h-4 w-4" />
          Power Back
        </button>
      </div>

      {!isVerified && (
        <p className="text-[11px] text-ink-muted">
          Guests can monitor live updates freely. Verified sign-in is required to submit a report (prevents spam).
        </p>
      )}

      {(feedback || error) && (
        <div
          className={`flex items-start gap-2 rounded-xl border px-3.5 py-2.5 text-xs ${
            feedback?.type === 'success'
              ? 'border-emerald-safe/30 bg-emerald-soft text-emerald-safe'
              : 'border-crimson-out/30 bg-crimson-soft text-crimson-out'
          }`}
        >
          {feedback?.type === 'success' ? (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          ) : (
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          )}
          <span>{feedback?.text || error}</span>
        </div>
      )}

      {/* Selected Area Feed */}
      <div className="space-y-2.5">
        <h3 className="text-xs font-medium text-ink-secondary">
          Recent reports — {area.name}
        </h3>
        {loading ? (
          <p className="rounded-xl border border-border-subtle bg-surface-elevated px-4 py-5 text-center text-xs text-ink-muted">
            Connecting to live feed...
          </p>
        ) : areaReports.length === 0 ? (
          <p className="rounded-xl border border-border-subtle bg-surface-elevated px-4 py-5 text-center text-xs text-ink-muted">
            No community reports for {area.name} yet. Tap above to post the first live update!
          </p>
        ) : (
          <ul className="space-y-2">
            {areaReports.slice(0, 5).map((report) => (
              <li
                key={report.id}
                className="flex items-center justify-between rounded-xl border border-border-subtle bg-surface-elevated px-3.5 py-2.5 text-xs"
              >
                <span className="inline-flex items-center gap-2 font-medium text-ink-primary">
                  <span
                    className={`h-2 w-2 rounded-full ${
                      report.status === 'out' ? 'bg-crimson-out' : 'bg-emerald-safe'
                    }`}
                  />
                  {report.status === 'out' ? 'Power went out' : 'Power restored'}
                </span>
                <span className="tabular-nums-mono inline-flex items-center gap-1 text-ink-muted">
                  <Clock className="h-3 w-3" />
                  {formatRelativeTime(report.createdAt)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* City-Wide Pulse Ticker */}
      {allReports.length > 0 && (
        <div className="border-t border-border-subtle pt-4">
          <p className="mb-2 text-[11px] font-medium uppercase tracking-wider text-ink-muted">
            Across Karachi (latest)
          </p>
          <div className="flex flex-wrap gap-2">
            {allReports.slice(0, 4).map((r) => (
              <span
                key={`city-${r.id}`}
                className="inline-flex items-center gap-1.5 rounded-lg border border-border-subtle bg-surface-elevated px-2.5 py-1 text-[11px] text-ink-secondary"
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    r.status === 'out' ? 'bg-crimson-out' : 'bg-emerald-safe'
                  }`}
                />
                {getAreaById(r.areaId).name.split(' (')[0]} · {r.status === 'out' ? 'Out' : 'Back'}
              </span>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
