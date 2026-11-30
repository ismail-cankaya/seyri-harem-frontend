import { useTranslation } from 'react-i18next'
import { PageMeta, travelAgencyJsonLd } from '@/shared/seo'
import { FaqPreview } from '../ui/FaqPreview'
import { Hero } from '../ui/Hero'
import { HeroSlideshow } from '../ui/HeroSlideshow'
import { InstagramStrip } from '../ui/InstagramStrip'
import { JourneySteps } from '../ui/JourneySteps'
import { PackagesComparison } from '../ui/PackagesComparison'
import { TeamSection } from '../ui/TeamSection'
import { Testimonials } from '../ui/Testimonials'
import { TrustSection } from '../ui/TrustSection'

export function HomePage() {
  const { t } = useTranslation('seo')
  return (
    <>
      <PageMeta
        rawTitle
        title={t('homeTitle')}
        description={t('descriptions.home')}
        jsonLd={[travelAgencyJsonLd()]}
      />
      <HeroSlideshow />
      <Hero />
      <JourneySteps />
      <PackagesComparison />
      <TrustSection />
      <TeamSection />
      <Testimonials />
      <InstagramStrip />
      <FaqPreview />
    </>
  )
}
