import { screen } from '@testing-library/react'
import { i18n } from '@/shared/i18n'
import { renderRoute } from '@/test/renderRoute'

const t = i18n.t as unknown as (key: string, options?: Record<string, unknown>) => string

describe('travel assurance page', () => {
  it('covers licence, insurance, payments and a marked cancellation draft', async () => {
    renderRoute('/seyahat-guvencesi')
    expect(
      await screen.findByRole('heading', { level: 1, name: t('pages.assurance') }),
    ).toBeInTheDocument()
    expect(screen.getByText(t('pages:assurance.tursab.pending'))).toBeInTheDocument()
    expect(
      await screen.findByText(t('pages:assurance.payment.body', { hours: 48 })),
    ).toBeInTheDocument()
    const cancellation = screen.getByRole('region', {
      name: t('pages:assurance.cancellation.title'),
    })
    expect(cancellation).toHaveAttribute('id', 'iptal-iade')
    expect(screen.getByText(t('pages:assurance.cancellation.pending'))).toBeInTheDocument()
  })

  it('is linked from the payment questions', async () => {
    renderRoute('/sss')
    expect(
      await screen.findByRole('link', { name: t('pages:faq.cancellationLink') }),
    ).toHaveAttribute('href', '/seyahat-guvencesi#iptal-iade')
  })
})
