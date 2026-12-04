import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MOCK_DB_STORAGE_KEY } from '@/entities/api/mock/db'
import { i18n } from '@/shared/i18n'
import { renderRoute } from '@/test/renderRoute'

const t = i18n.t as unknown as (key: string, options?: Record<string, unknown>) => string

function storedLeads(): Array<Record<string, unknown>> {
  const raw = window.localStorage.getItem(MOCK_DB_STORAGE_KEY)
  return raw ? (JSON.parse(raw) as { leads: Array<Record<string, unknown>> }).leads : []
}

describe('lead forms', () => {
  it('contact form: explains what is missing, then confirms with a number', async () => {
    renderRoute('/iletisim')
    const form = await screen.findByRole('region', { name: t('pages:contact.formTitle') })
    await userEvent.click(within(form).getByRole('button', { name: t('leads:submit') }))
    expect(await within(form).findByText(t('leads:errors.phone'))).toBeInTheDocument()
    expect(within(form).getByText(t('leads:errors.consent'))).toBeInTheDocument()

    await userEvent.type(within(form).getByLabelText(t('leads:fields.fullName')), 'Ayşe Yılmaz')
    await userEvent.type(within(form).getByLabelText(t('leads:fields.phone')), '0532 111 22 33')
    await userEvent.type(
      within(form).getByLabelText(t('leads:fields.message')),
      'Annemle şubatta gitmek istiyoruz.',
    )
    await userEvent.click(within(form).getByRole('checkbox'))
    await userEvent.click(within(form).getByRole('button', { name: t('leads:submit') }))

    expect(await within(form).findByText(t('leads:success.title'))).toBeInTheDocument()
    expect(storedLeads()).toEqual([
      expect.objectContaining({ kind: 'contact', phone: '+905321112233', subject: 'tours' }),
    ])
  })

  it('home: leaves a number to be called back', async () => {
    renderRoute('/')
    const box = await screen.findByRole('region', { name: t('home:callback.title') })
    await userEvent.type(within(box).getByLabelText(t('leads:fields.fullName')), 'Mehmet Kaya')
    await userEvent.type(
      within(box).getByLabelText(t('leads:fields.phone'), { exact: false }),
      '05051234567',
    )
    await userEvent.selectOptions(
      within(box).getByLabelText(t('leads:fields.preferredTime')),
      'evening',
    )
    await userEvent.click(within(box).getByRole('checkbox'))
    await userEvent.click(within(box).getByRole('button', { name: t('leads:submit') }))
    expect(await within(box).findByText(t('leads:success.title'))).toBeInTheDocument()
    expect(storedLeads()[0]).toMatchObject({ kind: 'callback', preferredTime: 'evening' })
  })

  it('tour detail: asks for a quote on that tour', async () => {
    renderRoute('/umre-turlari/ocak-umresi-2027')
    const toggle = await screen.findByRole('button', { name: t('tourDetail:quote.title') })
    await userEvent.click(toggle)
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    await userEvent.type(screen.getByLabelText(t('leads:fields.fullName')), 'Zeynep Ak')
    await userEvent.type(
      screen.getByLabelText(t('leads:fields.phone'), { exact: false }),
      '05051234567',
    )
    await userEvent.selectOptions(screen.getByLabelText(t('leads:fields.guests')), '4')
    await userEvent.click(screen.getByRole('checkbox', { name: /KVKK/ }))
    await userEvent.click(screen.getByRole('button', { name: t('leads:submit') }))
    expect(await screen.findByText(t('leads:success.title'))).toBeInTheDocument()
    expect(storedLeads()[0]).toMatchObject({
      kind: 'quote',
      tourSlug: 'ocak-umresi-2027',
      guests: 4,
    })
  })
})

describe('notify-me and group requests', () => {
  it('a past tour offers to call when new dates open', async () => {
    renderRoute('/umre-turlari/kasim-umresi-2026')
    const box = await screen.findByRole('region', { name: t('tourDetail:notify.title') })
    expect(
      screen.queryByRole('button', { name: t('tourDetail:quote.title') }),
    ).not.toBeInTheDocument()
    await userEvent.type(within(box).getByLabelText(t('leads:fields.fullName')), 'Ali Veli')
    await userEvent.type(within(box).getByLabelText(t('leads:fields.phone')), '0505 123 45 67')
    await userEvent.selectOptions(within(box).getByLabelText(t('leads:fields.month')), '2027-02')
    await userEvent.click(within(box).getByRole('checkbox'))
    await userEvent.click(within(box).getByRole('button', { name: t('leads:notify.submit') }))
    expect(await within(box).findByText(t('leads:success.title'))).toBeInTheDocument()
    expect(storedLeads()[0]).toMatchObject({
      kind: 'notifyDates',
      tourSlug: 'kasim-umresi-2026',
      month: '2027-02',
      packageTier: 'economy',
    })
  })

  it('group page sends size, month and organisation', async () => {
    renderRoute('/grup-umre-talebi')
    expect(
      await screen.findByRole('heading', { level: 1, name: t('pages.groupRequest') }),
    ).toBeInTheDocument()
    await userEvent.type(
      screen.getByLabelText(t('leads:fields.organization'), { exact: false }),
      'Pendik Gençlik Derneği',
    )
    await userEvent.type(screen.getByLabelText(t('leads:fields.contactPerson')), 'Hasan Demir')
    await userEvent.type(screen.getByLabelText(t('leads:fields.phone')), '0505 123 45 67')
    await userEvent.type(screen.getByLabelText(t('leads:fields.groupSize')), '35')
    await userEvent.click(screen.getByRole('checkbox', { name: /KVKK/ }))
    await userEvent.click(screen.getByRole('button', { name: t('leads:group.submit') }))
    expect(await screen.findByText(t('leads:success.title'))).toBeInTheDocument()
    expect(storedLeads()[0]).toMatchObject({
      kind: 'group',
      organization: 'Pendik Gençlik Derneği',
      guests: 35,
    })
    expect(storedLeads()[0]).not.toHaveProperty('month')
  })
})
