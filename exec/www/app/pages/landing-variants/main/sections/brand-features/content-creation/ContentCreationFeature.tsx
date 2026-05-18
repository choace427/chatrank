
import { JumboFeatureLayoutWithTestimonial } from '~/components/feature-layout/JumboFeatureLayoutWithTestimonial'
import { ProductImage } from '~/components/feature-layout/ProductImage'

export const ContentCreationFeature = () => {
  return (
    <JumboFeatureLayoutWithTestimonial
      title="Create Content that Helps You Stand Out"
      description="Generate content optimized for improving your brand’s visibility and accuracy in AI tools."
      discoverTag="Learn more about content creation"
      productFeatureBody={<ProductImage title="Content Authoring" productImage="/img/screenshots/content-authoring.png" />}
      scrollId="feature-content-recommendations"
      learnMoreLink="/solutions/brands#feature-brand-content-recommendations"
      color='light-gray'
      testimonial={{
        splashImage: '/img/customer-testimonials/content-writer.png',
        quote: "Chatrank tells me how to improve my rankings, not just where we currently rank.",
        author: "Gabriel Morey",
        authorTitle: "CEO, Razzy",
        company: "Razzy",
      }}
    />
  )
}
