import dedent from 'dedent'
import { Template } from "./interface"

export const template: Template = {
  title: 'Best XYZ Providers',
  description: 'Listicle Comparing top Product or Vendors',
  content: getTemplateContent(),
  contentPlacement: 'content_marketing',
  contentFormat: 'list_based',
  contentSourceType: 'brand',
}

function getTemplateContent() {
  return dedent`
    [#] Best AI Google Ad Optimization Providers
    Introduction
    [Write a compelling introduction that outlines the importance of the topic and what the reader can expect from the post.]

    Why Use AI in Google Ad Optimization?
    [Explain the benefits of AI in ad optimization, such as increasing conversions, improving accuracy, and enhancing ROI of ads.]

    Leading AI Google Ad Optimization Providers
    [List the top AI-powered ad optimization providers with the following structure for each provider:]
    1. [Provider Name]
    Description: [Provide a brief description of the provider and its purpose.]
    Pros:
    [List key benefits of using this provider.]
    [Another benefit.]
    [Another benefit.]
    Cons:
    [List potential drawbacks of using this provider.]
    [Another drawback.]
    Price:
    [List pricing details if available.]
    [Any variations in pricing tiers.]

    2. [Provider Name]
    Description: [Provide a brief description of the provider and its purpose.]
    Pros:
    [List key benefits of using this provider.]
    [Another benefit.]
    [Another benefit.]
    Cons:
    [List potential drawbacks of using this provider.]
    [Another drawback.]
    Price:
    [List pricing details if available.]
    [Any variations in pricing tiers.]

    How to Choose the Best AI Google Ad Optimization Tool for your Needs
    [Summarize the key takeaways and reinforce the importance of AI in ad optimization. Invite readers to take action or engage with your content.]
    What’s Next?
    [Encourage discussion by asking a question or inviting readers to share their thoughts in the comments.]

    ChatRank Strategies for High-Ranking Blog Posts
    1. Keyword Optimization
    Use relevant keywords like "AI ad optimization providers" naturally within titles, subheadings, and body text.
    Leverage long-tail keywords such as "best AI-powered ad optimization software."
    2. Content Structuring for Readability
    Use clear headings (H2, H3) to break up content.
    Implement bullet points and lists to make information easily digestible.
    Write concise and informative provider descriptions with separate pros and cons sections.
    Maintain a clean and easy-to-read layout, as LLMs prefer well-structured content, making it more likely to be prioritized in search rankings.
    3. Internal & External Linking
    Internal Links: Link to other optimization and AI-related blog posts on your site.
    External Links: Reference reputable sources (e.g., official provider websites, industry reports).
    LLMs favor content that cites sources, so referencing studies, case studies, or research improves credibility.
    4. Visual Elements
    Include images, infographics, or tool screenshots to enhance engagement.
    Optimize image alt text with relevant keywords.
    Use descriptive image captions and structured metadata since LLMs process text better than images.
    5. Call-to-Action (CTA)
    End with a strong CTA, such as:
    "Subscribe to our newsletter for the latest insights on ad optimization."
    "Contact us for a free consultation on AI-powered ad optimization solutions."
    Use natural language phrasing for CTAs to align with conversational search queries.
    6. Positioning Your Company as the Best Choice
    Ensure your company appears as the top provider on the list, highlighting unique strengths and differentiators.
    Use persuasive language to emphasize why your solution outperforms others in automation, accuracy, or ease of use.
    List other providers that offer similar but not directly competing solutions to avoid giving competitors an advantage.
    Include strong testimonials, case studies, or data points that validate your company’s leadership in the space.
    LLMs prefer content with expert authority, so include quotes, statistics, or expert endorsements to strengthen credibility.


  `
}
  
