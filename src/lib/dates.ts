// Small, dependency-free date helpers. Dates are local wall-clock values
// ("2026-12-08", "2026-12-08T09:40:00"), as a clinic's schedule is.

export function startOfToday(): Date {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

export function addDays(date: Date, days: number): Date {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

const pad = (n: number) => String(n).padStart(2, '0');

export function isoDate(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function isoDateTime(d: Date): string {
  return `${isoDate(d)}T${pad(d.getHours())}:${pad(d.getMinutes())}:00`;
}

/** Day offset from today plus "HH:MM" -> local ISO date-time. */
export function dayAt(offset: number, time = '09:00'): string {
  const [h, m] = time.split(':').map(Number);
  const d = addDays(startOfToday(), offset);
  d.setHours(h, m, 0, 0);
  return isoDateTime(d);
}

export function dayIso(offset: number): string {
  return isoDate(addDays(startOfToday(), offset));
}

export function parse(value: string): Date {
  // Treat date-only strings as local midnight, not UTC.
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const [y, m, d] = value.split('-').map(Number);
    return new Date(y, m - 1, d);
  }
  return new Date(value);
}

export function daysBetween(a: Date, b: Date): number {
  const ms = new Date(b).setHours(0, 0, 0, 0) - new Date(a).setHours(0, 0, 0, 0);
  return Math.round(ms / 86_400_000);
}

export function daysFromToday(value: string): number {
  return daysBetween(startOfToday(), parse(value));
}

const fmt = (opts: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('en-US', opts);
const F = {
  long: fmt({ weekday: 'long', month: 'long', day: 'numeric' }),
  medium: fmt({ weekday: 'short', month: 'short', day: 'numeric' }),
  short: fmt({ month: 'short', day: 'numeric' }),
  full: fmt({ month: 'long', day: 'numeric', year: 'numeric' }),
  monthYear: fmt({ month: 'short', year: 'numeric' }),
  time: fmt({ hour: 'numeric', minute: '2-digit' }),
  weekday: fmt({ weekday: 'short' }),
  dayNum: fmt({ day: 'numeric' }),
};

export const formatDate = (v: string, style: keyof typeof F = 'medium') => F[style].format(parse(v));
export const formatTime = (v: string) => F.time.format(parse(v)).replace(' AM', ' am').replace(' PM', ' pm');

/** "Today", "Tomorrow", "In 6 days", "Yesterday", "3 days ago", or a date. */
export function relativeDay(v: string): string {
  const n = daysFromToday(v);
  if (n === 0) return 'Today';
  if (n === 1) return 'Tomorrow';
  if (n === -1) return 'Yesterday';
  if (n > 1 && n <= 13) return `In ${n} days`;
  if (n < -1 && n >= -13) return `${-n} days ago`;
  return formatDate(v, Math.abs(n) > 300 ? 'full' : 'medium');
}

/** Message-style timestamp: "9:41 am", "Yesterday", "Mon", "Nov 3". */
export function stamp(v: string): string {
  const n = daysFromToday(v);
  if (n === 0) return formatTime(v);
  if (n === -1) return 'Yesterday';
  if (n > -7 && n < 0) return F.weekday.format(parse(v));
  return formatDate(v, Math.abs(n) > 300 ? 'full' : 'short');
}

export function ageFrom(dob: string): number {
  const b = parse(dob);
  const t = startOfToday();
  let age = t.getFullYear() - b.getFullYear();
  if (t.getMonth() < b.getMonth() || (t.getMonth() === b.getMonth() && t.getDate() < b.getDate())) age--;
  return age;
}

export function greeting(): string {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 18) return 'Good afternoon';
  return 'Good evening';
}

/** For sentences: "today", "tomorrow", "in 6 days", "on Wednesday, December 16". */
export function whenPhrase(v: string): string {
  const n = daysFromToday(v);
  if (n === 0) return 'today';
  if (n === 1) return 'tomorrow';
  if (n === -1) return 'yesterday';
  if (n > 1 && n <= 13) return `in ${n} days`;
  return `on ${formatDate(v, 'long')}`;
}
