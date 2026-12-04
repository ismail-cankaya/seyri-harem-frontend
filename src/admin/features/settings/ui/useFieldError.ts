import type { FieldError } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { HOLD_HOURS_MAX, HOLD_HOURS_MIN } from '@/entities/content'

/** The translated message of a settings field's error. */
export function useFieldError() {
  const { t } = useTranslation('adminSettings')
  return (error: FieldError | undefined) =>
    error?.message
      ? t(error.message as 'errors.required', { min: HOLD_HOURS_MIN, max: HOLD_HOURS_MAX })
      : undefined
}
