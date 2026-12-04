import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { MemoryRouter } from 'react-router'
import { ta } from '@/test/admin'
import { DataTable } from './DataTable'
import { adminColumns } from './dataTable'
import { presetRange, type DateRange } from './dateRange'
import { DateRangePicker } from './DateRangePicker'
import { Dialog } from './Dialog'
import { EmptyState } from './EmptyState'
import { FilterBar } from './FilterBar'
import { StatCard } from './StatCard'
import { StatusBadge } from './StatusBadge'

type Row = { id: string; name: string; seats: number }
const rows: Row[] = Array.from({ length: 30 }, (_, i) => ({
  id: `r${i + 1}`,
  name: `Misafir ${String(i + 1).padStart(2, '0')}`,
  seats: (i * 7) % 11,
}))
const col = adminColumns<Row>()
const columns = [
  col.accessor('name', { header: 'Ad' }),
  col.accessor('seats', { header: 'Koltuk', meta: { align: 'right' } }),
]

function bodyRows() {
  const table = screen.getByRole('table', { name: 'Misafirler' })
  return within(table).getAllByRole('row').slice(1)
}

describe('DataTable', () => {
  it('sorts by a column (numbers largest first) and reports it with aria-sort', async () => {
    render(<DataTable data={rows} columns={columns} getRowId={(r) => r.id} caption="Misafirler" />)
    await userEvent.click(screen.getByRole('button', { name: /Koltuk/ }))
    const header = screen.getByRole('columnheader', { name: /Koltuk/ })
    expect(header).toHaveAttribute('aria-sort', 'descending')
    expect(within(bodyRows()[0]).getAllByRole('cell')[1]).toHaveTextContent('10')
    await userEvent.click(screen.getByRole('button', { name: /Koltuk/ }))
    expect(header).toHaveAttribute('aria-sort', 'ascending')
    expect(within(bodyRows()[0]).getAllByRole('cell')[1]).toHaveTextContent('0')
  })

  it('pages through rows', async () => {
    render(
      <DataTable
        data={rows}
        columns={columns}
        getRowId={(r) => r.id}
        caption="Misafirler"
        pageSize={10}
      />,
    )
    expect(bodyRows()).toHaveLength(10)
    expect(screen.getByText('1–10 / 30')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: ta('admin:table.next') }))
    expect(screen.getByText('11–20 / 30')).toBeInTheDocument()
    expect(bodyRows()[0]).toHaveTextContent('Misafir 11')
  })

  it('hides a column from the column picker', async () => {
    render(<DataTable data={rows} columns={columns} getRowId={(r) => r.id} caption="Misafirler" />)
    await userEvent.click(screen.getByRole('button', { name: ta('admin:table.columnsLabel') }))
    await userEvent.click(screen.getByRole('checkbox', { name: 'Koltuk' }))
    expect(screen.queryByRole('columnheader', { name: /Koltuk/ })).not.toBeInTheDocument()
  })

  it('selects rows and offers bulk actions for them', async () => {
    render(
      <DataTable
        data={rows}
        columns={columns}
        getRowId={(r) => r.id}
        caption="Misafirler"
        pageSize={10}
        rowLabel={(r) => r.name}
        bulkActions={(selected) => <button type="button">{`${selected.length} dışa aktar`}</button>}
      />,
    )
    await userEvent.click(
      screen.getByRole('checkbox', { name: ta('admin:table.selectRow', { row: 'Misafir 02' }) }),
    )
    expect(screen.getByText(ta('admin:table.selected', { count: 1 }))).toBeInTheDocument()
    await userEvent.click(screen.getByRole('checkbox', { name: ta('admin:table.selectAll') }))
    expect(screen.getByRole('button', { name: '10 dışa aktar' })).toBeInTheDocument()
  })

  it('shows the empty state when there is nothing to list', () => {
    render(
      <DataTable
        data={[]}
        columns={columns}
        getRowId={(r) => r.id}
        caption="Misafirler"
        empty={<EmptyState title="Henüz misafir yok" />}
      />,
    )
    expect(screen.getByText('Henüz misafir yok')).toBeInTheDocument()
    expect(screen.queryByRole('table')).not.toBeInTheDocument()
  })
})

describe('Dialog', () => {
  function Harness() {
    const [open, setOpen] = useState(false)
    return (
      <>
        <button type="button" onClick={() => setOpen(true)}>
          Aç
        </button>
        <Dialog open={open} onClose={() => setOpen(false)} title="Ödeme ekle">
          <label>
            Tutar
            <input />
          </label>
        </Dialog>
      </>
    )
  }

  it('moves focus in, closes on Escape and returns focus', async () => {
    render(<Harness />)
    const trigger = screen.getByRole('button', { name: 'Aç' })
    await userEvent.click(trigger)
    expect(screen.getByRole('dialog', { name: 'Ödeme ekle' })).toBeInTheDocument()
    expect(screen.getByLabelText('Tutar')).toHaveFocus()
    await userEvent.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(trigger).toHaveFocus()
  })
})

describe('DateRangePicker', () => {
  function Harness() {
    const [range, setRange] = useState<DateRange>({})
    return (
      <>
        <DateRangePicker label="Oluşturma tarihi" value={range} onChange={setRange} />
        <output>{`${range.from ?? ''}|${range.to ?? ''}`}</output>
      </>
    )
  }

  it('applies presets and keeps the end after the start', async () => {
    render(<Harness />)
    await userEvent.click(
      screen.getByRole('button', { name: ta('admin:dateRange.presets.thisMonth') }),
    )
    expect(screen.getByRole('status')).toHaveTextContent('2026-11-01|2026-11-30')
    const from = screen.getByLabelText(ta('admin:dateRange.from'))
    await userEvent.clear(from)
    await userEvent.type(from, '2026-12-15')
    expect(screen.getByRole('status')).toHaveTextContent('2026-12-15|2026-12-15')
  })

  it('computes ranges relative to today', () => {
    expect(presetRange('lastMonth', '2027-01-10')).toEqual({ from: '2026-12-01', to: '2026-12-31' })
    expect(presetRange('last30', '2027-01-10')).toEqual({ from: '2026-12-12', to: '2027-01-10' })
  })
})

describe('small parts', () => {
  it('labels booking statuses in turkish', () => {
    render(<StatusBadge status="deposit_paid" />)
    expect(screen.getByText(ta('domain:bookingStatus.deposit_paid'))).toBeInTheDocument()
  })

  it('links a stat card to its list', () => {
    render(
      <MemoryRouter>
        <StatCard
          label="Bekleyen ödeme"
          value="12"
          to="bookings"
          query={{ status: 'pending_payment' }}
        />
      </MemoryRouter>,
    )
    expect(screen.getByRole('link', { name: /Bekleyen ödeme/ })).toHaveAttribute(
      'href',
      '/admin/bookings?status=pending_payment',
    )
  })

  it('clears active filters', async () => {
    const reset = vi.fn()
    render(
      <FilterBar activeCount={2} onReset={reset} result="4 kayıt">
        <span />
      </FilterBar>,
    )
    await userEvent.click(
      screen.getByRole('button', { name: ta('admin:filters.reset', { count: 2 }) }),
    )
    expect(reset).toHaveBeenCalled()
  })
})
