import { styled } from '@chatrank/styled';
import { Form, useSearchParams } from '@remix-run/react';
import { Search } from 'iconoir-react';

const Input = styled.input('w-11/12 p-4 outline-0')
const Container = styled(Form)('flex gap-2 rounded-2xl items-center justify-between bg-gray-200 w-9/12')
const SearchButton = styled.button('h-8 w-8 flex items-center justify-center mr-4 hover:text-gray-600 transition-all text-gray-500 cursor-pointer')

type SearchInputProps = {
  placeholder?: string
}

export const SearchInput = (props: SearchInputProps) => {
    const { placeholder = '' } = props
    const [searchParams, setSearchParams] = useSearchParams()
    const query = searchParams.get('query') || ''

    const handleSearch = (newQuery: string) => {
        setSearchParams(prev => {
            const newSearchParams = new URLSearchParams(prev)
            if (newQuery.trim()) {
                newSearchParams.set('query', newQuery.trim())
            } else {
                newSearchParams.delete('query')
            }
            return newSearchParams
        })
    }

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault()
      const formData = new FormData(e.currentTarget)
      const searchQuery = formData.get('query') as string
      handleSearch(searchQuery)
  }


    return (
        <Container onSubmit={handleSubmit}>
            <Input 
                name='query'
                type='text' 
                placeholder={placeholder}
                defaultValue={query}
            />
            <SearchButton type='submit'>
                <Search />
            </SearchButton>
        </Container>
    );
};
