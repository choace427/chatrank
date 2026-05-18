import { styled } from '@chatrank/styled';
import { Heading, Text } from '~/rocket-pack';
import boost from '../../../public/img/boost.png'

const Container = styled.div('grid lg:grid-cols-[2fr_1fr] md:grid-cols-2')
const LeftSection = styled.div('max-lg:w-full lg:w-3/5 flex flex-col justify-center gap-9 max-md:order-2')
const RightSection = styled.div('px-8 max-md:mt-10')
const HeroImage = styled.img('max-w-[300px] max-md:w-[200px] mx-auto max-md:order-1 max-md:mb-6')

export const Header = () => {
  return (
    <Container>
      <LeftSection>
        <Heading level={1} size="4xl">
          The right plan for your needs.
        </Heading>
        <Text size="xl">
          Startup, Enterprise, or Agency, we have a plan to fit your needs. Get in touch to talk through the right plan for you.
        </Text>
      </LeftSection>
      <RightSection>
        <HeroImage src={boost} alt="boost"  />
      </RightSection>
    </Container>
  );
};
