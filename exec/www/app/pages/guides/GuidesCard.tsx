import { styled } from '@chatrank/styled';
import { Link } from '@remix-run/react';
import { Hashtag, JournalPage } from 'iconoir-react';
import { BlogAuthorList } from '~/controllers/blogs/useBlogAuthors';
import { BlogList } from '~/controllers/blogs/useBlogList';
import { Heading } from '~/rocket-pack';

const GuideCard = styled.div('flex flex-col bg-white rounded-lg w-full h-fit px-6 py-5 gap-4')
const GuideCardCreateDate = styled.div('text-gray-400')
const JournalIcon = styled.span('inline-flex flex-row items-center gap-2 bg-orange-50 text-orange-500 rounded-lg px-3 py-2 text-sm')
const GuideCardContent = styled.div('flex flex-col gap-2')
const GuideCardContentText = styled.p('text-gray-400')
const GuideCardFooter = styled.div('flex justify-between items-center')
const GuideCardAuthor = styled.div('flex items-center gap-3')
const GuideCardAuthorTags = styled.div('text-gray-400 flex gap-3 items-center')
const GuideCardTag = styled(Link)('flex hover:underline flex-row gap-1 items-center text-sm')
const GuideCardHeading = styled(Heading)('hover:underline w-fit')

type GuidesCardProps = {
  data: { author: BlogAuthorList[number] | undefined } & BlogList[number]
}

export const GuidesCard = (props: GuidesCardProps) => {
  const { data } = props

  return (
    <GuideCard key={data.id}>
      <GuideCardContent>
        <GuideCardHeading size='md' weight='semibold' level={2}>
          <Link to={`/guides/${data.slug}`}>{data.title}</Link>
        </GuideCardHeading>
        <GuideCardContentText>{data.summary}</GuideCardContentText>
      </GuideCardContent>
      <GuideCardFooter>
        <GuideCardAuthor>
          <JournalIcon>
            <JournalPage className='size-3' />
            <span>Guide</span>
          </JournalIcon>
        </GuideCardAuthor>
        <GuideCardAuthorTags>
          {data.categories?.map((category) => (
            <GuideCardTag to={`?category=${category}`}>
              <Hashtag className='size-3' />
              <span>{category}</span>
            </GuideCardTag>
          ))}
        </GuideCardAuthorTags>
      </GuideCardFooter>
    </GuideCard>
  );
};
