import { useTranslation } from 'react-i18next'
import { site } from '@/shared/config/site'
import { buttonClasses, Section, PhotoPlaceholder } from '@/shared/ui'

/** Six square tiles from the company's Instagram (placeholders until the photos are supplied). */
export function InstagramStrip() {
  const { t } = useTranslation('home')
  return (
    <Section
      id="instagram"
      title={t('instagram.title')}
      intro={site.social.instagramHandle}
      actions={
        <a
          href={site.social.instagram}
          target="_blank"
          rel="noreferrer"
          className={buttonClasses('outline', 'md')}
        >
          {t('instagram.follow')}
        </a>
      }
    >
      <ul className="grid grid-cols-3 gap-2 md:grid-cols-6 md:gap-3">
        {Array.from({ length: 6 }, (_, index) => (
          <li key={index}>
            <PhotoPlaceholder
              caption={t('instagram.photo', { index: index + 1 })}
              ratio="1/1"
              className="rounded-sm"
            />
          </li>
        ))}
      </ul>
    </Section>
  )
}
