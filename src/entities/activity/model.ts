/**
 * Activity log (ADR-0003): every status change, payment, note and data export is written here
 * with who did it and when. The backend keeps the same log; the panel shows it per booking and
 * as "recent activity".
 */
export type ActivityType =
  | 'booking_created'
  | 'payment_recorded'
  | 'status_changed'
  | 'hold_extended'
  | 'note_added'
  | 'tour_created'
  | 'tour_updated'
  | 'rooming_updated'
  | 'content_updated'
  | 'settings_updated'
  | 'data_exported'

export type Activity = {
  id: string
  /** ISO date-time. */
  at: string
  /** Display name of the person (or "system") who acted. */
  actor: string
  type: ActivityType
  bookingReference?: string
  tourId?: string
  /** Type-specific details: amount, from/to status, note text, export kind… */
  data?: Record<string, string | number>
}

/** Newest first. */
export function sortActivity(entries: Activity[]): Activity[] {
  return [...entries].sort((a, b) => b.at.localeCompare(a.at))
}
