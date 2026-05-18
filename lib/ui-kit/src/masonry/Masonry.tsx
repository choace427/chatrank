import { useEffect, useRef, useState } from 'react'
import { styled } from '@chatrank/styled'
import { useBreakpoint } from '../util'

const Container = styled.div('relative')
const MeasureContainer = styled.div('absolute top-0 left-0 opacity-0 pointer-events-none')
const ColumnContainer = styled.div('grid gap-6')

type ItemMeasurement = {
  height: number
  element: React.ReactNode
  key: string | number
}

type MasonryProps = {
  items: React.ReactNode[]
  columnCount?: number
  gap?: number
  itemKey: (index: number) => string | number
}

export function Masonry({ items, columnCount = 3, gap = 24, itemKey }: MasonryProps) {
  const [measurements, setMeasurements] = useState<ItemMeasurement[]>([])
  const [columns, setColumns] = useState<ItemMeasurement[][]>([])
  const measureRef = useRef<HTMLDivElement>(null)
  const [isReady, setIsReady] = useState(false)
  const isMobile = useBreakpoint('max-md')
  const columnsToUse = isMobile ? 1 : columnCount


  // Measure all items
  useEffect(() => {
    if (!measureRef.current) return
    const measurements: ItemMeasurement[] = []
    
    // Reset measurements when items change
    setIsReady(false)
    
    // Get all direct children
    const children = Array.from(measureRef.current.children)
    
    // Measure each child
    children.forEach((child, index) => {
      const height = child.getBoundingClientRect().height
      measurements.push({
        height,
        element: items[index],
        key: itemKey(index)
      })
    })
    
    setMeasurements(measurements)
  }, [items, itemKey])

  // Distribute items into columns
  useEffect(() => {
    if (measurements.length === 0) return

    // Initialize columns with empty arrays
    const cols: ItemMeasurement[][] = Array(columnsToUse)
      .fill(null)
      .map(() => [])

    // Calculate height of each column
    const columnHeights = Array(columnsToUse).fill(0)

    // Place each item in the shortest column
    measurements.forEach(measurement => {
      const shortestColumnIndex = columnHeights.indexOf(Math.min(...columnHeights))
      cols[shortestColumnIndex].push(measurement)
      columnHeights[shortestColumnIndex] += measurement.height + gap
    })

    setColumns(cols)
    setIsReady(true)
  }, [measurements, columnsToUse, gap])

  return (
    <Container>
      {/* Hidden container for measurements */}
      <MeasureContainer ref={measureRef}>
        {items.map((item, i) => (
          <div key={itemKey(i)}>{item}</div>
        ))}
      </MeasureContainer>

      {/* Visible masonry layout */}
      <div style={{ opacity: isReady ? 1 : 0, transition: 'opacity 0.2s' }}>
        <ColumnContainer style={{ 
          gridTemplateColumns: `repeat(${columnsToUse}, 1fr)`,
          gap: gap
        }}>
          {columns.map((column, colIndex) => (
            <div key={colIndex} style={{ display: 'flex', flexDirection: 'column', gap }}>
              {column.map(item => (
                <div key={item.key}>{item.element}</div>
              ))}
            </div>
          ))}
        </ColumnContainer>
      </div>
    </Container>
  )
}