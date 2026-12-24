import { useCallback, useEffect, useRef, useState } from 'react';
import { formatTime12h, parseTimeToMinutes } from '../utils/formatters';

const STORAGE_KEY = 'bijli_buddy_reminder_prefs';

function loadPrefs() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore storage errors
  }
  return { enabled: false, leadMinutes: 15 };
}

/**
 * Manages browser outage reminder notifications + in-app toast fallback + .ics calendar export.
 */
export function useReminder(area, outageStatus) {
  const [prefs, setPrefs] = useState(loadPrefs);
  const [permission, setPermission] = useState(() =>
    typeof Notification !== 'undefined' ? Notification.permission : 'unsupported'
  );
  const [inAppAlert, setInAppAlert] = useState(null);
  const notifiedKeyRef = useRef('');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
    } catch {
      // ignore storage errors
    }
  }, [prefs]);

  const fireNotification = useCallback((title, body) => {
    setInAppAlert({ title, body, at: Date.now() });

    if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
      try {
        new Notification(title, { body });
      } catch {
        // fallback toast is already visible
      }
    }
  }, []);

  const enableReminders = useCallback(
    async (leadMinutes = prefs.leadMinutes) => {
      if (typeof Notification !== 'undefined' && Notification.permission === 'default') {
        try {
          const result = await Notification.requestPermission();
          setPermission(result);
        } catch {
          // keep in-app alert mode working
        }
      }
      setPrefs({ enabled: true, leadMinutes });
    },
    [prefs.leadMinutes]
  );

  const disableReminders = useCallback(() => {
    setPrefs((prev) => ({ ...prev, enabled: false }));
  }, []);

  const setLeadMinutes = useCallback((leadMinutes) => {
    setPrefs((prev) => ({ ...prev, leadMinutes }));
  }, []);

  const sendTestReminder = useCallback(() => {
    if (!area) return;
    const nextSlot = outageStatus?.nextSlot;
    const message = nextSlot
      ? `${area.name}: ${nextSlot.label} starts at ${formatTime12h(nextSlot.start)}. Charge UPS & finish water motor early.`
      : `${area.name}: Reminders active. You will be alerted ${prefs.leadMinutes} min before scheduled cuts.`;
    fireNotification('Bijli Buddy — Outage Reminder', message);
  }, [area, outageStatus, prefs.leadMinutes, fireNotification]);

  // Trigger automatically when entering the lead window
  useEffect(() => {
    if (!prefs.enabled || !area || !outageStatus?.nextSlot || outageStatus.isOutageNow) return;
    const mins = outageStatus.minutesUntilNext;
    if (mins === null || mins > prefs.leadMinutes || mins <= 0) return;

    const today = new Date().toISOString().slice(0, 10);
    const key = `${today}-${area.id}-${outageStatus.nextSlot.start}-${prefs.leadMinutes}`;
    if (notifiedKeyRef.current === key) return;

    notifiedKeyRef.current = key;
    fireNotification(
      `Power cut in ${mins} min — ${area.name}`,
      `${outageStatus.nextSlot.label} (${formatTime12h(outageStatus.nextSlot.start)}–${formatTime12h(
        outageStatus.nextSlot.end
      )}). Switch off heavy loads and charge phones/UPS.`
    );
  }, [prefs, area, outageStatus, fireNotification]);

  const dismissAlert = useCallback(() => setInAppAlert(null), []);

  return {
    enabled: prefs.enabled,
    leadMinutes: prefs.leadMinutes,
    permission,
    inAppAlert,
    enableReminders,
    disableReminders,
    setLeadMinutes,
    sendTestReminder,
    dismissAlert,
  };
}

/**
 * Exports daily recurring load-shedding slots as a standard .ics calendar file.
 */
export function downloadAreaICS(area) {
  if (!area || !area.slots || area.slots.length === 0) return;

  const now = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  const dateStamp = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}`;

  const events = area.slots.map((slot, idx) => {
    const startMin = parseTimeToMinutes(slot.start);
    const endMin = parseTimeToMinutes(slot.end);
    const sH = pad(Math.floor(startMin / 60));
    const sM = pad(startMin % 60);
    const eH = pad(Math.floor(endMin / 60));
    const eM = pad(endMin % 60);
    const endDay =
      endMin <= startMin
        ? (() => {
            const next = new Date(now.getTime() + 86400000);
            return `${next.getFullYear()}${pad(next.getMonth() + 1)}${pad(next.getDate())}`;
          })()
        : dateStamp;

    return [
      'BEGIN:VEVENT',
      `UID:bijli-buddy-${area.id}-${idx}@karachi`,
      `DTSTART:${dateStamp}T${sH}${sM}00`,
      `DTEND:${endDay}T${eH}${eM}00`,
      'RRULE:FREQ=DAILY',
      `SUMMARY:Load-Shedding — ${area.name} (${slot.label})`,
      `DESCRIPTION:${area.tip}`,
      'BEGIN:VALARM',
      'TRIGGER:-PT15M',
      'ACTION:DISPLAY',
      `DESCRIPTION:Power cut in 15 minutes (${area.name})`,
      'END:VALARM',
      'END:VEVENT',
    ].join('\r\n');
  });

  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Bijli Buddy Karachi//Load-Shedding Schedule//EN',
    ...events,
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `bijli-buddy-${area.id}.ics`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
