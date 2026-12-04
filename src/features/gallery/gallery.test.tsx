import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { i18n } from '@/shared/i18n'
import { renderRoute } from '@/test/renderRoute'

const t = i18n.t as unknown as (key: string, options?: Record<string, unknown>) => string

describe('gallery', () => {
  it('opens a photo in the lightbox and moves with the keyboard', async () => {
    renderRoute('/galeri')
    const medine = await screen.findByRole('region', { name: 'Medine' })
    const thumbnail = within(medine).getAllByRole('button')[0]
    await userEvent.click(thumbnail)

    const viewer = screen.getByRole('dialog', { name: t('lightbox.label') })
    expect(within(viewer).getByText(t('lightbox.position', { current: 1, total: 6 })))
    expect(within(viewer).getByText(t('pages:gallery.representative'))).toBeInTheDocument()
    expect(within(viewer).getByRole('button', { name: t('actions.close') })).toHaveFocus()

    await userEvent.keyboard('{ArrowRight}')
    expect(within(viewer).getByText(t('lightbox.position', { current: 2, total: 6 })))
    await userEvent.keyboard('{ArrowLeft}{ArrowLeft}')
    expect(within(viewer).getByText(t('lightbox.position', { current: 6, total: 6 })))

    await userEvent.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(thumbnail).toHaveFocus()
  })

  it('home shows six photos that lead to the gallery', async () => {
    renderRoute('/')
    const strip = await screen.findByRole('region', { name: t('home:gallery.title') })
    const links = await within(strip).findAllByRole('link', { name: /.+/ })
    const toGallery = links.filter((link) => link.getAttribute('href') === '/galeri')
    expect(toGallery.length).toBe(7)
  })
})
