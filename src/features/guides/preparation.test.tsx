import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { i18n } from '@/shared/i18n'
import { renderRoute } from '@/test/renderRoute'

const t = i18n.t as unknown as (key: string, options?: Record<string, unknown>) => string

describe('preparation checklist', () => {
  it('keeps ticks after the page is opened again', async () => {
    const first = renderRoute('/umre-hazirlik-listesi')
    const documents = await screen.findByRole('region', {
      name: t('guides:preparation.groups.documents.title'),
    })
    expect(within(documents).getByText(t('guides:preparation.progress', { done: 0, total: 6 })))
    await userEvent.click(within(documents).getByRole('checkbox', { name: /^Pasaport/ }))
    expect(within(documents).getByText(t('guides:preparation.progress', { done: 1, total: 6 })))
    first.unmount()

    renderRoute('/umre-hazirlik-listesi')
    const again = await screen.findByRole('region', {
      name: t('guides:preparation.groups.documents.title'),
    })
    expect(within(again).getByRole('checkbox', { name: /^Pasaport/ })).toBeChecked()
    expect(screen.getByRole('button', { name: t('guides:preparation.print') })).toBeInTheDocument()
  })
})
