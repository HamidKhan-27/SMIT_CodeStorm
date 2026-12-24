import { Minus, Plus, Trash2, Flame } from 'lucide-react';
import { calculateApplianceMonthlyUnits } from '../../utils/billMath';

export default function ApplianceRow({ item, totalUnits, onUpdate, onRemove }) {
  const monthlyUnits = calculateApplianceMonthlyUnits(item);
  const sharePct = totalUnits > 0 ? Math.min(100, (monthlyUnits / totalUnits) * 100) : 0;
  const isActive = item.qty > 0;

  return (
    <div
      className={`rounded-xl border p-4 transition ${
        isActive
          ? 'border-border-strong bg-surface-elevated'
          : 'border-border-subtle bg-surface opacity-70 hover:opacity-100'
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-sm font-medium text-ink-primary">{item.name}</p>
            <span className="tabular-nums-mono rounded bg-surface px-1.5 py-0.5 text-[10px] text-ink-muted">
              {item.watts}W
            </span>
            {item.peakSensitive && (
              <span
                className="inline-flex items-center gap-1 rounded bg-orange-soft px-1.5 py-0.5 text-[10px] font-medium text-orange-peak"
                title="Avoid running heavily during 6–10 PM peak window"
              >
                <Flame className="h-2.5 w-2.5" />
                Peak-sensitive
              </span>
            )}
          </div>
          <p className="text-[11px] text-ink-muted">{item.note || item.category}</p>
        </div>

        <div className="flex items-center gap-3">
          {/* Qty stepper */}
          <div className="flex items-center rounded-lg border border-border-strong bg-surface">
            <button
              type="button"
              aria-label={`Decrease quantity of ${item.name}`}
              onClick={() => onUpdate(item.id, { qty: Math.max(0, item.qty - 1) })}
              className="p-1.5 text-ink-secondary transition hover:text-ink-primary"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <span className="tabular-nums-mono w-7 text-center text-xs font-semibold text-ink-primary">
              {item.qty}
            </span>
            <button
              type="button"
              aria-label={`Increase quantity of ${item.name}`}
              onClick={() => onUpdate(item.id, { qty: Math.min(20, item.qty + 1) })}
              className="p-1.5 text-ink-secondary transition hover:text-ink-primary"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="w-20 text-right">
            <p className="tabular-nums-mono text-sm font-semibold text-ink-primary">
              {monthlyUnits.toFixed(1)}
              <span className="ml-0.5 text-[10px] font-normal text-ink-muted">kWh</span>
            </p>
            <p className="tabular-nums-mono text-[10px] text-ink-muted">
              {sharePct.toFixed(0)}% share
            </p>
          </div>

          {item.isCustom && (
            <button
              type="button"
              onClick={() => onRemove(item.id)}
              aria-label={`Remove ${item.name}`}
              className="rounded-lg p-1.5 text-ink-muted transition hover:bg-crimson-soft hover:text-crimson-out"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Hours slider shown when appliance is active */}
      {isActive && (
        <div className="mt-3 flex items-center gap-3 border-t border-border-subtle pt-3">
          <span className="shrink-0 text-[11px] text-ink-muted">Daily use</span>
          <input
            type="range"
            min={0.1}
            max={24}
            step={0.1}
            value={item.hoursPerDay}
            onChange={(e) => onUpdate(item.id, { hoursPerDay: Number(e.target.value) })}
            className="h-1.5 flex-1 cursor-pointer appearance-none rounded-lg bg-surface accent-amber-grid"
          />
          <span className="tabular-nums-mono w-14 text-right text-xs font-medium text-amber-grid">
            {Number(item.hoursPerDay).toFixed(1)} h/d
          </span>
        </div>
      )}
    </div>
  );
}
