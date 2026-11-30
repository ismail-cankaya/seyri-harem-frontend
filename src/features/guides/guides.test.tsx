import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { guides } from '@/mocks/content'
import { i18n } from '@/shared/i18n'
import { renderRoute } from '@/test/renderRoute'

const t = i18n.t as unknown as (key: string, options?: Record<string, unknown>) => string

describe('knowledge center', () => {
  it('lists all twelve guides and filters by topic', async () => {
    renderRoute('/bilgi-merkezi')
    await screen.findByRole('heading', { name: 'Umre nedir?' })
    const guideLinks = () =>
      within(screen.getByRole('main'))
        .getAllByRole('link')
        .filter((link) => link.getAttribute('href')?.startsWith('/bilgi-merkezi/'))
    expect(guideLinks()).toHaveLength(12)
    await userEvent.click(screen.getByRole('button', { name: t('guides:categories.ihram') }))
    expect(guideLinks()).toHaveLength(guides.filter((guide) => guide.category === 'ihram').length)
  })

  it.each(guides.map((guide) => [guide.slug, guide.title]))('opens %s', async (slug, title) => {
    renderRoute(`/bilgi-merkezi/${slug}`)
    expect(await screen.findByRole('heading', { level: 1, name: title })).toBeInTheDocument()
  })

  it('links related guides and the tour calendar', async () => {
    renderRoute('/bilgi-merkezi/umre-nedir')
    expect(await screen.findByRole('heading', { name: t('guides:related') })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: t('guides:cta.button') })).toHaveAttribute(
      'href',
      '/umre-turlari',
    )
  })
})
