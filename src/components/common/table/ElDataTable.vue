<script lang="ts">
/**
 * Element 表格适配：吃 CommonTable 使用的 Naive DataTable 契约，
 * 内部用 ElTable + ElPagination；virtualScroll 时对平坦表走 ElTableV2。
 */
import {
  computed,
  defineComponent,
  h,
  nextTick,
  ref,
  watch,
  withDirectives,
  type PropType,
  type VNodeChild,
} from 'vue'
import {
  ElAutoResizer,
  ElPagination,
  ElTable,
  ElTableColumn,
  ElTableV2,
  vLoading,
} from 'element-plus'
import type { UiTableColumn, UiTableSortState } from './tableTypes'

type V2Column = {
  key: string
  dataKey: string
  title: string
  width: number
  flexGrow?: number
  align?: string
  cellRenderer?: (props: { rowData: Record<string, unknown>, rowIndex: number }) => VNodeChild
}

export type { UiTableColumn, UiTableSortState }

type PaginationConf = false | {
  page?: number
  pageSize?: number
  itemCount?: number
  pageCount?: number
  showSizePicker?: boolean
  pageSizes?: number[]
  onChange?: (page: number) => void
  onUpdatePageSize?: (pageSize: number) => void
}

function colKey(col: UiTableColumn, index: number): string {
  if (col.key != null)
    return String(col.key)
  if (col.type)
    return `__${col.type}_${index}`
  return `__col_${index}`
}

function resolveTitle(col: UiTableColumn): VNodeChild {
  const t = col.title
  if (typeof t === 'function')
    return t()
  return t != null ? String(t) : ''
}

function toElFixed(fixed?: 'left' | 'right' | boolean) {
  if (fixed === true)
    return 'left'
  if (fixed === 'left' || fixed === 'right')
    return fixed
  return undefined
}

