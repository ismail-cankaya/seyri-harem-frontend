import { useTranslation } from 'react-i18next'
import { PageMeta, travelAgencyJsonLd } from '@/shared/seo'
import { FaqPreview } from '../ui/FaqPreview'
import { HeroSlideshow } from '../ui/HeroSlideshow'
import { InstagramStrip } from '../ui/InstagramStrip'
import { JourneyRoute } from '../ui/JourneyRoute'
import { PackagesShowcase } from '../ui/PackagesShowcase'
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
      <JourneyRoute />
      <VuslatIntro />
      <PackagesShowcase />
      <TrustSection />
      <TeamSection />
      <Testimonials />
      <InstagramStrip />
      <FaqPreview />
    </>
  )
}
