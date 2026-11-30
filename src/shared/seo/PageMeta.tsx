import { useTranslation } from 'react-i18next'
import { useLocation } from 'react-router'
import { site } from '@/shared/config/site'
import { DEFAULT_LOCALE } from '@/shared/routing'

/**
 * Per-page metadata. React 19 hoists <title>, <meta> and <link> into <head>. Exactly one
 * PageMeta renders per page (the layout's default, or the page's own for dynamic titles).
 */
export function PageMeta({
  title,
  description,
  noindex = false,
  jsonLd,
  rawTitle = false,
}: {
  title: string
  description: string
  noindex?: boolean
  /** Structured data objects, rendered as JSON-LD. */
  jsonLd?: object[]
  /** Use `title` as-is instead of "{title} | Seyr-i Harem Turizm". */
  rawTitle?: boolean
}) {
  const { t } = useTranslation('seo')
  const { pathname } = useLocation()
  const fullTitle = rawTitle ? title : t('titleTemplate', { title })
  const canonical = `${site.url}${pathname}`

  return (
    <>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      {noindex && <meta name="robots" content="noindex, nofollow" />}
      <link rel="canonical" href={canonical} />
      {/* Language alternates (ADR-0006): only TR is enabled; x-default points to it. */}
      <link rel="alternate" hrefLang={DEFAULT_LOCALE} href={canonical} />
      <link rel="alternate" hrefLang="x-default" href={canonical} />
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content={t('siteName')} />
      <meta property="og:locale" content="tr_TR" />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={canonical} />
      {jsonLd?.map((data, index) => (
        <script
          key={index}
          type="application/ld+json"
          // JSON.stringify output is safe here; "<" is escaped so the script cannot be closed early.
          dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }}
        />
      ))}
    </>
  )
}
