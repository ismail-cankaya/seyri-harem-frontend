import { screen } from '@testing-library/react'
import { api } from '@/entities/api'
import { i18n } from '@/shared/i18n'
import { renderRoute } from './renderRoute'

const t = i18n.t as unknown as (key: string, options?: Record<string, unknown>) => string

describe('critical flows', () => {
  it('shows the places a new booking took on the tour calendar', async () => {
    const before = (await api.getTour('aralik-umresi-2026')).availability.remaining
    await api.createBooking({
      tourId: 'tour-2026-12',
      rooms: [{ kind: 'shared', roomId: 'quad', gender: 'male', adults: 2 }],
      extras: [],
      passengers: [],
      contact: { fullName: 'Test Misafir', phone: '+905321112233' },
    })
    renderRoute('/umre-turlari?month=2026-12')
    const day = await screen.findByRole('button', { name: /14 Aralık 2026: Aralık Umresi/ })
    expect(day).toHaveAccessibleName(
      expect.stringContaining(t('domain:availability.limited', { count: before - 2 })),
    )
  })
})
