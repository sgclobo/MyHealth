// ─────────────────────────────────────────────────────────────────────────────
// MyHealth – Date / formatting utilities
// ─────────────────────────────────────────────────────────────────────────────

/** Returns the current ISO 8601 datetime string */
export function nowISO(): string {
  return new Date().toISOString();
}

/** Format an ISO date string to a readable date: "Apr 10, 2026" */
export function formatDate(iso: string): string {
  if (!iso) return '—';
  try {
    return new Date(iso).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  } catch {
    return iso;
  }
}

/** Format an ISO datetime string to a readable date + time: "Apr 10, 2026 · 9:30 AM" */
export function formatDateTime(iso: string): string {
  if (!iso) return '—';
  try {
    const d = new Date(iso);
    const datePart = d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
    const timePart = d.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
    return `${datePart} · ${timePart}`;
  } catch {
    return iso;
  }
}

/** Format an ISO datetime string to time only: "9:30 AM" */
export function formatTime(iso: string): string {
  if (!iso) return '—';
  try {
    return new Date(iso).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  } catch {
    return iso;
  }
}

/** Relative time: "2 hours ago", "Yesterday", "3 days ago" */
export function timeAgo(iso: string): string {
  if (!iso) return '—';
  try {
    const diff = Date.now() - new Date(iso).getTime();
    const minutes = Math.floor(diff / 60_000);
    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    if (days === 1) return 'Yesterday';
    if (days < 7) return `${days} days ago`;
    return formatDate(iso);
  } catch {
    return iso;
  }
}

/** Convert a JS Date object to an ISO string (no fractional seconds) */
export function dateToISO(date: Date): string {
  return date.toISOString();
}

/** Return "Morning", "Afternoon", "Evening" based on current hour */
export function getTimeOfDay(): 'Morning' | 'Afternoon' | 'Evening' {
  const hour = new Date().getHours();
  if (hour < 12) return 'Morning';
  if (hour < 18) return 'Afternoon';
  return 'Evening';
}

/** Get a short month label for a date: "Jan", "Feb", etc. */
export function shortMonth(iso: string): string {
  if (!iso) return '';
  try {
    return new Date(iso).toLocaleDateString('en-US', { month: 'short' });
  } catch {
    return '';
  }
}

/** Return date portion of ISO string: "2026-04-10" */
export function toDateString(iso: string): string {
  if (!iso) return '';
  return iso.substring(0, 10);
}

/** Parse "HH:MM" to a human readable "3:00 PM" */
export function formatTimeString(time: string): string {
  if (!time) return '—';
  try {
    const [h, m] = time.split(':').map(Number);
    const d = new Date();
    d.setHours(h, m, 0);
    return d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
  } catch {
    return time;
  }
}
