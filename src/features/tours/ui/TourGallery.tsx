import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Images } from 'lucide-react'
import type { Tour } from '@/entities/tour'
import type { PhotoKey } from '@/shared/config/photos'
import { cn } from '@/shared/lib/cn'
import { Lightbox, Photo } from '@/shared/ui'
import { PACKAGE_PHOTOS } from '../model/packages'

/**
 * Tour hero: the package photo large, two photos from the hotels' surroundings beside it, all of
 * them in the lightbox. Every photo is a licensed stand-in until the client's own arrive.
 */
export function TourGallery({
  tour,
  className,
}: {
  tour: Pick<Tour, 'packageTier' | 'hotels'>
  className?: string
}) {
  const { t } = useTranslation('tourDetail')
  const [index, setIndex] = useState<number | null>(null)
  const items = [
    ...new Set<PhotoKey>([
      PACKAGE_PHOTOS[tour.packageTier],
      ...tour.hotels.flatMap((hotel) => hotel.photos),
    ]),
  ]
  const [main, ...rest] = items
  const side = rest.slice(0, 2)

  return (
    <div className={cn('relative', className)}>
      <div className="grid gap-2 md:h-[26rem] md:grid-cols-3 md:grid-rows-2 lg:h-[32rem]">
        <button
          type="button"
          onClick={() => setIndex(0)}
          aria-label={t('gallery.open', { index: 1, total: items.length })}
          className="group relative block aspect-[16/10] overflow-hidden rounded-xl md:col-span-2 md:row-span-2 md:aspect-auto md:h-full"
        >
          <Photo name={main} priority decorative className="absolute inset-0" />
          <span className="absolute bottom-3 left-3 rounded-full bg-ink/70 px-2.5 py-1 text-xs text-on-primary">
            {t('gallery.representative')}
          </span>
        </button>
        {side.map((photo, i) => (
          <button
            key={photo}
            type="button"
            onClick={() => setIndex(i + 1)}
            aria-label={t('gallery.open', { index: i + 2, total: items.length })}
            className="relative hidden overflow-hidden rounded-xl md:block md:h-full"
          >
            <Photo name={photo} decorative className="absolute inset-0" />
          </button>
        ))}
      </div>
      {items.length > 1 && (
        <button
          type="button"
          onClick={() => setIndex(0)}
          className="absolute right-3 bottom-3 inline-flex items-center gap-2 rounded-full bg-bg/90 px-4 py-2 text-sm font-medium text-ink shadow-card hover:bg-bg"
        >
          <Images aria-hidden className="size-4" />
          {t('gallery.all', { count: items.length })}
        </button>
      )}
      <Lightbox
        items={items}
        index={index}
        onIndexChange={setIndex}
        onClose={() => setIndex(null)}
        label={t('gallery.representative')}
      />
    </div>
  )
}
