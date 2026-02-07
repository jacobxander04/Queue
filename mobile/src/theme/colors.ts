/**
 * colors.ts — Centralized color palette for the BarLine app.
 *
 * All color values used across the app should be defined here
 * so the theme can be updated in one place.
 */

export const colors = {
  // ── Backgrounds ────────────────────────────────────────────────────
  /** Main screen background */
  background: "#0f0f23",
  /** Card / surface background */
  surface: "#1a1a2e",
  /** Border color for cards and inputs */
  border: "#2a2a4a",

  // ── Text ───────────────────────────────────────────────────────────
  /** Primary text (headings, names) */
  textPrimary: "#ffffff",
  /** Secondary text (addresses, subtitles) */
  textSecondary: "#a0a0b8",
  /** Muted text (city, labels, hints) */
  textMuted: "#6a6a8a",
  /** Dimmed text (placeholders, disabled) */
  textDimmed: "#4a4a6a",

  // ── Brand / Accent ─────────────────────────────────────────────────
  /** Primary accent (buttons, active elements, section titles) */
  accent: "#6c63ff",
  /** Header background */
  header: "#1a1a2e",

  // ── Wait Time Severity ─────────────────────────────────────────────
  /** No wait or short wait (≤ 10 min) */
  waitLow: "#10b981",
  /** Moderate wait (11–25 min) */
  waitMedium: "#f59e0b",
  /** Long wait (> 25 min) */
  waitHigh: "#ef4444",
  /** No data available */
  waitNone: "#4a4a6a",
};

// ── Wait time color helper ─────────────────────────────────────────────

/**
 * Returns the appropriate color for a wait time value.
 * Used by BarCard and BarDetailScreen for the wait time badge.
 */
export function getWaitTimeColor(minutes: number | null): string {
  if (minutes === null || minutes === undefined) return colors.waitNone;
  if (minutes <= 10) return colors.waitLow;
  if (minutes <= 25) return colors.waitMedium;
  return colors.waitHigh;
}

/**
 * Formats a wait time number into a display string.
 */
export function formatWaitTime(minutes: number | null): string {
  if (minutes === null || minutes === undefined) return "No data";
  if (minutes === 0) return "No wait";
  return `~${minutes} min`;
}
