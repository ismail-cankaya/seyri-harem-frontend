import { useTranslation } from 'react-i18next'
import { photos, type PhotoKey } from '@/shared/config/photos'
import { cn } from '@/shared/lib/cn'

/**
 * A licensed photograph from `shared/config/photos`. Lazy by default; pass `priority` for the
 * first hero image. Portrait screens get the centre crop when the photo has one.
 */
export function Photo({
  name,
  priority = false,
  decorative = false,
  className,
  imgClassName,
}: {
  name: PhotoKey
  priority?: boolean
  decorative?: boolean
  className?: string
  imgClassName?: string
}) {
  const { t } = useTranslation()
  const photo = photos[name]
  const portrait = 'portrait' in photo ? photo.portrait : undefined
  return (
    <picture className={cn('block', className)}>
      {portrait && <source media="(orientation: portrait)" srcSet={portrait} />}
      <img
        src={photo.src}
        width={photo.width}
        height={photo.height}
        alt={decorative ? '' : t(`photos.${name}`)}
        loading={priority ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : 'auto'}
        decoding="async"
        className={cn('h-full w-full object-cover', imgClassName)}
      />
    </picture>
  )
}
