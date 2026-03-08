export function formatTime(ms: number): string {
  const totalSeconds = Math.max(0, msToSeconds(ms));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
}

export function formatTimeAccessible(ms: number): string {
  const totalSeconds = Math.max(0, msToSeconds(ms));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  if (seconds === 0) {
    return `${minutes} minute${minutes !== 1 ? 's' : ''} remaining`;
  }
  return `${minutes} minute${minutes !== 1 ? 's' : ''} ${seconds} second${seconds !== 1 ? 's' : ''} remaining`;
}

export function msToSeconds(ms: number): number {
  return Math.floor(ms / 1000);
}

export function msToMinutes(ms: number): number {
  return Math.round(ms / 60000);
}

export function minutesToMs(min: number): number {
  return min * 60000;
}

function toLocalISO(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function getISODate(date?: Date): string {
  return toLocalISO(date ?? new Date());
}

export function getYesterdayISO(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return toLocalISO(d);
}

export function getLocalISODaysAgo(daysAgo: number): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return toLocalISO(d);
}

export function isWithinLastNDays(dateStr: string, n: number = 7): boolean {
  const date = new Date(dateStr + 'T00:00:00');
  const now = new Date();
  const cutoff = new Date(now);
  cutoff.setDate(cutoff.getDate() - n);
  cutoff.setHours(0, 0, 0, 0);
  return date >= cutoff;
}

export function isWithinLast7Days(dateStr: string): boolean {
  return isWithinLastNDays(dateStr, 7);
}

export function formatFocusTime(minutes: number): string {
  if (minutes < 60) return `${minutes}m`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
}
