import { useTranslation } from 'react-i18next'
import type { AdminCustomer } from '@/entities/api'
import { Badge } from '@/shared/ui'

/** Membership is what stands out; most bookers are guests, so "Misafir" stays quiet. */
export function CustomerKindBadge({ kind }: { kind: AdminCustomer['kind'] }) {
  const { t } = useTranslation('adminCustomers')
  return kind === 'member' ? (
    <Badge tone="accent" className="whitespace-nowrap">
      {t('kind.member')}
    </Badge>
  ) : (
    <span className="text-xs whitespace-nowrap text-ink-muted">{t('kind.guest')}</span>
  )
}
