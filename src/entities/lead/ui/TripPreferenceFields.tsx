import type { UseFormRegisterReturn } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { formatMonth, nextMonthKeys, todayISO } from '@/shared/lib/date'
import { Field, Select } from '@/shared/ui'

const TIERS = ['economy', 'comfort', 'premium'] as const

/** "Hangi ay?" and "Paket" selects; empty value = no preference. */
export function TripPreferenceFields({
  month,
  packageTier,
}: {
  month: UseFormRegisterReturn
  packageTier: UseFormRegisterReturn
}) {
  const { t } = useTranslation(['leads', 'domain'])
  return (
    <>
      <Field label={t('fields.month')}>
        {(props) => (
          <Select {...props} {...month}>
            <option value="">{t('fields.anyMonth')}</option>
            {nextMonthKeys(todayISO(), 12).map((key) => (
              <option key={key} value={key}>
                {formatMonth(key)}
              </option>
            ))}
          </Select>
        )}
      </Field>
      <Field label={t('fields.package')}>
        {(props) => (
          <Select {...props} {...packageTier}>
            <option value="">{t('fields.anyPackage')}</option>
            {TIERS.map((tier) => (
              <option key={tier} value={tier}>
                {t(`domain:packageTier.${tier}`)}
              </option>
            ))}
          </Select>
        )}
      </Field>
    </>
  )
}
