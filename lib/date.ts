export function isSameDay(a: Date | string, b: Date | string): boolean {
  const da = typeof a === 'string' ? new Date(a) : a;
  const db = typeof b === 'string' ? new Date(b) : b;
  return (
    da.getFullYear() === db.getFullYear() &&
    da.getMonth() === db.getMonth() &&
    da.getDate() === db.getDate()
  );
}

export function getGreeting(now: Date = new Date()): string {
  const hour = now.getHours();
  if (hour < 12) return 'Good Morning';
  if (hour < 17) return 'Good Afternoon';
  return 'Good Evening';
}

export function formatHeaderDate(date: Date = new Date()): string {
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });
}

export function formatTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '--:--';
  return d.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

export function formatDateShort(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

export function formatDateTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return `${formatDateShort(iso)}, ${formatTime(iso)}`;
}

export function isNearDeadline(dueDateIso: string, status: string, now: Date = new Date()): boolean {
  if (status === 'done') return false;
  const due = new Date(dueDateIso).getTime();
  if (Number.isNaN(due)) return false;
  const fourHoursMs = 4 * 60 * 60 * 1000;
  return due - now.getTime() <= fourHoursMs;
}

export function isOverdue(dueDateIso: string, status: string, now: Date = new Date()): boolean {
  if (status === 'done') return false;
  const due = new Date(dueDateIso).getTime();
  if (Number.isNaN(due)) return false;
  return due < now.getTime();
}

export interface CalendarCell {
  date: Date;
  inMonth: boolean;
}

/**
 * Returns a 6-week (42-cell) Sunday-first monthly grid for the given year & 0-indexed month.
 */
export function getMonthGrid(year: number, month: number): CalendarCell[] {
  const firstOfMonth = new Date(year, month, 1);
  const startDay = firstOfMonth.getDay(); // 0 = Sunday
  const cells: CalendarCell[] = [];

  for (let i = 0; i < 42; i++) {
    const dayOffset = i - startDay;
    const cellDate = new Date(year, month, 1 + dayOffset);
    cells.push({
      date: cellDate,
      inMonth: cellDate.getMonth() === month,
    });
  }

  return cells;
}

export function toDateInputValue(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export function toTimeInputValue(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const hh = String(d.getHours()).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  return `${hh}:${min}`;
}
