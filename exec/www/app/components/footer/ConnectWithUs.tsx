import { useEffect } from 'react'
import { styled } from '@chatrank/styled'
import { Heading } from '~/rocket-pack'
import { CubeDots, GridPlus } from 'iconoir-react'
import Cal, { getCalApi } from "@calcom/embed-react";

const Container = styled.div('flex flex-col items-center justify-center pb-20')
const Title = styled(Heading, { level: 3 })('text-3xl font-bold pt-20 max-w-[20em] text-center')
const SubCTA = styled.paragraph('text-lg max-w-[20em] text-center opacity-80 mt-2 mb-4')
const SignupFooterCTA = styled.div('bg-orange-50 text-orange-800 px-4 py-2 rounded-full text-sm font-medium mb-12')
const SignUpLink = styled.a('text-orange-600 hover:text-orange-700 underline')

const CompanyTypes = styled.div('grid md:grid-cols-2 gap-8 w-full max-w-4xl mx-auto')
const CompanyCard = styled.div('bg-white rounded-xl border border-gray-100 overflow-hidden p-8')
const CardIcon = styled.div('w-12 h-12 rounded-lg bg-orange-50 text-orange-600 flex items-center justify-center mb-4')
const CardTitle = styled(Heading, { level: 4, size: 'lg' })('mb-1')
const CardDescription = styled.p('text-gray-600 mb-6')

const CalComWrapper = styled.div('w-full max-w-4xl mx-auto pt-6 lg:px-6 max-lg:px-2 pb-2 bg-white rounded-xl border border-gray-100 overflow-hidden mt-8')

type ConnectWithUsProps = {
  className?: string
}

export const ConnectWithUs = (props: ConnectWithUsProps) => {
  useEffect(()=>{
    (async function () {
    const cal = await getCalApi({"namespace":"chatrank-demo"});
    cal("ui", {
      cssVarsPerTheme:{
        light: {
          'cal-brand': '#f97316',
          'cal-border-booker': 'transparent',
          'cal-border-subtle': 'transparent',
        },
        dark: {
          'cal-brand': '#f97316',
          'cal-border-booker': 'transparent',
          'cal-border-subtle': 'transparent',
        }
      },
      hideEventTypeDetails: false,
      layout: 'month_view'
    });
    })();
  }, [])
  return (
    <Container className={styled.cx(props.className)} style={{ backgroundColor: '#fbfcfd' }}>
      <Title>
        Take the step,
        <br />
        Grow your Brand with us.
      </Title>
      <SubCTA>See how ChatRank can help your business</SubCTA>
      <SignupFooterCTA>
        <SignUpLink href="/login">Sign up</SignUpLink> today and get access to ChatRank.
      </SignupFooterCTA>

      <CompanyTypes>
        <CompanyCard>
          <CardIcon>
            <CubeDots />
          </CardIcon>
          <CardTitle>For Brands</CardTitle>
          <CardDescription>
            ChatRank can help you understand and improve how your brand is performing across leading AI tools. Sign up today to get started.
          </CardDescription>
        </CompanyCard>

        <CompanyCard>
          <CardIcon>
            <GridPlus />
          </CardIcon>
          <CardTitle>For Agencies</CardTitle>
          <CardDescription>
            ChatRank can help you manage multiple brands efficiently. Our platform is designed to scale with your agency's needs, providing comprehensive AI solutions for all your clients.
          </CardDescription>
        </CompanyCard>
      </CompanyTypes>

      <CalComWrapper>
        <Cal
          namespace="chatrank-demo"
          calLink="chatrank/chatrank-demo"
          style={{
            width: '100%',
            height: '100%',
            overflow: 'scroll',
          }}
          config={{
            layout: 'month_view'
          }}
        />
      </CalComWrapper>
    </Container>
  )
}
