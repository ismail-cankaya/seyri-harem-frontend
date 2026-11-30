import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { X } from 'lucide-react'
import { LocalizedLink } from '@/shared/routing'
import { Container } from '@/shared/ui'

const STORAGE_KEY = 'sh-announcement-dismissed'

function readDismissed(): boolean {
  try {
    return window.sessionStorage.getItem(STORAGE_KEY) === '1'
  } catch {
    return false
  }
}

/**
 * Campaign strip. Dismissible for the session instead of an overlay pop-up
 * (docs/analysis: the Europe site's donation pop-up interrupts the page).
 */
export function AnnouncementBar() {
  const { t } = useTranslation()
  const [dismissed, setDismissed] = useState(readDismissed)

  if (dismissed) return null

  const dismiss = () => {
    setDismissed(true)
    try {
      window.sessionStorage.setItem(STORAGE_KEY, '1')
    } catch {
      // ignore: the strip just reappears on the next visit
    }
  }

  return (
    <div className="bg-accent text-on-accent">
      <Container className="flex items-center gap-4 py-2 text-sm">
        <p className="flex-1 text-center">
          {t('announcement.text')}{' '}
          <LocalizedLink to="faq" hash="kampanya" className="underline underline-offset-4">
            {t('announcement.link')}
          </LocalizedLink>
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
