import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Footprints, MapPin } from 'lucide-react'
import type { Hotel } from '@/entities/tour'
import { Badge, Lightbox, Photo } from '@/shared/ui'

function mapsHref({ lat, lng }: Hotel['location']) {
  return `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`
}

/** One hotel of a tour: photos (lightbox), distance and walk to the Haram, gate, features, map. */
export function HotelCard({ hotel }: { hotel: Hotel }) {
  const { t } = useTranslation(['tourDetail', 'domain'])
  const [index, setIndex] = useState<number | null>(null)
  const representative = hotel.sample

  return (
    <article
      aria-labelledby={`hotel-${hotel.id}`}
      className="overflow-hidden rounded-card bg-surface"
    >
      {hotel.photos.length > 0 && (
        <ul className="grid grid-cols-3 gap-1 print:hidden">
          {hotel.photos.slice(0, 3).map((photo, i) => (
            <li key={photo}>
              <button
                type="button"
                onClick={() => setIndex(i)}
                aria-label={t('hotel.openPhoto', { index: i + 1, name: hotel.name })}
                className="group block aspect-[4/3] w-full overflow-hidden"
              >
                <Photo
                  name={photo}
                  decorative
                  className="h-full w-full"
                  imgClassName="transition-transform duration-300 group-hover:scale-[1.04]"
                />
              </button>
            </li>
          ))}
        </ul>
      )}
      <div className="p-5">
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-sm text-ink-muted">{t(`domain:city.${hotel.city}`)}</p>
          {hotel.sample && <Badge tone="warning">{t('hotel.sample')}</Badge>}
        </div>
        <h3
          id={`hotel-${hotel.id}`}
          className="mt-1 font-body text-lg font-medium tracking-normal normal-case"
        >
          {hotel.name}
        </h3>
        <p className="mt-1 text-sm">{t('domain:stars', { count: hotel.stars })}</p>

        <dl className="mt-4 grid gap-2 text-sm">
          <div className="flex items-start gap-2">
            <Footprints aria-hidden className="mt-0.5 size-4 shrink-0 text-accent-ink" />
            <dt className="sr-only">{t('hotel.walk')}</dt>
            <dd>
              {t('hotel.walkValue', {
                distance: hotel.distanceToHaramM,
                minutes: hotel.walkMinutes,
              })}
            </dd>
          </div>
          {hotel.nearestGate && (
            <div className="flex items-start gap-2">
              <MapPin aria-hidden className="mt-0.5 size-4 shrink-0 text-accent-ink" />
              <dt className="sr-only">{t('hotel.gate')}</dt>
              <dd>{t('hotel.gateValue', { gate: hotel.nearestGate })}</dd>
            </div>
          )}
        </dl>

        {hotel.features.length > 0 && (
          <ul className="mt-4 flex flex-wrap gap-2" aria-label={t('hotel.features')}>
            {hotel.features.map((feature) => (
              <li key={feature} className="rounded-full border border-border px-3 py-1 text-xs">
                {feature}
              </li>
            ))}
          </ul>
        )}

        <a
          href={mapsHref(hotel.location)}
          target="_blank"
          rel="noreferrer"
          className="mt-5 inline-block text-sm text-accent-ink underline underline-offset-4 print:hidden"
        >
          {hotel.sample ? t('hotel.mapArea') : t('hotel.map')}
        </a>
      </div>

      <Lightbox
        items={hotel.photos}
        index={index}
        onIndexChange={setIndex}
        onClose={() => setIndex(null)}
        label={representative ? t('hotel.representative') : undefined}
      />
    </article>
  )
}
