import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useGalleryQuery } from '@/entities/api'
import type { PhotoKey } from '@/shared/config/photos'
import { socialHandle } from '@/shared/config/site'
import { useSiteContact } from '@/shared/config/siteContact'
import { buttonClasses, Container, Lightbox, Photo, QueryError } from '@/shared/ui'

/** Photo albums; each thumbnail opens the lightbox on that album. */
export function GalleryPage() {
  const contact = useSiteContact()
  const { t } = useTranslation(['pages', 'common'])
  const { data: albums = [], isPending, isError, refetch } = useGalleryQuery()
  const [open, setOpen] = useState<{ items: PhotoKey[]; index: number } | null>(null)
  const representative = albums.some((album) => album.representative)

  return (
    <Container className="py-12 md:py-16">
      <h1 className="text-display-sm md:text-display-md">{t('common:pages.gallery')}</h1>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed text-ink-muted">{t('gallery.lead')}</p>
      {representative && (
        <p className="mt-6 max-w-2xl rounded-sm bg-warning/10 px-4 py-3 text-sm text-warning">
          {t('gallery.representativeNote')}
        </p>
      )}

      {isError ? (
        <QueryError onRetry={() => void refetch()} className="mt-10" />
      ) : isPending ? (
        <div aria-busy="true" className="mt-10 h-96 animate-pulse rounded-xl bg-surface" />
      ) : (
        <div className="mt-12 flex flex-col gap-16">
          {albums.map((album) => (
            <section key={album.slug} aria-labelledby={`album-${album.slug}`}>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 id={`album-${album.slug}`} className="text-3xl">
                  {album.title}
                </h2>
                <p className="text-sm text-ink-muted tabular">
                  {t('gallery.count', { count: album.photos.length })}
                </p>
              </div>
              <p className="mt-2 text-ink-muted">{album.summary}</p>
              <ul className="mt-6 grid grid-cols-2 gap-2 md:grid-cols-4 md:gap-3">
                {album.photos.map((photo, index) => (
                  <li key={photo}>
                    <button
                      type="button"
                      onClick={() => setOpen({ items: album.photos, index })}
                      aria-label={t('gallery.open', { alt: t(`common:photos.${photo}`) })}
                      className="group block aspect-square w-full overflow-hidden rounded-sm"
                    >
                      <Photo
                        name={photo}
                        className="h-full w-full"
                        imgClassName="transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}

      {contact.social.instagram && (
        <div className="mt-16 flex flex-col gap-4 border-t border-border pt-10 md:flex-row md:items-center md:justify-between">
          <p className="max-w-xl text-lg">{t('gallery.instagram')}</p>
          <a
            href={contact.social.instagram}
            target="_blank"
            rel="noreferrer"
            className={buttonClasses('outline', 'lg')}
          >
            {socialHandle(contact.social.instagram)}
          </a>
        </div>
      )}

      <Lightbox
        items={open?.items ?? []}
        index={open?.index ?? null}
        onIndexChange={(index) => setOpen((current) => current && { ...current, index })}
        onClose={() => setOpen(null)}
        label={representative ? t('gallery.representative') : undefined}
      />
    </Container>
  )
}
