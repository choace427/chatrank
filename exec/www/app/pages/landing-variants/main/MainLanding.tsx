import { Header } from '~/components/header/Header'
import { Footer } from '~/components/footer/Footer'
import { Hero } from './sections/hero/hero'
import { PainPoint } from './sections/pain-point/PainPoint'
import { MonitoringFeature } from './sections/brand-features/monitoring/MonitoringFeature'
import { ContentCreationFeature } from './sections/brand-features/content-creation/ContentCreationFeature'
import { MainBody } from '~/components/layout/MainBody'
import { Divider } from '~/components/layout/Divider'

export const MainLanding = () => {
  return (
    <div>
      <Header />
      <Hero />
      <MainBody>
        <PainPoint />
        <Divider />
        <MonitoringFeature />
        <Divider />
        <ContentCreationFeature />
      </MainBody>
      <Footer showScheduler />
    </div>
  )
}