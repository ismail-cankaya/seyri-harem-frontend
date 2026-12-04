import type { Tour } from '@/entities/tour'
import { tours } from './tours'

function from(templateId: string, overrides: Partial<Tour> & Pick<Tour, 'id' | 'slug'>): Tour {
  const template = tours.find((tour) => tour.id === templateId)
  if (!template) throw new Error(`unknown template tour ${templateId}`)
  return { ...template, status: 'completed', highlights: [], ...overrides }
}

/**
 * Departed programmes of 2026 for the admin panel's history (payments, customers, completed
 * bookings). The site never lists past tours.
 */
export const pastTours: Tour[] = [
  from('tour-2026-11', {
    id: 'tour-2026-07',
    slug: 'temmuz-umresi-2026',
    title: 'Temmuz Umresi',
    summary: 'Yaz tatilinin başında 13 gecelik umre.',
    startDate: '2026-07-13',
    endDate: '2026-07-26',
    photoCaption: 'Kabe, öğle vakti',
  }),
  from('tour-2026-11', {
    id: 'tour-2026-08',
    slug: 'agustos-umresi-2026',
    title: 'Ağustos Umresi',
    summary: 'Yaz tatilinde 13 gecelik umre.',
    startDate: '2026-08-10',
    endDate: '2026-08-23',
    photoCaption: 'Mescid-i Haram, akşam ezanı',
  }),
  from('tour-2027-01', {
    id: 'tour-2026-09',
    slug: 'eylul-umresi-2026',
    title: 'Eylül Umresi',
    summary: 'Okullar açılmadan 14 gecelik umre.',
    startDate: '2026-09-07',
    endDate: '2026-09-21',
    madinahNights: 5,
    makkahNights: 9,
    photoCaption: 'Grup fotoğrafı, Kuba Mescidi önünde',
  }),
  from('tour-2027-02', {
    id: 'tour-2026-10',
    slug: 'ekim-umresi-2026',
    title: 'Ekim Umresi',
    summary: 'Sonbaharda 13 gecelik umre.',
    startDate: '2026-10-05',
    endDate: '2026-10-18',
    madinahNights: 4,
    makkahNights: 9,
    photoCaption: 'Mescid-i Nebevi şemsiyeleri, sabah',
  }),
  from('tour-2027-03-premium', {
    id: 'tour-2026-10-premium',
    slug: 'ekim-premium-umresi-2026',
    title: 'Ekim Premium Umresi',
    summary: 'Harem cepheli otellerde, iki kişilik odalarda sonbahar umresi.',
    startDate: '2026-10-05',
    endDate: '2026-10-18',
    madinahNights: 4,
    makkahNights: 9,
    photoCaption: 'Otel odasından Kabe manzarası',
  }),
]
