import { useTranslation } from 'react-i18next'
import type { Activity } from '@/entities/activity'
import { formatDateTime, relativeTime } from '@/admin/shared/lib'
import { useActivityText } from './useActivityText'
import { AdminLink } from '@/admin/shared/routing'

/** Activity log, newest first; links each entry to its booking. */
export function ActivityFeed({
  entries,
  showReference = true,
}: {
  entries: Activity[]
  showReference?: boolean
}) {
  const { t } = useTranslation('admin')
  const text = useActivityText()
  if (entries.length === 0) {
    return <p className="py-6 text-center text-sm text-ink-muted">{t('activity.empty')}</p>
  }
  return (
    <ol className="flex flex-col">
      {entries.map((entry) => (
        <li key={entry.id} className="flex gap-3 border-b border-border py-3 last:border-b-0">
          <span aria-hidden className="mt-1.5 size-1.5 shrink-0 rounded-full bg-accent" />
          <div className="min-w-0 text-sm">
            <p className="text-ink">
              {showReference && entry.bookingReference && (
                <>
                  <AdminLink
                    to="bookingDetail"
                    params={{ reference: entry.bookingReference }}
                    className="font-medium tabular underline-offset-4 hover:underline"
                  >
                    {entry.bookingReference}
                  </AdminLink>{' '}
                </>
              )}
              {text(entry)}
            </p>
            <p className="mt-0.5 text-xs text-ink-muted">
              {entry.actor} ·{' '}
              <time dateTime={entry.at} title={formatDateTime(entry.at)}>
                {relativeTime(entry.at)}
              </time>
            </p>
          </div>
        </li>
      ))}
    </ol>
  )
}
