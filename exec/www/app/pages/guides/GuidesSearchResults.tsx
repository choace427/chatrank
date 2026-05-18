import { styled } from "@chatrank/styled";
import { useEffect, useMemo } from "react";
import { SearchInput } from "~/components/search-input/SearchInput";
import { useBlogAuthors } from "~/controllers/blogs/useBlogAuthors";
import { useBlogSearch } from "~/controllers/blogs/useBlogSearch";
import { Heading } from "~/rocket-pack";
import { GuidesCard } from "./GuidesCard";

const HeaderSection = styled.div('flex flex-col gap-4 items-center mb-32 relative')
const Subtitle = styled.p('text-xl text-gray-600 max-w-2xl mx-auto mb-10')

const GuidesContainer = styled.div('flex flex-col gap-4')

export const GuidesSearchResults = () => {
  const guides = useBlogSearch()
  const authors = useBlogAuthors()

  useEffect(() => {
    console.log(guides)
  }, [guides])

  const cleanGuides = useMemo(() => {
    return guides.map(guide => ({
      ...guide,
      author: authors.find(a => a.id === guide.authorId),
    }))
  }, [guides, authors])

  return (
    <>
      <HeaderSection>
        <Heading size='4xl' weight='bold' level={1}>Need some help?</Heading>
        <Subtitle>
          Search our knowledge base to answer your question
        </Subtitle>
        <SearchInput placeholder="Let us know how we can help"/>
      </HeaderSection>
      <GuidesContainer>
        {cleanGuides.map(guide => (
            <GuidesCard data={guide}/>
        ))}
      </GuidesContainer>
    </>
  );
};
