import { get, type FieldErrors } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import type { TourFormValues } from '../../model/tourForm'

/** Translated message of a field's error, if any; `params` fill limits such as `{{min}}`. */
export function useErrorText(errors: FieldErrors<TourFormValues>) {
  const { t } = useTranslation('adminTours')
  return (path: string, params: Record<string, string | number> = {}) => {
    const message: unknown = (get(errors, path) as { message?: unknown } | undefined)?.message
    return typeof message === 'string' && message
      ? t(message as 'form.errors.required', params)
      : undefined
  }
}
