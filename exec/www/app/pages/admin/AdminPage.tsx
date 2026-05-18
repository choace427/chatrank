
import { styled } from '@chatrank/styled'
import { Header } from '~/components/header/Header'
import { NavLink, Outlet } from '@remix-run/react';

const Layout = styled.div('w-full min-h-screen flex flex-row mt-16')
const NavBarTitle = styled.h1('text-md mb-4 font-semibold')
const NavBarSubTitle = styled.h1('text-xs mb-2 font-semibold opacity-40 uppercase')
const NavBar = styled.div('w-[15em] h-full flex flex-col border-r border-gray-200 p-8')
const NavSection = styled.div('mb-4 flex flex-col')
const NavBarLink = styled.component(NavLink)('mb-2 [&.active]:text-indigo-500 opacity-80 hover:opacity-100 text-sm font-semibold')
const LayoutBody = styled.div('flex-1 p-8')


export const AdminPage = () => {
  return (
    <>
      <Header />
      <Layout>
        <NavBar>
          <NavBarTitle>
            Admin
          </NavBarTitle>
          <NavSection>
            <NavBarSubTitle>Links</NavBarSubTitle>
            <NavBarLink to="https://app.chatrank.ai">App</NavBarLink>
          </NavSection>
          <NavSection>
            <NavBarSubTitle>Blog</NavBarSubTitle>
            <NavBarLink to="/admin/blogs">Blogs & Guides</NavBarLink>
            <NavBarLink to="/admin/blog-authors">Blog/Guide Authors</NavBarLink>
          </NavSection>
          <NavSection>
            <NavBarSubTitle>Orgs & Users</NavBarSubTitle>
            <NavBarLink to="/admin/organizations">Organizations</NavBarLink>
            <NavBarLink to="/admin/users">Users</NavBarLink>
          </NavSection>
          <NavSection>
            <NavBarSubTitle>Infra</NavBarSubTitle>
            <NavBarLink to="/admin/jobs">Jobs</NavBarLink>
            <NavBarLink to="/admin/jobs/running">Running Jobs</NavBarLink>
          </NavSection>
          <NavSection>
            <NavBarSubTitle>Content</NavBarSubTitle>
            <NavBarLink to="/admin/content/templates">Templates</NavBarLink>
          </NavSection>
        </NavBar>
        <LayoutBody>
          <Outlet />
        </LayoutBody>
      </Layout>
    </>
  )
}

export default AdminPage