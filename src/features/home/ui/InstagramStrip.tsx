import { useTranslation } from 'react-i18next'
import { useGalleryQuery } from '@/entities/api'
import { site } from '@/shared/config/site'
import { LocalizedLink } from '@/shared/routing'
import { buttonClasses, Photo, Section } from '@/shared/ui'

/** Six photos from the gallery with links to the gallery and to Instagram. */
export function InstagramStrip() {
  const { t } = useTranslation('home')
  const { data: albums = [] } = useGalleryQuery()
  // Two from each album, so Medine, Mekke and the visits all show.
  const picks = albums.flatMap((album) => album.photos.slice(0, 2)).slice(0, 6)
  if (picks.length === 0) return null
  const representative = albums.some((album) => album.representative)

  return (
    <Section
      id="gallery"
      title={t('gallery.title')}
      intro={representative ? t('gallery.representative') : undefined}
      actions={
        <div className="flex flex-wrap gap-3">
          <LocalizedLink to="gallery" className={buttonClasses('outline', 'md')}>
            {t('gallery.all')}
          </LocalizedLink>
          <a
            href={site.social.instagram}
            target="_blank"
            rel="noreferrer"
            className={buttonClasses('ghost', 'md')}
          >
            {t('gallery.instagram', { handle: site.social.instagramHandle })}
          </a>
        </div>
      }
    >
      <ul className="grid grid-cols-3 gap-2 md:grid-cols-6 md:gap-3">
        {picks.map((photo) => (
          <li key={photo}>
            <LocalizedLink to="gallery" className="block aspect-square overflow-hidden rounded-sm">
              <Photo name={photo} className="h-full w-full" />
            </LocalizedLink>
          </li>
        ))}
      </ul>
    </Section>
  )
}
