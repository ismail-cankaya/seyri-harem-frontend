import { useTranslation } from 'react-i18next'
import { TriangleAlert } from 'lucide-react'
import { Button } from '@/shared/ui'

/** Placeholder rows while a screen's data loads. */
export function PageLoading({ rows = 6 }: { rows?: number }) {
  const { t } = useTranslation('admin')
  return (
    <output aria-live="polite" className="flex flex-col gap-3">
      <span className="sr-only">{t('states.loading')}</span>
      <div className="h-8 w-56 animate-pulse rounded-sm bg-surface" />
      {Array.from({ length: rows }, (_, index) => (
        <div key={index} className="h-12 animate-pulse rounded-sm bg-surface/70" />
      ))}
    </output>
  )
}

/** A request failed; offers a retry instead of an empty screen. */
export function ErrorState({ onRetry, message }: { onRetry?: () => void; message?: string }) {
  const { t } = useTranslation('admin')
  return (
    <div
      role="alert"
      className="flex flex-col items-start gap-3 rounded-card border border-danger/30 bg-danger/5 p-5 text-sm"
    >
      <p className="flex items-center gap-2 font-medium text-danger">
        <TriangleAlert aria-hidden className="size-4" />
        {message ?? t('states.error')}
      </p>
      {onRetry && (
        <Button variant="outline" size="sm" onClick={onRetry}>
          {t('states.retry')}
        </Button>
      )}
    </div>
  )
}
