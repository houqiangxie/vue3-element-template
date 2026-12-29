import type { VNodeChild } from 'vue'

/** CommonTable / fieldSchema 使用的列契约（与 Naive columns 形状对齐的子集） */
export type UiTableColumn = {
  type?: 'selection' | 'expand' | string
  key?: string | number
  title?: string | (() => VNodeChild)
  width?: number | string
  minWidth?: number | string
  maxWidth?: number | string
  fixed?: 'left' | 'right' | boolean
  align?: 'left' | 'center' | 'right'
  sorter?: boolean | 'default' | ((a: unknown, b: unknown) => number)
  filter?: boolean | 'default' | ((value: unknown, row: Record<string, unknown>) => boolean)
  filterOptions?: Array<{ label: string, value: string | number }>
  filterMultiple?: boolean
  ellipsis?: boolean | { tooltip?: boolean }
  resizable?: boolean
  multiple?: boolean
  disabled?: (row: Record<string, unknown>) => boolean
  expandable?: (row: Record<string, unknown>) => boolean
  render?: (row: Record<string, unknown>, index: number) => VNodeChild
  renderExpand?: (row: Record<string, unknown>, index: number) => VNodeChild
  children?: UiTableColumn[]
  allowExport?: boolean
  [key: string]: unknown
}

export type UiTableSortState = {
  columnKey: string | number
  order: 'ascend' | 'descend' | false
}

/** 业务侧常用别名 */
export type DataTableColumns = UiTableColumn[]
export type DataTableColumn = UiTableColumn
export type DataTableSortState = UiTableSortState
export type DataTableProps = Record<string, unknown>
export type DropdownOption = Record<string, unknown>
export type ButtonProps = Record<string, unknown>
