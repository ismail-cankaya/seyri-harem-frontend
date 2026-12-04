import type { FieldError } from 'react-hook-form'
import { useTranslation } from 'react-i18next'

/** The translated message of a form field's error; limits come in as `{{max}}`. */
export function useFieldError() {
  const { t } = useTranslation('adminContent')
  return (error: FieldError | undefined, max?: number) =>
    error?.message ? t(error.message as 'required', { max }) : undefined
}
