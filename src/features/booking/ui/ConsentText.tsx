import { Trans } from 'react-i18next'
import { LocalizedLink, type RouteKey } from '@/shared/routing'

/** Consent sentence with the referenced legal page linked in a new tab. */
export function ConsentText({
  i18nKey,
  to,
}: {
  i18nKey: 'contact.dataProtection' | 'contact.distanceSales'
  to: RouteKey
}) {
  return (
    <Trans
      ns="booking"
      i18nKey={i18nKey}
      components={{
        notice: <LocalizedLink to={to} target="_blank" className="underline underline-offset-4" />,
      }}
    />
  )
}
