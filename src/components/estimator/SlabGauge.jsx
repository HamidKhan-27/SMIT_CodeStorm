import { ShieldCheck, ShieldAlert } from 'lucide-react';
import { formatPKR } from '../../utils/formatters';

export default function SlabGauge({ bill, afterBill = null, wasProtectedLast6Months = true, threshold = 200 }) {
  const displayBill = afterBill || bill;
  const maxScale = Math.max(300, Math.ceil((Math.max(bill.units, afterBill?.units || 0) + 40) / 100) * 100);
  const clampPct = (u) => Math.min(1, Math.max(0, u / maxScale));

  const currentPct = clampPct(displayBill.units);
  const cliffPct = clampPct(threshold);

  // Semi-circle geometry
  const radius = 84;
  const strokeWidth = 14;
  const cx = 110;
  const cy = 104;
  const circumference = Math.PI * radius; // half-circle length
  const dashOffset = circumference * (1 - currentPct);

  // Cliff tick coordinates along top half-circle
  const cliffAngle = Math.PI * (1 - cliffPct);
  const tickInner = radius - 11;
  const tickOuter = radius + 11;
  const tx1 = cx + tickInner * Math.cos(cliffAngle);
  const ty1 = cy - tickInner * Math.sin(cliffAngle);
  const tx2 = cx + tickOuter * Math.cos(cliffAngle);
  const ty2 = cy - tickOuter * Math.sin(cliffAngle);

  const isExceeded = displayBill.cliffStatus === 'exceeded';
  const isDanger = displayBill.cliffStatus === 'danger';
  const strokeColor = isExceeded
    ? '#ef4444'
    : isDanger
      ? '#f97316'
      : displayBill.isProtected
        ? '#10b981'
        : '#f5a623';

  return (
    <div className="flex flex-col items-center rounded-2xl border border-border-subtle bg-surface p-6">
      <div className="flex w-full items-center justify-between text-xs">
        <span className="font-medium uppercase tracking-wider text-ink-muted">
          Unit Budget Gauge
        </span>
        <span
          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
            isExceeded
              ? 'border-crimson-out/40 bg-crimson-soft text-crimson-out'
              : isDanger
                ? 'border-orange-peak/40 bg-orange-soft text-orange-peak'
                : displayBill.isProtected
                  ? 'border-emerald-safe/30 bg-emerald-soft text-emerald-safe'
                  : 'border-amber-grid/30 bg-amber-soft text-amber-grid'
          }`}
        >
          {isExceeded || isDanger ? (
            <ShieldAlert className="h-3 w-3" />
          ) : (
            <ShieldCheck className="h-3 w-3" />
          )}
          {isExceeded
            ? 'Cliff Crossed'
            : isDanger
              ? 'Cliff Warning'
              : displayBill.isProtected
                ? 'Protected Safe'
                : 'Non-Protected'}
        </span>
      </div>

      {/* Arc SVG */}
      <div className="relative mt-2 w-full max-w-[260px]">
        <svg viewBox="0 0 220 120" className="h-auto w-full overflow-visible">
          {/* Background track */}
          <path
            d={`M ${cx - radius} ${cy} A ${radius} ${radius} 0 0 1 ${cx + radius} ${cy}`}
            fill="none"
            stroke="#222c3a"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
          />
          {/* Progress arc */}
          <path
            d={`M ${cx - radius} ${cy} A ${radius} ${radius} 0 0 1 ${cx + radius} ${cy}`}
            fill="none"
            stroke={strokeColor}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            style={{ transition: 'stroke-dashoffset 450ms ease, stroke 300ms ease' }}
          />
          {/* 200-unit protected threshold marker */}
          {wasProtectedLast6Months && (
            <g>
              <line
                x1={tx1}
                y1={ty1}
                x2={tx2}
                y2={ty2}
                stroke="#f5a623"
                strokeWidth={2.5}
                strokeLinecap="round"
              />
            </g>
          )}
        </svg>

        {/* Center Readout */}
        <div className="pointer-events-none absolute inset-x-0 bottom-2 text-center">
          <p className="tabular-nums-mono text-3xl font-semibold tracking-tight text-ink-primary">
            {displayBill.units}
            <span className="ml-1 text-sm font-normal text-ink-muted">kWh</span>
          </p>
          <p className="tabular-nums-mono mt-0.5 text-xs text-ink-secondary">
            {formatPKR(displayBill.totalPayable)} / mo
          </p>
        </div>
      </div>

      {/* Contextual cliff guidance */}
      <div className="mt-4 w-full rounded-xl border border-border-subtle bg-surface-elevated px-4 py-3 text-center text-xs leading-relaxed text-ink-secondary">
        {isExceeded ? (
          <>
            <strong className="text-crimson-out">
              +{Math.abs(displayBill.unitsFromCliff)} units over the {threshold}-unit limit.
            </strong>{' '}
            This adds roughly{' '}
            <strong className="tabular-nums-mono text-ink-primary">
              {formatPKR(displayBill.cliffPenaltyPKR)}
            </strong>{' '}
            above a safe protected bill. Enable savings below to drop back under {threshold}.
          </>
        ) : isDanger ? (
          <>
            Only <strong className="text-orange-peak">{displayBill.unitsFromCliff} units</strong>{' '}
            away from losing protected rates — crossing {threshold} jumps the bill sharply.
          </>
        ) : displayBill.isProtected ? (
          <>
            Comfortable <strong className="text-emerald-safe">{displayBill.unitsFromCliff} units</strong>{' '}
            buffer below the {threshold}-unit protected threshold.
          </>
        ) : (
          <>
            Estimated effective rate:{' '}
            <strong className="tabular-nums-mono text-ink-primary">
              {formatPKR(displayBill.effectiveRate)} / unit
            </strong>
            . Next slab starts in {displayBill.unitsToNextSlab ?? '—'} units.
          </>
        )}
      </div>
    </div>
  );
}
