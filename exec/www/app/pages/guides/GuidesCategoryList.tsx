import { styled } from '@chatrank/styled';
import { useBlogList } from '~/controllers/blogs/useBlogList';
import { useBlogAuthors } from '~/controllers/blogs/useBlogAuthors';
import { useMemo } from 'react';
import { Heading } from '~/rocket-pack';
import { useSearchParams } from '@remix-run/react';
import { GuidesCard } from './GuidesCard';

const HeaderSection = styled.div('flex flex-col gap-4 items-center mb-12 relative')
const Subtitle = styled.p('text-xl text-gray-600 max-w-2xl mx-auto')

const GuidesContainer = styled.div('flex flex-col gap-3')

export const GuidesCategoryList = () => {
  const [searchParams] = useSearchParams();
  const guides = useBlogList()
  const authors = useBlogAuthors()

  const category = searchParams.get('category');

  const cleanGuides = useMemo(() => {
    return guides.map(guide => ({
      ...guide,
      author: authors.find(a => a.id === guide.authorId),
    }))
  }, [guides, authors])

  return (
    <>
      <HeaderSection>
        <Heading size='4xl' weight='bold' level={1}>{category}</Heading>
        <Subtitle>
          Browse articles on “{category}”
        </Subtitle>
      </HeaderSection>
      <GuidesContainer>
        {cleanGuides.map(guide => (
          <GuidesCard data={guide}/>
        ))}
      </GuidesContainer>
    </> 
  );
};
