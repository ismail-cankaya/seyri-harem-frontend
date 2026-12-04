import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { signInAs, ta } from '@/test/admin'
import { renderRoute } from '@/test/renderRoute'

describe('occupancy calendar', () => {
  it('lists the month’s tours with links to their manifest and rooming list', async () => {
    await signInAs('staff')
    renderRoute('/admin/calendar?month=2027-02')
    expect(
      await screen.findByRole('heading', { level: 1, name: ta('adminCalendar:title') }),
    ).toBeInTheDocument()
    const list = await screen.findByRole('region', { name: /tur$/ })
    const manifests = within(list).getAllByRole('link', { name: ta('adminCalendar:manifest') })
    expect(manifests.length).toBeGreaterThan(0)
    expect(manifests[0].getAttribute('href')).toMatch(/^\/admin\/tours\/[^/]+\/manifest$/)
    expect(
      within(list).getAllByRole('link', { name: ta('adminCalendar:rooming') })[0],
    ).toHaveAttribute('href', expect.stringMatching(/\/rooming$/))
  })

  it('moves between months through the URL', async () => {
    await signInAs('staff')
    const { router } = renderRoute('/admin/calendar?month=2027-01')
    await userEvent.click(await screen.findByRole('link', { name: ta('adminCalendar:next') }))
    expect(new URLSearchParams(router.state.location.search).get('month')).toBe('2027-02')
    expect(await screen.findByRole('heading', { level: 2, name: 'Şubat 2027' })).toBeInTheDocument()
  })
})
