import { formatTime12h, parseTimeToMinutes } from '../../utils/formatters';

const TOTAL_DAY_MIN = 1440;
const PEAK_START = 18 * 60; // 18:00
const PEAK_END = 22 * 60; // 22:00

function splitOvernightSlot(slot) {
  const start = parseTimeToMinutes(slot.start);
  const end = parseTimeToMinutes(slot.end);
  if (end > start) {
    return [{ start, end, label: slot.label, orig: slot }];
  }
  return [
    { start, end: TOTAL_DAY_MIN, label: slot.label, orig: slot },
    { start: 0, end, label: slot.label, orig: slot },
  ];
}

export default function OutageTimeline({ area, now }) {
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const nowPercent = (nowMinutes / TOTAL_DAY_MIN) * 100;

  const segments = (area?.slots || []).flatMap(splitOvernightSlot);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-medium text-ink-secondary">24-Hour Supply Timeline</span>
        <div className="flex flex-wrap items-center gap-3 text-[11px] text-ink-muted">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-emerald-safe/70" />
            Supply
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-crimson-out" />
            Load-shedding
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-orange-peak/80" />
            Peak (6–10 PM)
          </span>
        </div>
      </div>

      {/* Bar */}
      <div className="relative h-11 w-full overflow-hidden rounded-xl border border-border-strong bg-emerald-safe/15">
        {/* Peak window band */}
        <div
          className="absolute inset-y-0 border-x border-orange-peak/40 bg-orange-peak/15"
          style={{
            left: `${(PEAK_START / TOTAL_DAY_MIN) * 100}%`,
            width: `${((PEAK_END - PEAK_START) / TOTAL_DAY_MIN) * 100}%`,
          }}
          title="Peak tariff window: 6:00 PM – 10:00 PM"
        />

        {/* Scheduled Outage Segments */}
        {segments.map((seg, idx) => (
          <div
            key={`${seg.start}-${idx}`}
            className="absolute inset-y-0 flex items-center justify-center border-x border-crimson-out/60 bg-crimson-out/45 transition hover:bg-crimson-out/60"
            style={{
              left: `${(seg.start / TOTAL_DAY_MIN) * 100}%`,
              width: `${((seg.end - seg.start) / TOTAL_DAY_MIN) * 100}%`,
            }}
            title={`${seg.label}: ${formatTime12h(seg.orig.start)} – ${formatTime12h(seg.orig.end)}`}
          >
            {seg.end - seg.start >= 90 && (
              <span className="truncate px-1 text-[10px] font-medium text-white/90">
                Cut
              </span>
            )}
          </div>
        ))}

        {/* Current Time Needle */}
        <div
          className="absolute inset-y-0 z-10 w-0.5 bg-amber-grid shadow-[0_0_8px_rgba(245,166,35,0.85)]"
          style={{ left: `${nowPercent}%` }}
        >
          <span className="absolute -top-0.5 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-amber-grid" />
        </div>
      </div>

      {/* Hour Ticks */}
      <div className="tabular-nums-mono flex justify-between text-[10px] text-ink-muted">
        <span>12 AM</span>
        <span>4 AM</span>
        <span>8 AM</span>
        <span>12 PM</span>
        <span>4 PM</span>
        <span>8 PM</span>
        <span>12 AM</span>
      </div>
    </div>
  );
}
