import type { Booking, SiteSettings, Therapist } from "./types";

export interface TimeSlotOption {
  time: string; // "HH:MM"
  label: string; // "10:00 AM"
  available: boolean;
  spotsLeft: number;
}

/**
 * Returns current date ("YYYY-MM-DD") and minutes since midnight in Asia/Kolkata (IST).
 */
export function getNowInDelhi(): { dateStr: string; minutesNow: number } {
  const now = new Date();
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(now);

  const map: Record<string, string> = {};
  for (const p of parts) {
    if (p.type !== "literal") map[p.type] = p.value;
  }

  const dateStr = `${map.year}-${map.month}-${map.day}`;
  const hour = Number(map.hour) % 24;
  const minute = Number(map.minute);
  return { dateStr, minutesNow: hour * 60 + minute };
}

export function timeToMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return (h || 0) * 60 + (m || 0);
}

export function minutesToTime(totalMinutes: number): string {
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

export function formatTime12h(hhmm: string): string {
  const [hStr, mStr] = hhmm.split(":");
  const h = Number(hStr);
  const m = Number(mStr);
  const period = h >= 12 ? "PM" : "AM";
  const displayH = h % 12 === 0 ? 12 : h % 12;
  return `${displayH}:${String(m).padStart(2, "0")} ${period}`;
}

/**
 * Computes how many therapists are available on a given YYYY-MM-DD date.
 */
export function getCapacityForDate(
  dateStr: string,
  settings: SiteSettings,
  therapists: Therapist[]
): number {
  if (settings.holidays.includes(dateStr)) return 0;

  const [y, m, d] = dateStr.split("-").map(Number);
  const weekday = new Date(Date.UTC(y, m - 1, d)).getUTCDay(); // 0..6

  const activeTherapists = therapists.filter(
    (t) => t.is_available && !t.off_days.includes(weekday)
  ).length;

  if (therapists.length === 0) {
    return settings.max_concurrent_therapists;
  }
  return Math.min(activeTherapists, settings.max_concurrent_therapists);
}

/**
 * Generates real-time available slots for a given date & duration.
 * Blocks past dates, closed hours, holidays, and overlapping bookings.
 */
export function generateAvailableSlots(params: {
  date: string;
  durationMinutes: number;
  settings: SiteSettings;
  bookings: Booking[];
  therapists: Therapist[];
}): TimeSlotOption[] {
  const { date, durationMinutes, settings, bookings, therapists } = params;
  const { dateStr: todayDelhi, minutesNow } = getNowInDelhi();

  // Block past dates
  if (date < todayDelhi) {
    return [];
  }

  const capacity = getCapacityForDate(date, settings, therapists);
  if (capacity <= 0) {
    return [];
  }

  const openMin = settings.open_hour * 60;
  const closeMin = settings.close_hour * 60;
  const interval = Math.max(15, settings.slot_interval_minutes || 30);

  const activeDayBookings = bookings.filter(
    (b) => b.booking_date === date && b.status !== "cancelled"
  );

  const slots: TimeSlotOption[] = [];
  const isToday = date === todayDelhi;
  const minAllowedStartToday = minutesNow + 30; // 30-minute lead time

  for (
    let startMin = openMin;
    startMin + durationMinutes <= closeMin;
    startMin += interval
  ) {
    if (isToday && startMin < minAllowedStartToday) {
      continue;
    }

    const endMin = startMin + durationMinutes;
    let overlappingCount = 0;

    for (const b of activeDayBookings) {
      const bStart = timeToMinutes(b.time_slot);
      const bEnd = bStart + b.duration_minutes;
      if (startMin < bEnd && endMin > bStart) {
        overlappingCount++;
      }
    }

    const spotsLeft = Math.max(0, capacity - overlappingCount);
    const time = minutesToTime(startMin);
    slots.push({
      time,
      label: formatTime12h(time),
      available: spotsLeft > 0,
      spotsLeft,
    });
  }

  return slots;
}
