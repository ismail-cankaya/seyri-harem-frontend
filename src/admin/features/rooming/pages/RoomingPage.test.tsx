import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { getDb } from '@/entities/api/mock/db'
import { signInAs, ta } from '@/test/admin'
import { renderRoute } from '@/test/renderRoute'

describe('rooming list', () => {
  it('moves a waiting guest into a room with the keyboard path, same gender only', async () => {
    await signInAs('staff')
    renderRoute('/admin/tours/tour-2026-12-ny/rooming')
    const user = userEvent.setup()

    const waiting = await screen.findByRole('heading', {
      name: ta('adminRooming:waiting.title'),
    })
    const panel = waiting.closest('section')!
    const select = within(panel).getAllByRole('combobox')[0]!
    const suffix = ta('adminRooming:moveLabel', { name: '' })
    const name = select.getAttribute('aria-label')!.slice(0, -suffix.length)
    const options = within(select)
      .getAllByRole('option')
      .slice(1)
      .map((option) => option.textContent)
    expect(options.length).toBeGreaterThan(0)

    await user.selectOptions(select, within(select).getAllByRole('option')[1]!)
    const room = await screen.findByRole('region', {
      name: options[0]!.replace(/ \(\d\/\d\)$/, ''),
    })
    expect(within(room).getByText(name)).toBeInTheDocument()

    // The guest's own select now offers the waiting list and only rooms of their gender.
    const male = ta('domain:gender.male')
    const female = ta('domain:gender.female')
    const gender = within(room).getByText(new RegExp(`^(${male}|${female})$`), {
      selector: 'span',
    }).textContent
    const other = gender === male ? female : male
    const roomsWithOther = screen
      .getAllByRole('region')
      .filter((region) => within(region).queryByText(other, { selector: 'span' }))
      .map((region) => region.getAttribute('aria-label'))
    const moveSelect = within(room).getByRole('combobox', {
      name: ta('adminRooming:moveLabel', { name }),
    })
    const targets = within(moveSelect)
      .getAllByRole('option')
      .map((option) => option.textContent ?? '')
    expect(targets).toContain(ta('adminRooming:toWaiting'))
    for (const label of roomsWithOther) {
      expect(targets.some((target) => target.startsWith(`${label} (`))).toBe(false)
    }
    expect(Object.keys(getDb().rooming['tour-2026-12-ny'] ?? {})).toHaveLength(1)
  })
})
