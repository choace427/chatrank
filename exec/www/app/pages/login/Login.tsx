import { styled } from '@chatrank/styled'
import { ArrowLeft } from 'lucide-react'
import { Link, useSearchParams } from '@remix-run/react'
import { magicColors } from '~/rocket-pack'
import { useMemo, useState } from 'react'
import { useRewardfulStore } from '~/services/clientTracking/rewardful'

const Page = styled.div(`
  w-screen min-h-screen
  bg-gradient-to-br from-orange-500 via-orange-600 to-orange-700
  overflow-auto py-20
`)

const ContentWrapper = styled.div(`
  w-full h-full flex flex-col items-center justify-center
  min-h-[calc(100vh-10rem)]
`)

const LoginCard = styled.div('bg-white/95 backdrop-blur-sm rounded-2xl shadow-xl px-12 py-10 w-full max-w-md')

const BackLink = styled(Link)('mb-8 text-white/90 hover:text-white flex items-center gap-2 text-sm font-medium')
const CardWrapper = styled.div('relative w-full max-w-md mx-6 flex flex-col items-start')

const BrandContainer = styled.div('flex flex-col items-center')
const LogoIcon = styled.img('w-16 h-16 mx-auto mb-6 drop-shadow-sm')

const LoginTitle = styled.h1('text-[2rem] font-bold mb-2 text-center bg-clip-text text-transparent')
const LoginSubtitle = styled.p('text-gray-500 text-center mb-8')

const SocialLoginContainer = styled.div('flex flex-col items-stretch w-full')
const SocialLoginForm = styled.form('w-full flex flex-col items-center')

const SocialLogin = (props: { strategy: string, returnUrl?: string | null }) => {
  const { referral } = useRewardfulStore()
  const { strategy, returnUrl } = props
  const action = useMemo(() => {
    const searchParams = new URLSearchParams()
    if (referral) {
      searchParams.set('referral', referral)
    }
    if (returnUrl) {
      searchParams.set('returnUrl', returnUrl)
    }
    if (referral) {
      searchParams.set('referral', referral)
    }
    return `/api/auth/${strategy}?${searchParams.toString()}`
  }, [strategy, returnUrl, referral])
  return (
    <SocialLoginForm
      action={action}
      method="post"
    >
      <button className="gsi-material-button mx-auto">
        <div className="gsi-material-button-state"></div>
        <div className="gsi-material-button-content-wrapper">
          <div className="gsi-material-button-icon">
            <svg version="1.1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" style={{ display: 'block' }}>
              <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>
              <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"></path>
              <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path>
              <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>
              <path fill="none" d="M0 0h48v48H0z"></path>
            </svg>
          </div>
          <span className="gsi-material-button-contents">Sign in with Google</span>
          <span style={{ display: 'none' }}>Sign in with Google</span>
        </div>
      </button>
    </SocialLoginForm>
  )
}

const EmailInput = styled.input('w-full p-2 border border-gray-300 rounded')
const SubmitButton = styled.button('w-full p-2 bg-orange-500 text-white rounded')

const LocalOnlyLogin = (props: { strategy: string, returnUrl?: string | null }) => {
  const { strategy, returnUrl } = props
  const [email, setEmail] = useState('')
  const action = useMemo(() => {
    const searchParams = new URLSearchParams()
    if (returnUrl) {
      searchParams.set('returnUrl', returnUrl)
    }
    searchParams.set('email', email)
    return `/api/auth/${strategy}?${searchParams.toString()}`
  }, [strategy, returnUrl, email])
  return (
    <SocialLoginForm
      action={action}
      method="post"
      className="mb-6 border p-2 boder-gray-300 rounded border-dashed space-y-3"
    >
      <LocalLogin>
        RUNNING LOCAL MODE
      </LocalLogin>
      <p className="text-sm text-gray-500">Local only, login with any email</p>
      <EmailInput type="email" placeholder="Email" name="email" value={email} onChange={(e) => setEmail(e.target.value)} />
      <SubmitButton type="submit">Sign Locally</SubmitButton>
    </SocialLoginForm>
  )
}

const Footer = styled.footer('mt-8 text-center')
const FooterText = styled.p('text-sm text-gray-500')
const FooterLink = styled(Link)('text-orange-600 hover:text-orange-700')
const LocalLogin = styled.div('px-4 py-2 bg-gray-500 text-white rounded-lg')

type LoginPageProps = {
  isLocal: boolean
}


export const LoginPage = ({ isLocal }: LoginPageProps) => {
  const [searchParams] = useSearchParams()
  const returnUrl = searchParams.get('returnUrl')
  return (
    <Page>
      <ContentWrapper>
        <CardWrapper>
          <BackLink to="/">
            <ArrowLeft className="w-4 h-4" />
            Back to homepage
          </BackLink>
          <LoginCard>
            <BrandContainer>
              <LogoIcon src="/favicon.svg" alt="ChatRank Logo" />
              <LoginTitle style={magicColors.gradientBlack}>
                Welcome to ChatRank
              </LoginTitle>
              <LoginSubtitle>
                Sign in to access your dashboard
              </LoginSubtitle>
            </BrandContainer>

            {isLocal && (
              <LocalOnlyLogin
                strategy='local'
                returnUrl={returnUrl}
              />
            )}

            <SocialLoginContainer>
              <SocialLogin strategy="google" returnUrl={returnUrl} />
            </SocialLoginContainer>

            <Footer>
              <FooterText>
                By signing in, you agree to our{' '}
                <FooterLink to="/policies/privacy">Privacy Policy</FooterLink>
              </FooterText>
            </Footer>
          </LoginCard>
        </CardWrapper>
      </ContentWrapper>
    </Page>
  )
}