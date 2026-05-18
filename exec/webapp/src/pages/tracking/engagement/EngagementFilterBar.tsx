import { CompactToggleBox } from '@chatrank/ui-kit'
import { ViewGrid } from 'iconoir-react'
import { SiOpenai, SiGoogle} from '@icons-pack/react-simple-icons'
import { styled } from '@chatrank/styled'
import { makeLocalStorageHook } from '@/util/useLocalStorage'
import { z } from 'zod'

export const useDataSourceMode = makeLocalStorageHook('engagement:mode', z.enum(['all', 'chatgpt', 'google']))
// const useDataViewMode = makeLocalStorageHook('engagement:view', z.enum(['estimates', 'real']))

const ToggleText = styled.div('text-sm')

export function EngagementFilterBar() {
  // const [viewMode, setViewMode] = useDataViewMode('estimates')
  const [dataSourceMode, setDataSourceMode] = useDataSourceMode('all')


  return (
    <>
      <CompactToggleBox>
        <CompactToggleBox.Button
          size="sm"
          active={dataSourceMode === 'all'}
          onClick={() => setDataSourceMode('all')}
        >
          <ViewGrid className="size-3" />
          <ToggleText>All Data</ToggleText>
        </CompactToggleBox.Button>
        <CompactToggleBox.Button
          size="sm"
          active={dataSourceMode === 'chatgpt'}
          onClick={() => setDataSourceMode('chatgpt')}
        >
          <SiOpenai className="size-3" />
          <ToggleText>ChatGPT</ToggleText>
        </CompactToggleBox.Button>
        <CompactToggleBox.Button
          size="sm"
          active={dataSourceMode === 'google'}
          onClick={() => setDataSourceMode('google')}
        >
          <SiGoogle className="size-3" />
          <ToggleText>Google</ToggleText>
        </CompactToggleBox.Button>
      </CompactToggleBox>
      {/* <CompactToggleBox>
        <CompactToggleBox.Button
          size="sm"
          active={viewMode === 'estimates'}
          onClick={() => setViewMode('estimates')}
        >
          <Asterisk className="size-3" />
          <ToggleText>Traffic Estimates</ToggleText>
        </CompactToggleBox.Button>
        <CompactToggleBox.Button
          size="sm"
          active={viewMode === 'real'}
          onClick={() => setViewMode('real')}
        >
          <MapsArrowDiagonal className="size-3" />
          <ToggleText>Real User Traffic</ToggleText>
        </CompactToggleBox.Button>
      </CompactToggleBox> */}
    </>
  )
}