import { styled } from '@chatrank/styled'
import * as React from 'react'

import { Pagination } from './Pagination'

const TableRoot = styled.table('w-full border-collapse')
const TableWrapper = styled.div<{ grow: boolean }>((props) => 
  props.grow ? 'w-full overflow-x-auto' : 'w-full',
  ['grow']
)
const TableHeader = styled.thead('bg-gray-50')
const TableBody = styled.tbody('divide-y divide-gray-200')
const TableRow = styled.tr('hover:bg-gray-50')
const TableHeaderRow = styled.tr('')
const TableHeaderCell = styled.th('px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider')
const TableCell = styled.td('px-4 py-2 whitespace-nowrap text-sm text-gray-900')
const TableFooter = styled.tfoot('bg-gray-50')

interface TableContextValue {
  hoveredRow: string | null
  setHoveredRow: (id: string | null) => void
}

const TableContext = React.createContext<TableContextValue>({
  hoveredRow: null,
  setHoveredRow: () => {},
})

interface TableProps extends React.HTMLAttributes<HTMLTableElement> {
  children: React.ReactNode
  grow?: boolean
}

export function Table({ children, grow = false, ...props }: TableProps) {
  const [hoveredRow, setHoveredRow] = React.useState<string | null>(null)

  return (
    <TableWrapper grow={grow}>
      <TableContext.Provider value={{ hoveredRow, setHoveredRow }}>
        <TableRoot {...props}>{children}</TableRoot>
      </TableContext.Provider>
    </TableWrapper>
  )
}

interface TableHeaderProps extends React.HTMLAttributes<HTMLTableSectionElement> {
  children: React.ReactNode
}

Table.Header = function TableHeaderComponent({ children, ...props }: TableHeaderProps) {
  return <TableHeader {...props}>{children}</TableHeader>
}

interface TableBodyProps extends React.HTMLAttributes<HTMLTableSectionElement> {
  children: React.ReactNode
}

Table.Body = function TableBodyComponent({ children, ...props }: TableBodyProps) {
  return <TableBody {...props}>{children}</TableBody>
}

interface TableRowProps extends React.HTMLAttributes<HTMLTableRowElement> {
  children: React.ReactNode
  id?: string
}

Table.Row = function TableRowComponent({ children, id, ...props }: TableRowProps) {
  const { setHoveredRow } = React.useContext(TableContext)

  return (
    <TableRow
      onMouseEnter={() => id && setHoveredRow(id)}
      onMouseLeave={() => id && setHoveredRow(null)}
      {...props}
    >
      {children}
    </TableRow>
  )
}

interface TableHeaderCellProps extends React.ThHTMLAttributes<HTMLTableHeaderCellElement> {
  children?: React.ReactNode
}

Table.HeaderCell = function TableHeaderCellComponent({ children, ...props }: TableHeaderCellProps) {
  return <TableHeaderCell {...props}>{children}</TableHeaderCell>
}

interface TableCellProps extends React.TdHTMLAttributes<HTMLTableDataCellElement> {
  children: React.ReactNode
}

Table.HeaderRow = function TableHeaderRowComponent({ children, ...props }: TableRowProps) {
  return <TableHeaderRow {...props}>{children}</TableHeaderRow>
}

interface TableHeaderCellProps extends React.ThHTMLAttributes<HTMLTableCellElement> {
  children?: React.ReactNode
}

Table.Cell = function TableCellComponent({ children, ...props }: TableCellProps) {
  return <TableCell {...props}>{children}</TableCell>
}

interface TableFooterProps extends React.HTMLAttributes<HTMLTableSectionElement> {
  children: React.ReactNode
}

Table.Footer = function TableFooterComponent({ children, ...props }: TableFooterProps) {
  return <TableFooter {...props}>{children}</TableFooter>
}

Table.Pagination = Pagination
