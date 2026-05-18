import { MetaFunction } from "@remix-run/react";
import { Header } from "~/components/header/Header";
import { Footer } from "~/components/footer/Footer";
import { ScrollSection } from "~/components/legacy-marketing-site/scroll-section/ScrollSection";
import { ContentContainer } from "~/rocket-pack";
import { Header as PricingHeader } from "./Header" 
import { buildMeta } from "~/util/buildMeta";
import { PlansHero } from "./PlansHero";
import { PlansTable } from "./PlansTable";
import { styled } from "@chatrank/styled";
import { Testimonials } from "~/components/testimonials/Testimonials";

const Divider = styled.hr('h-px w-full my-20 border-gray-200')

export const meta: MetaFunction = () => {
  return buildMeta({
    title: "ChatRank | Pricing",
    description: "Choose the right plan for your business. Flexible pricing for all sizes of brands and agencies",
  });
};

export const PricingPage = () => {
  return (
    <>
      <Header />
      <ScrollSection>
        <ContentContainer variant="full">
          <PricingHeader />
          <PlansHero />
          <Divider />
          <PlansTable />
          <Testimonials />
        </ContentContainer>
      </ScrollSection>
      <Footer showScheduler />
    </>
  )
}