function escapeCsv(value: string) {
  if (/[",\n\r]/.test(value))
    return `"${value.replace(/"/g, '""')}"`
  return value
}

function flattenExportCols(cols: UiTableColumn[]): UiTableColumn[] {
  const out: UiTableColumn[] = []
  for (const col of cols) {
    if (col.type === 'selection' || col.type === 'expand')
      continue
    if (col.children?.length) {
      out.push(...flattenExportCols(col.children))
      continue
    }
    if (col.allowExport === false)
      continue
    out.push(col)
  }
  return out
}

function cellText(
  col: UiTableColumn,
  row: Record<string, unknown>,
  index: number,
  getCsvCell?: (value: unknown, row: Record<string, unknown>, col: { key?: string | number }) => string,
) {
  const key = col.key
  const value = key != null ? row[String(key)] : undefined
  if (getCsvCell)
    return getCsvCell(value, row, { key })
  if (value == null)
    return ''
  return typeof value === 'string' ? value : String(value)
}

export default defineComponent({
  name: 'UiDataTable',
  inheritAttrs: false,
  props: {
    columns: { type: Array as PropType<UiTableColumn[]>, default: () => [] },
    data: { type: Array as PropType<Record<string, unknown>[]>, default: () => [] },
    pagination: {
      type: [Object, Boolean] as PropType<PaginationConf>,
      default: false,
    },
    rowKey: {
      type: [String, Function] as PropType<string | ((row: Record<string, unknown>) => string | number)>,
      default: undefined,
    },
    loading: { type: Boolean, default: false },
    flexHeight: { type: Boolean, default: false },
    virtualScroll: { type: Boolean, default: false },
    remote: { type: Boolean, default: false },
    summary: { type: [Function, Object] as PropType<((pageData: Record<string, unknown>[]) => Record<string, { value?: VNodeChild }>) | unknown>, default: undefined },
    checkedRowKeys: { type: Array as PropType<Array<string | number>>, default: undefined },
    onUpdateCheckedRowKeys: { type: Function as PropType<(keys: Array<string | number>) => void>, default: undefined },
    childrenKey: { type: String, default: 'children' },
    defaultExpandAll: { type: Boolean, default: undefined },
    indent: { type: Number, default: undefined },
    getCsvCell: {
      type: Function as PropType<(value: unknown, row: Record<string, unknown>, col: { key?: string | number }) => string>,
      default: undefined,
    },
  },
  emits: {
    'update:sorter': (_sorter: UiTableSortState | UiTableSortState[] | null) => true,
    'update:filters': (_filters: Record<string, string | number | Array<string | number> | null>) => true,
    'update:checked-row-keys': (_keys: Array<string | number>) => true,
  },
  setup(props, { emit, slots, attrs, expose }) {
    const tableRef = ref<{ toggleRowSelection: (row: Record<string, unknown>, selected?: boolean) => void } | null>(null)
    const syncingSelection = ref(false)

    const rowKeyFn = computed(() => {
      const rk = props.rowKey
      if (typeof rk === 'function')
        return rk
      if (typeof rk === 'string' && rk)
        return (row: Record<string, unknown>) => row[rk] as string | number
      return (row: Record<string, unknown>) =>
        (row.id ?? row.key ?? JSON.stringify(row)) as string | number
    })

    const hasTree = computed(() =>
      props.data.some(row => Array.isArray(row[props.childrenKey]) && (row[props.childrenKey] as unknown[]).length > 0),
    )

    const treeProps = computed(() =>
      hasTree.value || props.defaultExpandAll != null
        ? { children: props.childrenKey, hasChildren: 'hasChildren' }
        : undefined,
    )

    /** 分页由 CommonTable / 页面受控，这里始终展示传入的当前页 data */
    const pageData = computed(() => props.data)

    const total = computed(() => {
      const conf = props.pagination
      if (!conf || typeof conf !== 'object')
        return props.data.length
      return conf.itemCount ?? props.data.length
    })

    function resolveRowKey(row: Record<string, unknown>) {
      return rowKeyFn.value(row)
    }

    function setCheckedKeys(keys: Array<string | number>) {
      props.onUpdateCheckedRowKeys?.(keys)
      emit('update:checked-row-keys', keys)
    }

    function syncSelection() {
      const table = tableRef.value
      if (!table || props.checkedRowKeys == null)
        return
      syncingSelection.value = true
      const keySet = new Set(props.checkedRowKeys.map(String))
      const walk = (rows: Record<string, unknown>[]) => {
        for (const row of rows) {
          const key = resolveRowKey(row)
          table.toggleRowSelection(row, keySet.has(String(key)))
          const kids = row[props.childrenKey]
          if (Array.isArray(kids))
            walk(kids as Record<string, unknown>[])
        }
      }
      walk(pageData.value)
      nextTick(() => {
        syncingSelection.value = false
      })
    }

    watch(
      () => [props.checkedRowKeys, pageData.value] as const,
      () => {
        nextTick(() => syncSelection())
      },
      { deep: true },
    )

    function onSelectionChange(rows: Record<string, unknown>[]) {
      if (syncingSelection.value)
        return
      setCheckedKeys(rows.map(resolveRowKey))
    }

    function onSortChange(payload: { prop: string, order: 'ascending' | 'descending' | null }) {
      if (!payload.prop) {
        emit('update:sorter', null)
        return
      }
      const order = payload.order === 'ascending'
        ? 'ascend'
        : payload.order === 'descending'
          ? 'descend'
          : false
      emit('update:sorter', { columnKey: payload.prop, order })
    }

    function onFilterChange(filters: Record<string, Array<string | number>>) {
      const mapped: Record<string, string | number | Array<string | number> | null> = {}
      for (const [k, v] of Object.entries(filters))
        mapped[k] = v?.length ? v : null
      emit('update:filters', mapped)
    }

    const showSummary = computed(() => typeof props.summary === 'function')

    function summaryMethod(param: { columns: Array<{ property?: string }>, data: Record<string, unknown>[] }) {
      if (typeof props.summary !== 'function')
        return param.columns.map(() => '')
      const summaryFn = props.summary as (data: Record<string, unknown>[]) => Record<string, { value?: VNodeChild }>
      const rowMap = summaryFn(param.data)
      return param.columns.map((col) => {
        const key = col.property
        if (!key)
          return ''
        const cell = rowMap?.[key]
        const value = cell?.value
        if (value == null)
          return ''
        return typeof value === 'string' || typeof value === 'number' ? String(value) : ''
      })
    }

    function selectable(row: Record<string, unknown>) {
      const sel = props.columns.find(c => c.type === 'selection')
      if (sel?.disabled)
        return !sel.disabled(row)
      return true
    }

    function renderColumns(cols: UiTableColumn[]): VNodeChild[] {
      return cols.map((col, index) => {
        const key = colKey(col, index)

        if (col.type === 'selection') {
          return h(ElTableColumn, {
            key,
            type: 'selection',
            width: col.width ?? 48,
            fixed: toElFixed(col.fixed),
            reserveSelection: true,
            selectable,
          })
        }

        if (col.type === 'expand') {
          return h(ElTableColumn, {
            key,
            type: 'expand',
            width: col.width ?? 48,
            fixed: toElFixed(col.fixed),
          }, {
            default: ({ row, $index }: { row: Record<string, unknown>, $index: number }) =>
              col.renderExpand?.(row, $index) ?? null,
          })
        }

        if (col.children?.length) {
          return h(
            ElTableColumn,
            {
              key,
              label: typeof col.title === 'string' ? col.title : undefined,
              align: col.align,
            },
            {
              header: typeof col.title === 'function' ? () => resolveTitle(col) : undefined,
              default: () => renderColumns(col.children!),
            },
          )
        }

        const prop = col.key != null ? String(col.key) : undefined
        const sortable = col.sorter
          ? 'custom'
          : false
        const filters = col.filter && col.filterOptions?.length
          ? col.filterOptions.map(o => ({ text: o.label, value: o.value }))
          : undefined

        /**
         * Element Plus：列全是固定 width 时表格不会铺满容器。
         * 非 fixed 且只写了 width 时按 minWidth 处理，宽屏自动均分剩余空间。
         * 显式 minWidth / fixed 列仍尊重原 width。
         */
        const elFixed = toElFixed(col.fixed)
        const flexible = !elFixed && col.width != null && col.minWidth == null

        return h(ElTableColumn as any, {
          key,
          prop,
          label: typeof col.title === 'string' ? col.title : undefined,
          width: flexible ? undefined : col.width,
          minWidth: flexible
            ? col.width
            : (col.minWidth ?? (col.width ? undefined : 100)),
          fixed: elFixed,
          align: col.align,
          sortable,
          resizable: col.resizable !== false,
          showOverflowTooltip: !!col.ellipsis,
          filters,
          filterMultiple: col.filterMultiple !== false,
          columnKey: prop,
        }, {
          header: typeof col.title === 'function' ? () => resolveTitle(col) : undefined,
          default: ({ row, $index }: { row: Record<string, unknown>, $index: number }) => {
            if (col.render)
              return col.render(row, $index)
            const val = prop ? row[prop] : undefined
            return val == null ? '' : String(val)
          },
        })
      })
    }

    function downloadCsv(options?: { fileName?: string, keepOriginalData?: boolean }) {
      const fileName = options?.fileName ?? 'data'
      const rows = options?.keepOriginalData === false ? pageData.value : props.data
      const cols = flattenExportCols(props.columns)
      const header = cols.map(c => {
        const t = c.title
        return escapeCsv(typeof t === 'function' ? '' : String(t ?? c.key ?? ''))
      })
      const lines = [header.join(',')]
      rows.forEach((row, index) => {
        lines.push(
          cols.map(col => escapeCsv(cellText(col, row, index, props.getCsvCell))).join(','),
        )
      })
      const blob = new Blob([`\uFEFF${lines.join('\n')}`], { type: 'text/csv;charset=utf-8;' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = fileName.endsWith('.csv') ? fileName : `${fileName}.csv`
      a.click()
      URL.revokeObjectURL(url)
    }

    const canUseVirtual = computed(() => {
      if (!props.virtualScroll)
        return false
      if (hasTree.value)
        return false
      if (showSummary.value)
        return false
      if (props.columns.some(c => c.type === 'expand' || c.children?.length))
        return false
      return true
    })

    const virtualRows = computed(() =>
      pageData.value.map((row) => {
        const rk = resolveRowKey(row)
        return { ...row, __rowKey: rk }
      }),
    )

    function toV2Columns(cols: UiTableColumn[]): V2Column[] {
      return cols.map((col, index) => {
        const key = colKey(col, index)
        const dataKey = col.key != null ? String(col.key) : key
        const width = Number(col.width ?? col.minWidth ?? 120)
        const elFixed = toElFixed(col.fixed)
        /** 与 ElTable 一致：非 fixed 列参与剩余宽度分配 */
        const flexGrow = elFixed || col.type === 'selection' ? 0 : 1

        if (col.type === 'selection') {
          return {
            key,
            dataKey: key,
            title: '',
            width: Number(col.width ?? 48),
            flexGrow: 0,
            cellRenderer: ({ rowData }) => {
              const checked = (props.checkedRowKeys || []).map(String).includes(String(rowData.__rowKey ?? resolveRowKey(rowData)))
              return h('input', {
                type: 'checkbox',
                checked,
                disabled: !selectable(rowData),
                onChange: (e: Event) => {
                  const on = (e.target as HTMLInputElement).checked
                  const cur = [...(props.checkedRowKeys || [])]
                  const rk = (rowData.__rowKey ?? resolveRowKey(rowData)) as string | number
                  const i = cur.findIndex(k => String(k) === String(rk))
                  if (on && i < 0)
                    cur.push(rk)
                  if (!on && i >= 0)
                    cur.splice(i, 1)
                  setCheckedKeys(cur)
                },
              })
            },
          }
        }

        return {
          key,
          dataKey,
          title: typeof col.title === 'string' ? col.title : String(col.key ?? ''),
          width,
          flexGrow,
          align: col.align,
          cellRenderer: ({ rowData, rowIndex }) => {
            if (col.render)
              return col.render(rowData, rowIndex)
            const val = col.key != null ? rowData[String(col.key)] : undefined
            return val == null ? '' : String(val)
          },
        }
      })
    }

    expose({
      downloadCsv,
      tableRef,
    })

    return () => {
      const conf = props.pagination
      const showPager = conf && typeof conf === 'object'
      const emptySlot = slots.empty
      const useV2 = canUseVirtual.value

      const tableNode = useV2
        ? withDirectives(
            h(
              'div',
              { class: 'ui-data-table__virtual', style: { height: props.flexHeight ? '100%' : '480px' } },
              [
                h(ElAutoResizer, null, {
                  default: ({ height, width }: { height: number, width: number }) =>
                    h(ElTableV2 as any, {
                      columns: toV2Columns(props.columns) as any,
                      data: virtualRows.value,
                      width,
                      height,
                      rowKey: '__rowKey',
                      rowHeight: 40,
                      headerHeight: 40,
                      fixed: true,
                    }),
                }),
              ],
            ),
            [[vLoading, props.loading]],
          )
        : withDirectives(
            h(
              ElTable as any,
              {
                ref: tableRef,
                class: 'ui-data-table__table',
                data: pageData.value,
                rowKey: rowKeyFn.value,
                height: props.flexHeight ? '100%' : undefined,
                border: false,
                stripe: false,
                treeProps: treeProps.value,
                defaultExpandAll: props.defaultExpandAll,
                indent: props.indent,
                showSummary: showSummary.value,
                summaryMethod: showSummary.value ? summaryMethod : undefined,
                onSelectionChange,
                onSortChange,
                onFilterChange,
              },
              {
                default: () => renderColumns(props.columns),
                empty: emptySlot ? () => emptySlot() : undefined,
              },
            ),
            [[vLoading, props.loading]],
          )

      return h(
        'div',
        {
          class: [
            'ui-data-table',
            props.flexHeight ? 'ui-data-table--flex' : null,
            useV2 ? 'ui-data-table--virtual' : null,
            attrs.class,
          ],
          style: attrs.style as string | Record<string, string> | undefined,
        },
        [
          tableNode,
          showPager
            ? h(
                'div',
                { class: 'ui-data-table__pager' },
                [
                  h(ElPagination, {
                    background: true,
                    layout: 'total, sizes, prev, pager, next, jumper',
                    currentPage: conf.page ?? 1,
                    pageSize: conf.pageSize ?? 10,
                    pageSizes: conf.pageSizes ?? [10, 20, 30, 40, 50],
                    total: total.value,
                    onCurrentChange: (page: number) => conf.onChange?.(page),
                    onSizeChange: (size: number) => conf.onUpdatePageSize?.(size),
                  }),
                ],
              )
            : null,
        ],
      )
    }
  },
})
</script>

<style>
.ui-data-table {
  width: 100%;
  min-width: 0;
}
.ui-data-table--flex {
  height: 100%;
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
.ui-data-table--flex .ui-data-table__table,
.ui-data-table--flex .ui-data-table__virtual {
  flex: 1 1 0%;
  min-height: 0;
  width: 100%;
}
.ui-data-table__table {
  width: 100%;
}
.ui-data-table__virtual {
  width: 100%;
}
.ui-data-table__pager {
  display: flex;
  justify-content: flex-end;
  padding-top: 12px;
  flex-shrink: 0;
}
</style>
