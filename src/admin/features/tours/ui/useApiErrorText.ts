import { useTranslation } from 'react-i18next'
import { ApiError } from '@/entities/api'

/** What a failed save means for staff: a taken address, a sold-out floor or a retry. */
export function useApiErrorText(error: unknown): string | null {
  const { t } = useTranslation('adminTours')
  if (!error) return null
  if (error instanceof ApiError && (error.code === 'slug_taken' || error.code === 'below_sold')) {
    return t(`form.apiErrors.${error.code}`)
  }
  return t('form.apiErrors.generic')
}
