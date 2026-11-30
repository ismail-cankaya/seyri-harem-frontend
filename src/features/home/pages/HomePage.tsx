import { useTranslation } from 'react-i18next'
import { PageMeta, travelAgencyJsonLd } from '@/shared/seo'
import { FaqPreview } from '../ui/FaqPreview'
import { HeroSlideshow } from '../ui/HeroSlideshow'
import { InstagramStrip } from '../ui/InstagramStrip'
import { JourneySteps } from '../ui/JourneySteps'
import { PackagesComparison } from '../ui/PackagesComparison'
import { TeamSection } from '../ui/TeamSection'
import { Testimonials } from '../ui/Testimonials'
import { TrustSection } from '../ui/TrustSection'
import { VuslatIntro } from '../ui/VuslatIntro'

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
      <JourneySteps />
      <VuslatIntro />
      <PackagesComparison />
      <TrustSection />
      <TeamSection />
      <Testimonials />
      <InstagramStrip />
      <FaqPreview />
    </>
  )
}
