import { BlogPost as BlogPostView, type BlogPostProps } from '~/components/blog-post/BlogPost'
import { Footer } from '~/components/footer/Footer'
import { ScrollSection } from '~/components/legacy-marketing-site/scroll-section/ScrollSection'
import { Header } from '~/components/header/Header'

export const BlogPost = (props: BlogPostProps) => {

  return (
    <>
      <Header />
      <ScrollSection className="md:mt-16">
        <BlogPostView {...props} />
      </ScrollSection>
      <Footer showScheduler />
    </>
  )
}

export default BlogPost