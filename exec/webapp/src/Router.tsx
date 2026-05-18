import './App.css'
import { Route, Routes } from 'react-router'
import { Navigate } from 'react-router'
import { useBrands, useOrganizations } from './services/session/useSession'
import { BrandDashboard } from './pages/home-dashboard/BrandDashboard'
import { AppLayout } from './components/app-layout/AppLayout'
import { AgencyLayout } from './components/agency-layout/AgencyLayout'
import { OrganizationsHome } from './pages/organizations/OrganizationsHome/OrganizationsHome'
import { LLMsTxtHome } from './pages/llms-txt/LLMsTxtHome'
import { LLMsTxtFile } from './pages/llms-txt/LLMsTxtFile'
import { NewsRoomHome } from './pages/tracking/newsroom/NewsRoomHome'
import { EngagementHome } from './pages/tracking/engagement/EngagementHome'
import { PromptsHome } from './pages/prompts/PromptsHome'
import { PromptDetails } from './pages/prompts/details/PromptDetails'
import { TopicsHome } from './pages/topics/TopicsHome'
import { TopicDetails } from './pages/topics/details/TopicDetails'
import { TemplatesHomePage } from './pages/templates/home/TemplatesHomePage'
import { SiteScraperHome } from './pages/site-scraper/SiteScraperHome'
import { SiteScraperDetails } from './pages/site-scraper/SiteScraperDetails'
import { AIContextSettings } from './pages/settings/ai-context/AIContextSettings'
import { BillingSettings } from './pages/settings/billing-settings/BillingSettings'
import { UserSettings } from './pages/settings/users/UserSettings'
import { BrandSettings } from './pages/settings/brand-settings/BrandSettings'
import { SettingsNav } from './pages/settings/SettingsNav'
import { AgenciesHome } from './pages/agencies/home/AgenciesHome'
import { ClientPage } from './pages/agencies/client/ClientPage'
import { IntegrationsSettings } from './pages/settings/integrations/IntegrationsSettings'
import { SiteHealthHome } from './pages/site-health/SiteHealthHome'
import { SiteHealthPage } from './pages/site-health/SiteHealthPage'

const RedirectToBrand = () => {
  const brands = useBrands()
  const organizations = useOrganizations()
  const isEmptyOrAmbiguous = (
    organizations.length !== 1 ||
    brands.length !== 1
  )
  if (isEmptyOrAmbiguous) {
    return <Navigate to="/orgs" />
  }
  return <Navigate to={`/b/${brands[0].id}`} />
}

export const Router = () => {
  return (
    <Routes>
      <Route index element={<RedirectToBrand />} />
      <Route path="a" element={<AgencyLayout />}>
        <Route path=":agencyOrganizationId">
          <Route index element={<Navigate to="clients" />} />
          <Route path="clients">
            <Route index element={<AgenciesHome />} />
            <Route path=":clientOrganizationId" element={<ClientPage />} />
          </Route>
        </Route>
      </Route>
      <Route path="b" element={<AppLayout />}>
        <Route path=":brandId">
          <Route index element={<BrandDashboard />} />
          {/* Ranking */}
          <Route path="prompts">
            <Route index element={<PromptsHome />} />
            <Route path=":promptId" element={<PromptDetails />} />
          </Route>
          <Route path="topics">
            <Route index element={<TopicsHome />} />
            <Route path=":topic" element={<TopicDetails />} />
          </Route>
          {/* Content Authoring */}
          <Route path="templates">
            <Route index element={<TemplatesHomePage />} />
          </Route>
          {/* Tracking */}
          <Route path="newsroom">
            <Route index element={<NewsRoomHome />} />
          </Route>
          <Route path="engagement">
            <Route index element={<EngagementHome />} />
          </Route>
          {/* Site Optimization */}
          <Route path="llm-txt">
            <Route index element={<LLMsTxtHome />} />
            <Route path=":fileId" element={<LLMsTxtFile />} />
          </Route>
          <Route path="site-scraper">
            <Route index element={<SiteScraperHome />} />
            <Route path=":jobId" element={<SiteScraperDetails />} />
          </Route>
          <Route path="site-health">
            <Route index element={<SiteHealthHome />} />
            <Route path=":pageId" element={<SiteHealthPage />} />
          </Route>
          {/* Settings */}
          <Route path="settings" element={<SettingsNav />}>
            <Route index element={<BrandSettings />} />
            <Route path="ai-context" element={<AIContextSettings />} />
            <Route path="billing" element={<BillingSettings />} />
            <Route path="users" element={<UserSettings />} />
            <Route path="integrations" element={<IntegrationsSettings />} />
          </Route>
          
        </Route>
      </Route>
      <Route path="orgs" element={<OrganizationsHome />} />
    </Routes>
  )
}
