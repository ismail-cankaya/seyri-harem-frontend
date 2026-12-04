import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { X } from 'lucide-react'
import { useSettingsQuery } from '@/entities/api'
import { LocalizedLink } from '@/shared/routing'
import { Container } from '@/shared/ui'

const STORAGE_KEY = 'sh-announcement-dismissed'

function readDismissed(): string | null {
  try {
    return window.sessionStorage.getItem(STORAGE_KEY)
  } catch {
    return null
  }
}

/**
 * Campaign strip from the site settings (admin panel). Dismissible for the session instead of an
 * overlay pop-up (docs/analysis: the Europe site's donation pop-up interrupts the page). The
 * dismissal remembers the campaign id, so a new campaign shows again.
 */
export function AnnouncementBar() {
  const { t } = useTranslation()
  const { data: settings } = useSettingsQuery()
  const [dismissed, setDismissed] = useState(readDismissed)
  const announcement = settings?.announcement

  if (!announcement || dismissed === announcement.id) return null

  const dismiss = () => {
    setDismissed(announcement.id)
    try {
      window.sessionStorage.setItem(STORAGE_KEY, announcement.id)
    } catch {
      // ignore: the strip just reappears on the next visit
    }
  }

  return (
    <div className="bg-accent text-on-accent">
      <Container className="flex items-center gap-4 py-2 text-sm">
        <p className="flex-1 text-center">
          {announcement.text}
          {announcement.link && (
            <>
              {' '}
              <LocalizedLink
                to={announcement.link.to}
                hash={announcement.link.hash}
                className="underline underline-offset-4"
              >
                {announcement.link.label}
              </LocalizedLink>
            </>
          )}
        </p>
        <button
          type="button"
          onClick={dismiss}
          aria-label={t('announcement.dismiss')}
          className="grid size-8 shrink-0 place-items-center rounded-full hover:bg-black/10"
        >
          <X aria-hidden className="size-4" />
        </button>
      </Container>
    </div>
  )
}
