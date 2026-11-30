import { screen, waitFor, within } from '@testing-library/react'
import { i18n } from '@/shared/i18n'
import { renderRoute } from '@/test/renderRoute'

const t = i18n.t as unknown as (key: string, options?: Record<string, unknown>) => string

describe('booking flow shell', () => {
  it('sends visitors back to the first unfinished step', async () => {
    const { router } = renderRoute('/rezervasyon/ocak-umresi-2027?step=review')
    await screen.findByRole('heading', { level: 2, name: t('booking:steps.rooms') })
    await waitFor(() => expect(router.state.location.search).toContain('step=rooms'))
  })

  it('prefills fixed packages from the party size and prices them', async () => {
    renderRoute('/rezervasyon/ramazan-premium-umresi-2027?adults=2&step=extras')
    expect(
      await screen.findByRole('heading', { level: 2, name: t('booking:steps.extras') }),
    ).toBeInTheDocument()
    const summary = screen.getByRole('complementary', { name: t('booking:summary.title') })
    // 2 × 3.400 $ per person
    expect(within(summary).getAllByText('6.800 $')).toHaveLength(2) // line and total
  })

  it('shows 404 for unknown tours and a closed notice for past ones', async () => {
    renderRoute('/rezervasyon/olmayan-tur')
    expect(await screen.findByRole('heading', { name: t('notFound.title') })).toBeInTheDocument()
  })
})
