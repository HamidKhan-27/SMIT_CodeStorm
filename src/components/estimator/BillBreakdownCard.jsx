import { useState } from 'react';
import { ChevronDown, ChevronUp, Receipt } from 'lucide-react';
import { formatPKR } from '../../utils/formatters';

export default function BillBreakdownCard({ bill, sourceLabel }) {
  const [showSlabs, setShowSlabs] = useState(false);

  const fuelAndQta = bill.fcaCharge + bill.qtaCharge;
  const fixedAndDuty = bill.fixedCharge + bill.electricityDuty;
  const taxesAndFee = bill.gst + bill.tvFee;
  const total = Math.max(1, bill.totalPayable);

  const segments = [
    { key: 'base', label: 'Base Energy', value: bill.baseEnergy, color: 'bg-amber-grid' },
    { key: 'fuel', label: 'FCA + QTA', value: fuelAndQta, color: 'bg-orange-peak' },
    { key: 'fixed', label: 'Fixed + Duty', value: fixedAndDuty, color: 'bg-sky-400' },
    { key: 'tax', label: 'GST + TV Fee', value: taxesAndFee, color: 'bg-crimson-out' },
  ];

  return (
    <section className="space-y-4 rounded-2xl border border-border-subtle bg-surface p-6">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-ink-muted">
          <Receipt className="h-3.5 w-3.5 text-amber-grid" />
          Monthly Bill Breakdown
        </div>
        <span className="tabular-nums-mono text-xs text-ink-muted">
          {formatPKR(bill.effectiveRate)} / unit
        </span>
      </div>

      {/* Stacked proportion bar */}
      <div className="flex h-3 w-full overflow-hidden rounded-full bg-surface-elevated">
        {segments.map((seg) => (
          <div
            key={seg.key}
            className={`${seg.color} transition-all duration-300`}
            style={{ width: `${(seg.value / total) * 100}%` }}
            title={`${seg.label}: ${formatPKR(seg.value)}`}
          />
        ))}
      </div>

      {/* Line items */}
      <ul className="space-y-2.5 text-xs">
        {segments.map((seg) => (
          <li key={seg.key} className="flex items-center justify-between">
            <span className="inline-flex items-center gap-2 text-ink-secondary">
              <span className={`h-2 w-2 rounded-full ${seg.color}`} />
              {seg.label}
            </span>
            <span className="tabular-nums-mono font-medium text-ink-primary">
              {formatPKR(seg.value)}
            </span>
          </li>
        ))}
        <li className="flex items-center justify-between border-t border-border-subtle pt-2.5 text-sm">
          <span className="font-semibold text-ink-primary">Estimated Payable</span>
          <span className="tabular-nums-mono font-semibold text-amber-grid">
            {formatPKR(bill.totalPayable)}
          </span>
        </li>
      </ul>

      {/* Collapsible slab math proof */}
      {bill.slabBreakdown.length > 0 && (
        <div className="border-t border-border-subtle pt-3">
          <button
            type="button"
            onClick={() => setShowSlabs((prev) => !prev)}
            className="flex w-full items-center justify-between text-xs font-medium text-ink-secondary transition hover:text-ink-primary"
          >
            <span>Inspect slab-by-slab math</span>
            {showSlabs ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </button>

          {showSlabs && (
            <ul className="mt-3 space-y-1.5 rounded-xl border border-border-subtle bg-surface-elevated p-3 text-[11px]">
              {bill.slabBreakdown.map((slab) => (
                <li key={slab.id} className="flex items-center justify-between gap-2">
                  <span className="text-ink-secondary">{slab.label}</span>
                  <span className="tabular-nums-mono text-ink-primary">
                    {slab.units} × {slab.rate} = {formatPKR(slab.cost)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      <p className="text-[10px] text-ink-muted">{sourceLabel}</p>
    </section>
  );
}
