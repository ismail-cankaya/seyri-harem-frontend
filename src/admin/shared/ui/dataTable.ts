import {
  columnVisibilityFeature,
  createColumnHelper,
  createPaginatedRowModel,
  createSortedRowModel,
  rowPaginationFeature,
  rowSelectionFeature,
  rowSortingFeature,
  sortFn_alphanumeric,
  sortFn_basic,
  sortFn_datetime,
  sortFn_text,
  tableFeatures,
  type ColumnDef,
  type RowData,
  type TableFeatures,
} from '@tanstack/react-table'

/** The table features every admin list uses; registered once so rows models stay stable. */
export const adminTableFeatures = tableFeatures({
  rowSortingFeature,
  columnVisibilityFeature,
  rowSelectionFeature,
  rowPaginationFeature,
  sortedRowModel: createSortedRowModel(),
  paginatedRowModel: createPaginatedRowModel(),
  sortFns: {
    alphanumeric: sortFn_alphanumeric,
    basic: sortFn_basic,
    datetime: sortFn_datetime,
    text: sortFn_text,
  },
})

export type AdminTableFeatures = typeof adminTableFeatures

// oxlint-disable-next-line typescript/no-explicit-any -- column values differ per column
export type AdminColumn<T extends RowData> = ColumnDef<AdminTableFeatures, T, any>

/** Typed column helper for admin tables: `const col = adminColumns<Booking>()`. */
export function adminColumns<T extends RowData>() {
  return createColumnHelper<AdminTableFeatures, T>()
}

declare module '@tanstack/react-table' {
  // Augments TanStack's (empty) column meta with what the admin table renders.
  interface ColumnMeta<in out TFeatures extends TableFeatures, in out TData, TValue> {
    /** Name in the column picker when the header is not plain text. */
    label?: string
    /** Numbers and money align right. */
    align?: 'right'
    /** Keeps the column's cells on one line. */
    nowrap?: boolean
  }
}
