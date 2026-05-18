import { useState, useEffect } from 'react';
import { styled } from "@chatrank/styled";
import TipTopK9Splash from '../../../public/img/customer-testimonials/tip-top-k9.webp'
import SecurityPalSplash from '../../../public/img/customer-testimonials/security-pal.webp'
import TipTopK9Logo from '../../../public/logos/tip-top-k9.webp'
import SecurityPalLogo from '../../../public/logos/security-pal.svg'

// Layout
const TestimonialsContainer = styled.div('relative w-full h-[550px] overflow-hidden rounded-xl mt-20');
const TestimonialSlide = styled.div<{ isActive: boolean }>(({ isActive }) => `
  absolute inset-0 transition-opacity duration-800 ${isActive ? 'opacity-100' : 'opacity-0'}
`);
const ContentOverlay = styled.div('absolute inset-0 flex items-center justify-center');
const DarkOverlay = styled.div('absolute inset-0 bg-black')

// Content
const ContentWrapper = styled.div('flex flex-col gap-3 items-center text-center text-white px-8 max-w-4xl');
const Quote = styled.blockquote('text-xl md:text-2xl leading-relaxed my-4 font-light');
const AuthorSection = styled.div('text-lg md:text-xl');
const AuthorName = styled.div('font-semibold');
const AuthorTitle = styled.div('opacity-90');

// Images
const BackgroundImage = styled.img('w-full h-full object-cover');
const LogoImage = styled.img('filter invert');

type Testimonials = {
  title: string,
  background: string,
  logo: string,
  quote: string,
  author: string,
  authorTitle: string,
  overlayOpacity?: number
}[]

const testimonials: Testimonials = [
  {
    title: 'Tip Top K9',
    background: TipTopK9Splash,
    logo: TipTopK9Logo,
    quote: 'We’ve been using ChatRank for 34 days, and following their plan, we’ve actually grown over 30% in search visibility',
    author: 'Ryan Wimpey',
    authorTitle: 'Founder, Tip Top K9',
    overlayOpacity: 0.6 
  },
  {
    title: 'SecurityPal',
    background: SecurityPalSplash,
    logo: SecurityPalLogo,
    quote: 'ChatRank helped us go from zero visibility to ranking #2 in a core prompt for our business with only one new blog post!',
    author: 'Pukar Hamal',
    authorTitle: 'CEO and Founder, SecurityPal',
    overlayOpacity: 0.3
  },
]

export const Testimonials = () => {
  const [lagIndex, setLagIndex] = useState(0)
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    let timeoutInterval: NodeJS.Timeout
    const interval = setInterval(() => {
      setCurrentIndex((prevIndex) => 
        prevIndex === testimonials.length - 1 ? 0 : prevIndex + 1
      );
      timeoutInterval = setTimeout(() => {
        setLagIndex((prevIndex) => 
          prevIndex === testimonials.length - 1 ? 0 : prevIndex + 1
        );
      }, 800)
    }, 8000);

    return () => {
      clearInterval(interval)
      clearTimeout(timeoutInterval)
    }
  }, []);

  return (
    <TestimonialsContainer>
      {testimonials.map((testimonial, index) => {
        const isCurrentIndex = index === currentIndex
        const isLagIndex = index === lagIndex
        return (
          <TestimonialSlide
            key={testimonial.title}
            isActive={isCurrentIndex || isLagIndex}
          >
            <BackgroundImage
              style={{ objectPosition: '50% 30%' }} 
              src={testimonial.background} 
              alt={testimonial.title} 
            />
            <DarkOverlay style={{ opacity: testimonial.overlayOpacity || 0 }} />
            <ContentOverlay>
              <ContentWrapper>
                <LogoImage 
                  width={200} 
                  src={testimonial.logo} 
                  alt={testimonial.authorTitle} 
                />
                <Quote style={{ fontFamily: 'georgia', fontWeight: 'lighter'}}>
                  "{testimonial.quote}"
                </Quote>
                <AuthorSection>
                  <AuthorName>{testimonial.author}</AuthorName>
                  <AuthorTitle>{testimonial.authorTitle}</AuthorTitle>
                </AuthorSection>
              </ContentWrapper>
            </ContentOverlay>
          </TestimonialSlide>
        )
      })}
    </TestimonialsContainer>
  );
};