import { useMemo, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import {
  useTable,
  type PaginationState,
  type RowSelectionState,
  type SortingState,
  type ColumnVisibilityState as VisibilityState,
  type RowData,
} from '@tanstack/react-table'
import { ArrowDown, ArrowUp, ArrowUpDown, ChevronLeft, ChevronRight, Columns3 } from 'lucide-react'
import { cn } from '@/shared/lib/cn'
import { adminTableFeatures, type AdminColumn } from './dataTable'
import { EmptyState } from './EmptyState'
import { Popover } from './Popover'

const PAGE_SIZES = [10, 25, 50, 100]
const SELECT_COLUMN = '__select'

function readVisibility(key?: string): VisibilityState {
  if (!key) return {}
  try {
    return JSON.parse(
      window.localStorage.getItem(`sh-admin-columns:${key}`) ?? '{}',
    ) as VisibilityState
  } catch {
    return {}
  }
}

export type DataTableProps<T extends RowData> = {
  data: T[]
  columns: AdminColumn<T>[]
  getRowId: (row: T) => string
  /** Accessible name of the table (rendered as a visually hidden caption). */
  caption: string
  initialSorting?: SortingState
  pageSize?: number
  /** Adds row checkboxes and calls this with the selected rows to render bulk actions. */
  bulkActions?: (selected: T[], clear: () => void) => ReactNode
  /** Remembers hidden columns under this key (a UI preference only). */
  persistKey?: string
  /** Columns hidden until the user shows them. */
  initiallyHidden?: string[]
  /** Shown instead of rows when `data` is empty. */
  empty?: ReactNode
  /** Accessible label for a row in the selection checkbox (e.g. the reference). */
  rowLabel?: (row: T) => string
  /**
   * Back to the first page and no selection when this value changes (e.g. the serialised
   * filter). A refetch of the same list keeps the page the user is on.
   */
  resetPageOn?: string
}

/**
 * Dense admin table on TanStack Table: sortable headers (aria-sort), column picker, client-side
 * pagination, optional row selection with bulk actions and a header that stays in view while the
 * body scrolls. Wide tables scroll sideways on tablets.
 */
export function DataTable<T extends RowData>({
  data,
  columns,
  getRowId,
  caption,
  initialSorting = [],
  pageSize = 25,
  bulkActions,
  persistKey,
  initiallyHidden = [],
  empty,
  rowLabel,
  resetPageOn,
}: DataTableProps<T>) {
  const { t } = useTranslation('admin')
  const [sorting, setSorting] = useState<SortingState>(initialSorting)
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize })
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({})
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>(() => ({
    ...Object.fromEntries(initiallyHidden.map((id) => [id, false])),
    ...readVisibility(persistKey),
  }))
  const selectable = Boolean(bulkActions)

  const [resetSeen, setResetSeen] = useState(resetPageOn)
  if (resetSeen !== resetPageOn) {
    setResetSeen(resetPageOn)
    setPagination((previous) => ({ ...previous, pageIndex: 0 }))
    setRowSelection({})
  }

  const allColumns = useMemo<AdminColumn<T>[]>(() => {
    if (!selectable) return columns
    const select: AdminColumn<T> = {
      id: SELECT_COLUMN,
      enableSorting: false,
      enableHiding: false,
      header: ({ table }) => (
        <input
          type="checkbox"
          aria-label={t('table.selectAll')}
          checked={table.getIsAllPageRowsSelected()}
          ref={(element) => {
            if (element) element.indeterminate = table.getIsSomePageRowsSelected()
          }}
          onChange={table.getToggleAllPageRowsSelectedHandler()}
          className="size-4 accent-[var(--sh-primary)]"
        />
      ),
      cell: ({ row }) => (
        <input
          type="checkbox"
          aria-label={t('table.selectRow', { row: rowLabel?.(row.original) ?? row.id })}
          checked={row.getIsSelected()}
          onChange={row.getToggleSelectedHandler()}
          className="size-4 accent-[var(--sh-primary)]"
        />
      ),
    }
    return [select, ...columns]
  }, [columns, selectable, rowLabel, t])

  const table = useTable({
    features: adminTableFeatures,
    data,
    columns: allColumns,
    getRowId,
    state: { sorting, pagination, rowSelection, columnVisibility },
    onSortingChange: setSorting,
    onPaginationChange: setPagination,
    onRowSelectionChange: setRowSelection,
    onColumnVisibilityChange: (updater) =>
      setColumnVisibility((previous: VisibilityState) => {
        const next = typeof updater === 'function' ? updater(previous) : updater
        if (persistKey) {
          try {
            window.localStorage.setItem(`sh-admin-columns:${persistKey}`, JSON.stringify(next))
          } catch {
            // preference only
          }
        }
        return next
      }),
    enableRowSelection: selectable,
  })

  const total = table.getPrePaginatedRowModel().rows.length
  const pageRows = table.getRowModel().rows
  const first = total === 0 ? 0 : pagination.pageIndex * pagination.pageSize + 1
  const last = Math.min(total, (pagination.pageIndex + 1) * pagination.pageSize)
  const selected = table.getSelectedRowModel().rows.map((row) => row.original)
  const hideable = table.getAllLeafColumns().filter((column) => column.getCanHide())

  return (
    <div className="overflow-hidden rounded-card border border-border bg-surface-raised">
      <div className="flex min-h-12 flex-wrap items-center gap-3 border-b border-border px-4 py-2">
        {selected.length > 0 && bulkActions ? (
          <>
            <p className="text-sm font-medium">{t('table.selected', { count: selected.length })}</p>
            {bulkActions(selected, () => table.resetRowSelection())}
            <button
              type="button"
              onClick={() => table.resetRowSelection()}
              className="text-sm text-ink-muted underline underline-offset-4 hover:text-ink"
            >
              {t('table.clearSelection')}
            </button>
          </>
        ) : (
          <p className="text-sm text-ink-muted tabular">
            {t('table.rows', { from: first, to: last, total })}
          </p>
        )}
        {hideable.length > 0 && (
          <div className="ml-auto">
            <Popover
              label={t('table.columnsLabel')}
              trigger={
                <>
                  <Columns3 aria-hidden className="size-4" />
                  {t('table.columns')}
                </>
              }
            >
              <fieldset className="flex flex-col">
                <legend className="sr-only">{t('table.columnsLabel')}</legend>
                {hideable.map((column) => {
                  const header = column.columnDef.header
                  const label =
                    column.columnDef.meta?.label ??
                    (typeof header === 'string' ? header : column.id)
                  return (
                    <label
                      key={column.id}
                      className="flex h-9 cursor-pointer items-center gap-2.5 rounded-sm px-2 text-sm hover:bg-ink/5"
                    >
                      <input
                        type="checkbox"
                        checked={column.getIsVisible()}
                        onChange={column.getToggleVisibilityHandler()}
                        className="size-4 accent-[var(--sh-primary)]"
                      />
                      {label}
                    </label>
                  )
                })}
              </fieldset>
            </Popover>
          </div>
        )}
      </div>

      {total === 0 ? (
        (empty ?? <EmptyState title={t('table.empty')} />)
      ) : (
        <div className="max-h-[calc(100dvh-16rem)] min-h-40 overflow-auto">
          <table className="w-full border-collapse text-sm">
            <caption className="sr-only">{caption}</caption>
            <thead>
              {table.getHeaderGroups().map((group) => (
                <tr key={group.id}>
                  {group.headers.map((header) => {
                    const sorted = header.column.getIsSorted()
                    const canSort = header.column.getCanSort()
                    const meta = header.column.columnDef.meta
                    return (
                      <th
                        key={header.id}
                        scope="col"
                        aria-sort={
                          sorted === 'asc'
                            ? 'ascending'
                            : sorted === 'desc'
                              ? 'descending'
                              : undefined
                        }
                        className={cn(
                          'sticky top-0 z-10 h-10 border-b border-border bg-surface-raised px-3 text-left text-xs font-medium whitespace-nowrap text-ink-muted first:pl-4 last:pr-4',
                          meta?.align === 'right' && 'text-right',
                          header.column.id === SELECT_COLUMN && 'w-10',
                        )}
                      >
                        {header.isPlaceholder ? null : canSort ? (
                          <button
                            type="button"
                            onClick={header.column.getToggleSortingHandler()}
                            className={cn(
                              'inline-flex items-center gap-1 rounded-sm hover:text-ink',
                              sorted && 'text-ink',
                            )}
                          >
                            <table.FlexRender header={header} />
                            {sorted === 'asc' ? (
                              <ArrowUp aria-hidden className="size-3.5" />
                            ) : sorted === 'desc' ? (
                              <ArrowDown aria-hidden className="size-3.5" />
                            ) : (
                              <ArrowUpDown aria-hidden className="size-3.5 opacity-40" />
                            )}
                          </button>
                        ) : (
                          <table.FlexRender header={header} />
                        )}
                      </th>
                    )
                  })}
                </tr>
              ))}
            </thead>
            <tbody>
              {pageRows.map((row) => (
                <tr
                  key={row.id}
                  aria-selected={selectable ? row.getIsSelected() : undefined}
                  className={cn(
                    'border-b border-border last:border-b-0 hover:bg-bg',
                    row.getIsSelected() && 'bg-primary/5',
                  )}
                >
                  {row.getVisibleCells().map((cell) => {
                    const meta = cell.column.columnDef.meta
                    return (
                      // oxlint-disable-next-line jsx-a11y/control-has-associated-label -- a data cell, labelled by its column header
                      <td
                        key={cell.id}
                        className={cn(
                          'h-11 px-3 py-2 align-middle first:pl-4 last:pr-4',
                          meta?.align === 'right' && 'text-right tabular',
                          meta?.nowrap && 'whitespace-nowrap',
                        )}
                      >
                        <table.FlexRender cell={cell} />
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {total > PAGE_SIZES[0] && (
        <div className="flex flex-wrap items-center justify-end gap-3 border-t border-border px-4 py-2 text-sm">
          <label className="flex items-center gap-2 text-ink-muted">
            {t('table.pageSize')}
            <select
              aria-label={t('table.pageSize')}
              value={pagination.pageSize}
              onChange={(event) => table.setPageSize(Number(event.target.value))}
              className="h-8 rounded-sm border border-border bg-surface-raised px-2 text-ink"
            >
              {PAGE_SIZES.map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>
          </label>
          <p className="text-ink-muted tabular">
            {t('table.page', {
              page: pagination.pageIndex + 1,
              pages: Math.max(1, table.getPageCount()),
            })}
          </p>
          <div className="flex gap-1">
            <button
              type="button"
              onClick={() => table.previousPage()}
              disabled={!table.getCanPreviousPage()}
              aria-label={t('table.previous')}
              className="grid size-8 place-items-center rounded-full border border-border hover:bg-ink/5 disabled:opacity-40"
            >
              <ChevronLeft aria-hidden className="size-4" />
            </button>
            <button
              type="button"
              onClick={() => table.nextPage()}
              disabled={!table.getCanNextPage()}
              aria-label={t('table.next')}
              className="grid size-8 place-items-center rounded-full border border-border hover:bg-ink/5 disabled:opacity-40"
            >
              <ChevronRight aria-hidden className="size-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
