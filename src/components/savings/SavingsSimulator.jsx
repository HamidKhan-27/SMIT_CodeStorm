import { TrendingDown, Check, Sparkles, ShieldCheck, ArrowRight } from 'lucide-react';
import { formatPKR } from '../../utils/formatters';

export default function SavingsSimulator({
  opportunities,
  enabledIds,
  simulation,
  onToggle,
  onApplyBest,
  onClear,
}) {
  const hasSelection = enabledIds.length > 0;

  return (
    <section className="space-y-5 rounded-2xl border border-border-subtle bg-surface p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-ink-muted">
            <TrendingDown className="h-3.5 w-3.5 text-emerald-safe" />
            ROI-Ranked Savings Plan
          </div>
          <h2 className="mt-1 text-base font-semibold text-ink-primary">
            Changes that save the most money
          </h2>
          <p className="mt-0.5 text-xs text-ink-secondary">
            Toggle realistic adjustments below to simulate next month’s bill live.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onApplyBest}
            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-safe/40 bg-emerald-soft px-3 py-1.5 text-xs font-semibold text-emerald-safe transition hover:bg-emerald-safe/25"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Apply top 3
          </button>
          {hasSelection && (
            <button
              type="button"
              onClick={onClear}
              className="rounded-xl border border-border-subtle bg-surface-elevated px-3 py-1.5 text-xs font-medium text-ink-secondary transition hover:text-ink-primary"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Before -> After Live Comparison */}
      <div
        className={`grid gap-4 rounded-2xl border p-4 sm:grid-cols-3 ${
          simulation.recoveredProtected
            ? 'border-emerald-safe/40 bg-emerald-soft'
            : hasSelection
              ? 'border-amber-grid/30 bg-amber-soft/60'
              : 'border-border-subtle bg-surface-elevated'
        }`}
      >
        <div>
          <p className="text-[11px] uppercase tracking-wider text-ink-muted">Current Estimate</p>
          <p className="tabular-nums-mono mt-1 text-lg font-semibold text-ink-primary">
            {formatPKR(simulation.beforeBill.totalPayable)}
          </p>
          <p className="tabular-nums-mono text-xs text-ink-secondary">
            {simulation.beforeUnits} kWh / mo
          </p>
        </div>

        <div className="flex flex-col justify-center">
          <p className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-ink-muted">
            <ArrowRight className="h-3 w-3 text-emerald-safe" />
            Projected After Plan
          </p>
          <p className="tabular-nums-mono mt-1 text-lg font-semibold text-emerald-safe">
            {formatPKR(simulation.afterBill.totalPayable)}
          </p>
          <p className="tabular-nums-mono text-xs text-ink-secondary">
            {simulation.afterUnits} kWh / mo
          </p>
        </div>

        <div className="flex flex-col justify-center sm:text-right">
          <p className="text-[11px] uppercase tracking-wider text-ink-muted">Total Savings</p>
          <p className="tabular-nums-mono mt-1 text-xl font-semibold text-emerald-safe">
            -{formatPKR(simulation.monthlySavingsPKR)}
            <span className="ml-1 text-xs font-normal text-ink-secondary">/mo</span>
          </p>
          <p className="tabular-nums-mono text-xs text-ink-secondary">
            {formatPKR(simulation.annualSavingsPKR)} saved / year
          </p>
        </div>
      </div>

      {simulation.recoveredProtected && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-safe/40 bg-emerald-soft px-4 py-2.5 text-xs font-medium text-emerald-safe">
          <ShieldCheck className="h-4 w-4 shrink-0" />
          Protected-slab status recovered — your projected usage drops safely back to{' '}
          {simulation.afterUnits} kWh/month!
        </div>
      )}

      {/* Interactive Toggle Cards */}
      {opportunities.length === 0 ? (
        <p className="rounded-xl border border-border-subtle bg-surface-elevated px-4 py-6 text-center text-xs text-ink-muted">
          Add or increase appliances above to generate ranked savings opportunities.
        </p>
      ) : (
        <ul className="space-y-2.5">
          {opportunities.map((action, index) => {
            const checked = enabledIds.includes(action.id);
            return (
              <li key={action.id}>
                <button
                  type="button"
                  onClick={() => onToggle(action.id)}
                  className={`flex w-full items-start justify-between gap-4 rounded-xl border p-4 text-left transition ${
                    checked
                      ? 'border-emerald-safe/40 bg-emerald-soft/60'
                      : 'border-border-subtle bg-surface-elevated hover:border-border-strong'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <span
                      className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition ${
                        checked
                          ? 'border-emerald-safe bg-emerald-safe text-[#0B0F14]'
                          : 'border-border-strong bg-surface'
                      }`}
                    >
                      {checked && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
                    </span>

                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="tabular-nums-mono text-[10px] font-medium text-ink-muted">
                          #{index + 1}
                        </span>
                        <span className="text-sm font-medium text-ink-primary">{action.title}</span>
                        {action.savesCliff && (
                          <span className="rounded-full border border-amber-grid/40 bg-amber-soft px-2 py-0.5 text-[10px] font-semibold text-amber-grid">
                            Saves 200 cliff
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-ink-secondary">{action.subtitle}</p>
                      <div className="flex flex-wrap items-center gap-2 text-[10px] text-ink-muted">
                        <span>{action.applianceName}</span>
                        <span>·</span>
                        <span>{action.category}</span>
                        <span>·</span>
                        <span>Comfort impact: {action.comfortImpact}</span>
                      </div>
                    </div>
                  </div>

                  <div className="shrink-0 text-right">
                    <p className="tabular-nums-mono text-sm font-semibold text-emerald-safe">
                      -{formatPKR(action.savedPKR)}
                    </p>
                    <p className="tabular-nums-mono text-[10px] text-ink-muted">
                      -{action.savedUnits} kWh/mo
                    </p>
                  </div>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
