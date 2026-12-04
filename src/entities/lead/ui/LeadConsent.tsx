import type { InputHTMLAttributes } from 'react'
import { Trans } from 'react-i18next'
import { LocalizedLink } from '@/shared/routing'
import { Checkbox } from '@/shared/ui'

/** Required KVKK consent with the notice linked in a new tab; spread `register('consent')`. */
export function LeadConsent({
  error,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { error?: string }) {
  return (
    <Checkbox
      {...props}
      error={error}
      label={
        <Trans
          ns="leads"
          i18nKey="consent"
          components={{
            notice: (
              <LocalizedLink
                to="dataProtection"
                target="_blank"
                className="underline underline-offset-4"
              />
            ),
          }}
        />
      }
    />
  )
}
