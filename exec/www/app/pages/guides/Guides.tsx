import { styled } from '@chatrank/styled';
import { Header } from '~/components/header/Header';
import { Footer } from '~/components/footer/Footer';
import { GuidesCategoryList } from './GuidesCategoryList';
import { useSearchParams } from '@remix-run/react';
import { GuidesCategories } from './GuidesCategories';
import { GuidesSearchResults } from './GuidesSearchResults';

const Container = styled.div('max-w-[900px] mx-auto px-6 py-32 relative')

export const GuidesListPage = () => {
  const [searchParams] = useSearchParams()
  const category = searchParams.get('category')
  const query = searchParams.get('query')

  const renderGuides = () => {
    if(category) return <GuidesCategoryList />
    else if(query) return <GuidesSearchResults />
    
    return <GuidesCategories />
  }

  return (
    <div className='bg-gray-100'>
      <Header />
      <Container>
        {renderGuides()}
      </Container>
      <Footer showScheduler />
    </div>
  );
};
