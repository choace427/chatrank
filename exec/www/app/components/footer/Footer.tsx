import { styled } from '@chatrank/styled'
import { Link } from '@remix-run/react'
import { Mail, Linkedin } from 'iconoir-react'
import { ConnectWithUs } from './ConnectWithUs'

const Container = styled.footer('border-t border-gray-100')
const Content = styled.div('max-w-7xl mx-auto py-12 px-6 grid grid-cols-1 sm:grid-cols-3 gap-12')

const FooterSection = styled.div('flex flex-col gap-4')
const SectionTitle = styled.h3('font-medium text-gray-900')
const SectionContent = styled.div('flex flex-col gap-2')
const FooterLink = styled(Link)('text-gray-600 hover:text-gray-900 transition-colors')
const ExternalLink = styled.a('text-gray-600 hover:text-gray-900 transition-colors flex items-center gap-2')

const Status = styled.a('flex items-center gap-2')
const StatusDot = styled.div(`
  w-2 h-2 rounded-full bg-green-500 relative
  before:content-[''] before:absolute before:inset-0 before:rounded-full before:bg-green-500 before:animate-ping before:opacity-75
`)
const StatusText = styled.div('text-gray-700')

const Copyright = styled.div('text-sm text-gray-600')


type Props = {
  showScheduler?: boolean
}
export const Footer = ({ showScheduler = false }: Props) => {
  return (
    <>
      {showScheduler && <ConnectWithUs />}
      <Container>
        <Content>
          <FooterSection>
            <SectionTitle className="flex items-center gap-2">
              <img src="/favicon.svg" alt="ChatRank logo" className="size-4" />
              ChatRank
            </SectionTitle>
            <SectionContent>
              <Status href="https://status.chatrank.ai" target="_blank">
                <StatusDot />
                <StatusText>All systems operational</StatusText>
              </Status>
              <Copyright>&#169; 2025 ChatRank, Inc</Copyright>
            </SectionContent>
          </FooterSection>

          <FooterSection>
            <SectionTitle>Company</SectionTitle>
            <SectionContent>
              <FooterLink to="/policies/privacy">Privacy Policy</FooterLink>
              <FooterLink to="/policies/terms-of-service">Terms of Service</FooterLink>
              {/* <FooterLink to="/guides">Guides</FooterLink> */}
              <FooterLink to="/blog">Blog</FooterLink>
            </SectionContent>
          </FooterSection>

          <FooterSection>
            <SectionTitle>Connect</SectionTitle>
            <SectionContent>
              <ExternalLink 
                href="https://www.linkedin.com/company/chatrank" 
                target="_blank" 
                rel="noopener noreferrer"
              >
                <Linkedin className="w-4 h-4" />
                LinkedIn
              </ExternalLink>
              <ExternalLink href="mailto:hi@chatrank.ai">
                <Mail className="w-4 h-4" />
                hi@chatrank.ai
              </ExternalLink>
            </SectionContent>
          </FooterSection>
        </Content>
      </Container>
    </>
  )
}
