import dedent from 'dedent'

const robotsTextContent = dedent`
User-agent: *
Disallow:

Sitemap: https://chatrank.ai/sitemap.xml
`

export const loader = () => {  
    return new Response(robotsTextContent, {
      status: 200,
      headers: {
        "encoding": "UTF-8"
      }
    });
};