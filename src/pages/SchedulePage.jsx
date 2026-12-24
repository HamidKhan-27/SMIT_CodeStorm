import { useEffect, useMemo, useState } from 'react';
import {
  MapPin,
  Clock,
  Bell,
  BellOff,
  CalendarPlus,
  Zap,
  ZapOff,
  Flame,
  Lightbulb,
  X,
  Search,
} from 'lucide-react';
import { KARACHI_AREAS, getAreaById } from '../data/karachiAreas';
import { DEFAULT_TARIFF_CONFIG } from '../data/tariffs';
import {
  formatCountdown,
  formatTime12h,
  getAreaOutageStatus,
  isPeakHour,
} from '../utils/formatters';
import { useOutagePulse } from '../hooks/useOutagePulse';
import { downloadAreaICS, useReminder } from '../hooks/useReminder';
import OutageTimeline from '../components/schedule/OutageTimeline';
import LivePulsePanel from '../components/schedule/LivePulsePanel';

export default function SchedulePage({ areaId, onAreaChange, onRequireAuth }) {
  const [now, setNow] = useState(() => new Date());
  const [search, setSearch] = useState('');

  // Keep live countdown & timeline needle fresh every 30s
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(timer);
  }, []);

  const area = useMemo(() => getAreaById(areaId), [areaId]);
  const outageStatus = useMemo(() => getAreaOutageStatus(area, now), [area, now]);
  const peakNow = useMemo(() => isPeakHour(now, DEFAULT_TARIFF_CONFIG.peakWindow), [now]);

  const filteredAreas = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return KARACHI_AREAS;
    return KARACHI_AREAS.filter(
      (a) => a.name.toLowerCase().includes(q) || a.zone.toLowerCase().includes(q)
    );
  }, [search]);

  const pulse = useOutagePulse(area.id);
  const reminder = useReminder(area, outageStatus);

  return (
    <div className="space-y-6">
      {/* In-app alert banner (always fires even if OS blocks notifications) */}
      {reminder.inAppAlert && (
        <div className="flex items-start justify-between gap-3 rounded-2xl border border-amber-grid/40 bg-amber-soft px-4 py-3 text-sm">
          <div className="flex items-start gap-2.5">
            <Bell className="mt-0.5 h-4 w-4 shrink-0 text-amber-grid" />
            <div>
              <p className="font-semibold text-ink-primary">{reminder.inAppAlert.title}</p>
              <p className="text-xs text-ink-secondary">{reminder.inAppAlert.body}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={reminder.dismissAlert}
            className="rounded-lg p-1 text-ink-muted hover:text-ink-primary"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Top Row: Area Picker + Peak Badge */}
      <section className="flex flex-col gap-4 rounded-2xl border border-border-subtle bg-surface p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-ink-muted">
            <MapPin className="h-3.5 w-3.5 text-amber-grid" />
            Karachi Load-Shedding Schedule
          </div>
          <h1 className="text-xl font-semibold tracking-tight text-ink-primary">
            {area.name}
          </h1>
          <p className="text-xs text-ink-secondary">
            {area.zone} · {area.feederType} feeder · {area.dailyOutageHours}h scheduled daily
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${
              peakNow
                ? 'border-orange-peak/40 bg-orange-soft text-orange-peak'
                : 'border-border-strong bg-surface-elevated text-ink-secondary'
            }`}
          >
            <Flame className="h-3.5 w-3.5" />
            {peakNow
              ? `Peak Hours Active (${DEFAULT_TARIFF_CONFIG.peakWindow.label})`
              : `Off-Peak · Peak starts 6:00 PM`}
          </span>

          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-ink-muted" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter areas..."
              className="w-40 rounded-xl border border-border-strong bg-surface-elevated py-1.5 pr-3 pl-8 text-xs text-ink-primary placeholder:text-ink-muted outline-none focus:border-amber-grid sm:w-44"
            />
          </div>

          <select
            value={area.id}
            onChange={(e) => onAreaChange(e.target.value)}
            aria-label="Select Karachi neighborhood"
            className="rounded-xl border border-border-strong bg-surface-elevated px-3 py-1.5 text-xs font-medium text-ink-primary outline-none focus:border-amber-grid"
          >
            {filteredAreas.length === 0 ? (
              <option value={area.id}>{area.name}</option>
            ) : (
              filteredAreas.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name} ({item.dailyOutageHours}h)
                </option>
              ))
            )}
          </select>
        </div>
      </section>

      {/* Main Split Grid */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Status + Timeline + Slots + Reminders */}
        <div className="space-y-6 lg:col-span-7">
          {/* Status Hero Card */}
          <section className="space-y-5 rounded-2xl border border-border-subtle bg-surface p-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-xl border ${
                    outageStatus.isOutageNow
                      ? 'border-crimson-out/40 bg-crimson-soft text-crimson-out'
                      : 'border-emerald-safe/30 bg-emerald-soft text-emerald-safe'
                  }`}
                >
                  {outageStatus.isOutageNow ? (
                    <ZapOff className="h-6 w-6" />
                  ) : (
                    <Zap className="h-6 w-6" />
                  )}
                </div>
                <div>
                  <p className="text-xs font-medium uppercase tracking-wider text-ink-muted">
                    Scheduled Grid Status
                  </p>
                  <p className="text-lg font-semibold text-ink-primary">
                    {outageStatus.isExempt
                      ? 'Exempt Feeder — Continuous Supply'
                      : outageStatus.isOutageNow
                        ? `Scheduled Cut · ${outageStatus.activeSlot?.label}`
                        : 'Power Expected On'}
                  </p>
                </div>
              </div>

              {!outageStatus.isExempt && (
                <div className="text-left sm:text-right">
                  <p className="text-[11px] uppercase tracking-wider text-ink-muted">
                    {outageStatus.isOutageNow ? 'Returns in' : 'Next cut in'}
                  </p>
                  <p
                    className={`tabular-nums-mono text-2xl font-semibold ${
                      outageStatus.isOutageNow ? 'text-crimson-out' : 'text-amber-grid'
                    }`}
                  >
                    {formatCountdown(outageStatus.minutesUntilChange)}
                  </p>
                </div>
              )}
            </div>

            <OutageTimeline area={area} now={now} />

            {/* Slot Cards */}
            {area.slots.length > 0 ? (
              <div className="grid gap-2.5 sm:grid-cols-3">
                {area.slots.map((slot) => {
                  const isActive = outageStatus.activeSlot?.start === slot.start;
                  const isNext = !isActive && outageStatus.nextSlot?.start === slot.start;
                  return (
                    <div
                      key={slot.start}
                      className={`rounded-xl border p-3.5 ${
                        isActive
                          ? 'border-crimson-out/50 bg-crimson-soft'
                          : isNext
                            ? 'border-amber-grid/40 bg-amber-soft'
                            : 'border-border-subtle bg-surface-elevated'
                      }`}
                    >
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-medium text-ink-secondary">{slot.label}</span>
                        {isActive && <span className="font-semibold text-crimson-out">Now</span>}
                        {isNext && <span className="font-semibold text-amber-grid">Next</span>}
                      </div>
                      <p className="tabular-nums-mono mt-1.5 inline-flex items-center gap-1.5 text-xs font-semibold text-ink-primary">
                        <Clock className="h-3.5 w-3.5 text-ink-muted" />
                        {formatTime12h(slot.start)} – {formatTime12h(slot.end)}
                      </p>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="rounded-xl border border-emerald-safe/25 bg-emerald-soft px-4 py-3 text-xs text-emerald-safe">
                No daily scheduled load-shedding reported for this area. Watch peak-hour rates (6–10 PM) to keep bills low.
              </div>
            )}

            {/* Smart Tip */}
            <div className="flex items-start gap-2.5 rounded-xl border border-amber-grid/20 bg-amber-soft/70 px-4 py-3 text-xs text-ink-primary">
              <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-amber-grid" />
              <span>
                <strong>Smart scheduling tip:</strong> {area.tip}
              </span>
            </div>
          </section>

          {/* Reminders & Calendar Export */}
          <section className="space-y-4 rounded-2xl border border-border-subtle bg-surface p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-semibold text-ink-primary">
                  Outage Reminders &amp; Calendar Sync
                </h2>
                <p className="mt-0.5 text-xs text-ink-secondary">
                  Get alerted before your next cut so you can charge UPS &amp; fill water tanks on time.
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  reminder.enabled ? reminder.disableReminders() : reminder.enableReminders()
                }
                className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                  reminder.enabled
                    ? 'border border-emerald-safe/40 bg-emerald-soft text-emerald-safe'
                    : 'bg-amber-grid text-[#0B0F14] hover:brightness-110'
                }`}
              >
                {reminder.enabled ? (
                  <>
                    <Bell className="h-3.5 w-3.5" />
                    Reminders On
                  </>
                ) : (
                  <>
                    <BellOff className="h-3.5 w-3.5" />
                    Enable Reminders
                  </>
                )}
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border-subtle pt-4">
              <div className="flex items-center gap-2 text-xs">
                <span className="text-ink-muted">Notify before cut:</span>
                {[10, 15, 30].map((mins) => (
                  <button
                    key={mins}
                    type="button"
                    onClick={() => reminder.setLeadMinutes(mins)}
                    className={`tabular-nums-mono rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
                      reminder.leadMinutes === mins
                        ? 'border-amber-grid/40 bg-amber-soft text-amber-grid'
                        : 'border-border-subtle bg-surface-elevated text-ink-secondary hover:text-ink-primary'
                    }`}
                  >
                    {mins}m
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={reminder.sendTestReminder}
                  className="rounded-xl border border-border-strong bg-surface-elevated px-3 py-1.5 text-xs font-medium text-ink-primary transition hover:bg-surface-hover"
                >
                  Test Alert
                </button>
                {area.slots.length > 0 && (
                  <button
                    type="button"
                    onClick={() => downloadAreaICS(area)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-border-strong bg-surface-elevated px-3 py-1.5 text-xs font-medium text-ink-primary transition hover:bg-surface-hover"
                  >
                    <CalendarPlus className="h-3.5 w-3.5 text-amber-grid" />
                    Export .ics
                  </button>
                )}
              </div>
            </div>
          </section>
        </div>

        {/* Right: Realtime Crowdsourced Pulse */}
        <div className="lg:col-span-5">
          <LivePulsePanel
            area={area}
            areaReports={pulse.areaReports}
            allReports={pulse.reports}
            consensus={pulse.areaConsensus}
            loading={pulse.loading}
            submitting={pulse.submitting}
            error={pulse.error}
            onSubmitReport={pulse.submitReport}
            onRequireAuth={onRequireAuth}
          />
        </div>
      </div>
    </div>
  );
}
