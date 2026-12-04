import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { getDb } from '@/entities/api/mock/db'
import { signInAs, ta } from '@/test/admin'
import { renderRoute } from '@/test/renderRoute'

describe('content management', () => {
  it('changes the campaign strip on the site, even for visitors who closed the old one', async () => {
    await signInAs('admin')
    const old = getDb().settings.announcement!
    window.sessionStorage.setItem('sh-announcement-dismissed', old.id)
    const { router } = renderRoute('/admin/content')
    const user = userEvent.setup()

    const text = await screen.findByRole('textbox', {
      name: ta('adminContent:announcement.fields.text'),
    })
    expect(text).toHaveValue(old.text)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      ta('adminContent:announcement.title'),
    )
    await user.clear(text)
    await user.type(text, 'Ramazan umresinde erken kayıt indirimi.')
    await user.selectOptions(
      screen.getByRole('combobox', { name: ta('adminContent:announcement.fields.link') }),
      ta('adminContent:announcement.targets.tours'),
    )
    const label = screen.getByRole('textbox', {
      name: ta('adminContent:announcement.fields.linkLabel'),
    })
    await user.clear(label)
    await user.type(label, 'Turlara bak')
    await user.click(screen.getByRole('button', { name: ta('adminContent:announcement.update') }))
    expect(await screen.findByText(ta('adminContent:saved'))).toBeInTheDocument()

    await router.navigate('/')
    // The site's strip: the panel preview draws the link as plain text.
    const link = await screen.findByRole('link', { name: 'Turlara bak' })
    expect(link.closest('p')).toHaveTextContent('Ramazan umresinde erken kayıt indirimi.')
    expect(screen.queryByRole('navigation', { name: ta('adminContent:tabs.label') })).toBeNull()
  })

  it('takes the strip off the site', async () => {
    await signInAs('admin')
    const { router } = renderRoute('/admin/content/announcement')
    const user = userEvent.setup()

    await user.click(
      await screen.findByRole('button', { name: ta('adminContent:announcement.takeDown') }),
    )
    const dialog = await screen.findByRole('dialog', {
      name: ta('adminContent:announcement.takeDownTitle'),
    })
    await user.click(
      within(dialog).getByRole('button', { name: ta('adminContent:announcement.takeDown') }),
    )
    expect(await screen.findByText(ta('adminContent:announcement.status.off'))).toBeInTheDocument()

    await router.navigate('/')
    await waitFor(() =>
      expect(screen.queryByRole('navigation', { name: ta('adminContent:tabs.label') })).toBeNull(),
    )
    await screen.findByRole('heading', { level: 1 })
    expect(screen.queryByRole('button', { name: ta('common:announcement.dismiss') })).toBeNull()
  })

  it('adds a question that shows on the FAQ page', async () => {
    await signInAs('admin')
    const { router } = renderRoute('/admin/content/faq')
    const user = userEvent.setup()

    const documents = await screen.findByRole('heading', {
      name: ta('adminContent:faq.categories.documents'),
    })
    await user.click(
      within(documents.closest('section')!).getByRole('button', {
        name: new RegExp(ta('adminContent:faq.add')),
      }),
    )
    const drawer = await screen.findByRole('dialog', { name: ta('adminContent:faq.new') })
    expect(
      within(drawer).getByRole('combobox', { name: ta('adminContent:faq.fields.category') }),
    ).toHaveValue('documents')
    await user.click(within(drawer).getByRole('button', { name: ta('adminContent:save') }))
    expect(await within(drawer).findAllByText(ta('adminContent:required'))).toHaveLength(2)

    await user.type(
      within(drawer).getByRole('textbox', { name: ta('adminContent:faq.fields.question') }),
      'Vize için fotoğraf gerekir mi?',
    )
    await user.type(
      within(drawer).getByRole('textbox', { name: ta('adminContent:faq.fields.answer') }),
      'Hayır, vize başvurusunu pasaportunuzla biz yaparız.',
    )
    await user.click(within(drawer).getByRole('button', { name: ta('adminContent:save') }))
    expect(
      await within(documents.closest('section')!).findByText('Vize için fotoğraf gerekir mi?'),
    ).toBeInTheDocument()

    await router.navigate('/sss')
    expect(await screen.findByText('Vize için fotoğraf gerekir mi?')).toBeInTheDocument()
  })

  it('keeps staff out of content', async () => {
    await signInAs('staff')
    renderRoute('/admin/content/faq')
    expect(await screen.findByRole('heading', { level: 1 })).not.toHaveTextContent(
      ta('adminContent:faq.title'),
    )
  })
})
