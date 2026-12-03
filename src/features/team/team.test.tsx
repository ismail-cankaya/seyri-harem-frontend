import { screen, within } from '@testing-library/react'
import { i18n } from '@/shared/i18n'
import { renderRoute } from '@/test/renderRoute'

const t = i18n.t as unknown as (key: string) => string

describe('team page', () => {
  it('lists the team with roles and marks sample members', async () => {
    renderRoute('/ekibimiz')
    expect(
      await screen.findByRole('heading', { level: 1, name: t('pages.team') }),
    ).toBeInTheDocument()
    const cards = await screen.findAllByRole('article')
    expect(cards).toHaveLength(4)
    expect(within(cards[2]).getByText(t('domain:team.roles.groupLeader'))).toBeInTheDocument()
    expect(screen.getAllByText(t('domain:team.sample'))).toHaveLength(4)
    expect(screen.getByRole('heading', { name: t('pages:team.rolesTitle') })).toBeInTheDocument()
  })

  it('is reachable from the team section on the home page', async () => {
    renderRoute('/')
    const section = await screen.findByRole('region', { name: t('home:team.title') })
    expect(within(section).getByRole('link', { name: t('home:team.all') })).toHaveAttribute(
      'href',
      '/ekibimiz',
    )
  })
})
