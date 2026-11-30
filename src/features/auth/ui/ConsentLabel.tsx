import { Trans } from 'react-i18next'
import { LocalizedLink } from '@/shared/routing'

/** "KVKK aydınlatma metnini okudum…" with the notice linked (opens in a new tab). */
export function ConsentLabel() {
  return (
    <Trans
      ns="auth"
      i18nKey="fields.consent"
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
  )
}
