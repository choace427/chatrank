import { useEffect, useRef, useState } from 'react'
import { Link, Outlet } from 'react-router'
import { styled } from '@chatrank/styled'
import { Button } from '@chatrank/ui-kit'
import { User } from 'iconoir-react'
import { Navigation } from './Navigation'
import { Trigger } from './GlobalMenu'
import { useMe, useIsAdmin, useClientConfig } from '@/services/session/useSession'

const Container = styled.div('h-screen flex flex-row overflow-hidden')
const Header = styled.header<{ isScrolledDown: boolean }>((props) => ({
  'h-20 px-6 py-3 flex items-center justify-between md:z-50 gap-2': true,
  'shadow-md': props.isScrolledDown,
}), ['isScrolledDown'])
const Logo = styled(Link)('text-sm font-semibold flex items-center gap-2 text-primary')
const LogoImg = styled.img('w-4 h-4')
const UserSection = styled.div('flex items-center gap-3')
const UserName = styled.span('text-sm font-medium text-gray-700')
const Avatar = styled.div('w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center')
const AvatarIcon = styled(User)('w-4 h-4 text-gray-600')
const AvatarImage = styled.img('size-5 rounded-full object-cover')

const RightWrapper = styled.div('flex-1 flex flex-col overflow-hidden')
const Main = styled.main('flex-1 px-6 pt-3 pb-24 overflow-auto')


export function AppLayout() {
  const [isScrolledDown, setIsScrolledDown] = useState(false)
  const mainRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const main = mainRef.current
    if (!main) return
    const listener = () => {
      if (main.scrollTop > 10) {
        setIsScrolledDown(true)
      } else {
        setIsScrolledDown(false)
      }
    }
    main.addEventListener('scroll', listener)
    return () => main.removeEventListener('scroll', listener)
  }, [setIsScrolledDown])
  const user = useMe()
  const isAdmin = useIsAdmin()
  const clientConfig = useClientConfig()

  return (
    <Container>
      <Navigation />
      <RightWrapper>
        <Header isScrolledDown={isScrolledDown}>
          <Trigger />
          <Logo to="/">
            <LogoImg
              src="/favicon-96x96.png"
              alt="ChatRank"
            />
            <span>ChatRank</span>
          </Logo>
          <div className="flex-1" />
          {isAdmin && (
            <Button.Anchor
              variant="danger-secondary"
              href={clientConfig.WWWUrl + '/admin'}
            >
              Admin
            </Button.Anchor>
          )}
          <UserSection>
            <UserName>{user.name}</UserName>
            <Avatar>
              {user.avatarUrl ? (
                <AvatarImage src={user.avatarUrl} alt={user.name} />
              ) : (
                <AvatarIcon>
                  <User className="w-full h-full" />
                </AvatarIcon>
              )}
            </Avatar>
          </UserSection>
        </Header>
        <Main ref={mainRef}>
          <Outlet />
        </Main>
      </RightWrapper>
    </Container>
  )
}
