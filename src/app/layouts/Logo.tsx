import { useTranslation } from 'react-i18next'
import { cn } from '@/shared/lib/cn'
import { LocalizedLink } from '@/shared/routing'

/** Intrinsic size of public/brand/logo*.webp (2x of the largest display height). */
const WIDTH = 354
const HEIGHT = 144

/**
 * The client's logo, linking home. `inverse` swaps in the light variant (grey parts white) for
 * dark backgrounds: the transparent header over the hero and the footer. Replace the files with
 * renders of the vector logo when it arrives; the names stay the same.
 */
export function Logo({ inverse = false, className }: { inverse?: boolean; className?: string }) {
  const { t } = useTranslation()
  return (
    <LocalizedLink to="home" className={cn('inline-flex shrink-0', className)}>
      <img
        src={inverse ? '/brand/logo-light.webp' : '/brand/logo.webp'}
        width={WIDTH}
        height={HEIGHT}
        alt={t('brand.logoAlt')}
        className="h-full w-auto"
      />
    </LocalizedLink>
  )
}
