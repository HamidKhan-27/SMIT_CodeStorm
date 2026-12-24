export function formatPKR(amount) {
  const num = Math.round(Number(amount) || 0);
  return `Rs. ${num.toLocaleString('en-PK')}`;
}

export function formatUnits(units) {
  const num = Number(units) || 0;
  return `${Math.round(num)} kWh`;
}

export function formatTime12h(hhmm) {
  const [hStr, mStr] = hhmm.split(':');
  const h = Number(hStr);
  const m = Number(mStr);
  const suffix = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${String(m).padStart(2, '0')} ${suffix}`;
}

export function formatCountdown(totalMinutes) {
  const clamped = Math.max(0, Math.round(totalMinutes));
  const hrs = Math.floor(clamped / 60);
  const mins = clamped % 60;
  if (hrs === 0) return `${mins}m`;
  if (mins === 0) return `${hrs}h`;
  return `${hrs}h ${mins}m`;
}

export function parseTimeToMinutes(hhmm) {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

/**
 * Evaluates a Karachi area's current load-shedding state relative to `now`
 * (including overnight slots that cross midnight like 22:30 -> 00:30).
 */
export function getAreaOutageStatus(area, now = new Date()) {
  if (!area || !area.slots || area.slots.length === 0) {
    return {
      isOutageNow: false,
      isExempt: true,
      activeSlot: null,
      nextSlot: null,
      minutesUntilChange: null,
      minutesUntilNext: null,
    };
  }

  const nowMin = now.getHours() * 60 + now.getMinutes();

  for (const slot of area.slots) {
    const start = parseTimeToMinutes(slot.start);
    let end = parseTimeToMinutes(slot.end);
    let current = nowMin;

    if (end <= start) {
      // Crosses midnight
      end += 1440;
      if (current < start) current += 1440;
    }

    if (current >= start && current < end) {
      return {
        isOutageNow: true,
        isExempt: false,
        activeSlot: slot,
        nextSlot: null,
        minutesUntilChange: end - current,
        minutesUntilNext: 0,
      };
    }
  }

  // Find next upcoming slot (wrapping to tomorrow)
  let bestSlot = null;
  let bestDelta = Infinity;

  for (const slot of area.slots) {
    const start = parseTimeToMinutes(slot.start);
    let delta = start - nowMin;
    if (delta < 0) delta += 1440;
    if (delta < bestDelta) {
      bestDelta = delta;
      bestSlot = slot;
    }
  }

  return {
    isOutageNow: false,
    isExempt: false,
    activeSlot: null,
    nextSlot: bestSlot,
    minutesUntilChange: bestDelta,
    minutesUntilNext: bestDelta,
  };
}

/**
 * Checks whether current time falls within the peak tariff window (6 PM – 10 PM).
 */
export function isPeakHour(now = new Date(), peakWindow = { start: '18:00', end: '22:00' }) {
  const nowMin = now.getHours() * 60 + now.getMinutes();
  return nowMin >= parseTimeToMinutes(peakWindow.start) && nowMin < parseTimeToMinutes(peakWindow.end);
}
