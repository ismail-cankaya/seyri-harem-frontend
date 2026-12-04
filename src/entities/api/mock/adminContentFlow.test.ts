import { ApiError } from '../client'
import { mockApi } from './adapter'
import { mockAdminApi } from './adminAdapter'
import { getDb, resetMockDb } from './db'

const signIn = (role: 'admin' | 'staff') =>
  role === 'admin'
    ? mockApi.login('admin@seyriharem.test', 'Yonetici2027!')
    : mockApi.login('personel@seyriharem.test', 'Personel2027!')

describe('content management (mock API)', () => {
  beforeEach(() => resetMockDb())

  it('is for admins only', async () => {
    await signIn('staff')
    await expect(mockAdminApi.updateAnnouncement({ text: 'X' })).rejects.toMatchObject({
      code: 'unauthorized',
    })
    await expect(mockAdminApi.deleteFaq(getDb().faqs[0]!.id)).rejects.toBeInstanceOf(ApiError)
  })

  it('adds, edits, moves and deletes questions; the site reads the result', async () => {
    await signIn('admin')
    const faqs = await mockAdminApi.saveFaq({
      category: 'payment',
      question: '  Taksit var mı? ',
      answer: 'Kalan tutar gidişten önce parça parça ödenebilir.',
      onTours: true,
    })
    const added = faqs.at(-1)!
    expect(added).toMatchObject({ question: 'Taksit var mı?', onTours: true })
    expect(await mockApi.listFaqs()).toContainEqual(added)
    expect(getDb().activity[0]).toMatchObject({
      type: 'content_updated',
      data: { section: 'faq', action: 'created', detail: 'Taksit var mı?' },
    })

    const payment = faqs.filter((faq) => faq.category === 'payment')
    const moved = await mockAdminApi.moveFaq(added.id, 'up')
    const after = moved.filter((faq) => faq.category === 'payment').map((faq) => faq.id)
    expect(after.at(-2)).toBe(added.id)
    expect(after.at(-1)).toBe(payment.at(-2)!.id)

    await mockAdminApi.saveFaq({ ...added, answer: 'Evet.', onTours: false }, added.id)
    const edited = (await mockApi.listFaqs()).find((faq) => faq.id === added.id)!
    expect(edited.answer).toBe('Evet.')
    expect(edited).not.toHaveProperty('onTours')

    await mockAdminApi.deleteFaq(added.id)
    expect((await mockApi.listFaqs()).some((faq) => faq.id === added.id)).toBe(false)
    await expect(
      mockAdminApi.saveFaq({ category: 'general', question: ' ', answer: 'x' }),
    ).rejects.toMatchObject({ code: 'validation' })
  })

  it('keeps guide addresses unique and fixed, and times the reading', async () => {
    await signIn('admin')
    const taken = getDb().guides[0]!
    await expect(
      mockAdminApi.saveGuide({
        title: 'Yeni',
        category: 'umre',
        slug: taken.slug,
        summary: 'Özet',
        body: ['Metin'],
      }),
    ).rejects.toMatchObject({ code: 'slug_taken' })

    const guides = await mockAdminApi.saveGuide({
      title: 'Çocuklarla Umre',
      category: 'umre',
      summary: 'Küçüklerle yolculuk için öneriler.',
      body: ['kelime '.repeat(400), 'Son paragraf.'],
    })
    expect(guides[0]).toMatchObject({ slug: 'cocuklarla-umre', readingMinutes: 2 })
    expect(await mockApi.getGuide('cocuklarla-umre')).toMatchObject({ title: 'Çocuklarla Umre' })

    await mockAdminApi.saveGuide(
      { ...guides[0]!, slug: 'baska-adres', title: 'Çocuklarla Umre Rehberi' },
      'cocuklarla-umre',
    )
    expect(await mockApi.getGuide('cocuklarla-umre')).toMatchObject({
      title: 'Çocuklarla Umre Rehberi',
    })
    await expect(mockApi.getGuide('baska-adres')).rejects.toMatchObject({ code: 'not_found' })

    await mockAdminApi.deleteGuide('cocuklarla-umre')
    await expect(mockApi.getGuide('cocuklarla-umre')).rejects.toMatchObject({ code: 'not_found' })
  })

  it('saves guest stories with a known photo', async () => {
    await signIn('admin')
    const story = {
      name: 'Ayşe K.',
      city: 'Bursa',
      tourTitle: 'Ocak Umresi',
      packageTier: 'comfort' as const,
      quote: 'Her şey düşünülmüştü.',
      photo: 'guestQuba' as const,
      placeholder: false,
    }
    const [first] = await mockAdminApi.saveTestimonial(story)
    expect(first).toMatchObject(story)
    expect((await mockApi.listTestimonials())[0]).toEqual(first)
    await expect(
      mockAdminApi.saveTestimonial({ ...story, photo: 'nope' as typeof story.photo }),
    ).rejects.toMatchObject({ code: 'validation' })
    await mockAdminApi.deleteTestimonial(first!.id)
    expect((await mockApi.listTestimonials()).some((entry) => entry.id === first!.id)).toBe(false)
  })

  it('gives a changed campaign strip a new id and takes it down', async () => {
    await signIn('admin')
    const before = getDb().settings.announcement!
    const same = await mockAdminApi.updateAnnouncement({ text: before.text, link: before.link })
    expect(same.announcement!.id).toBe(before.id)

    const changed = await mockAdminApi.updateAnnouncement({ text: 'Şubat turlarında erken kayıt.' })
    expect(changed.announcement).toMatchObject({ text: 'Şubat turlarında erken kayıt.' })
    expect(changed.announcement!.id).not.toBe(before.id)
    expect(changed.announcement).not.toHaveProperty('link')
    expect((await mockApi.getSettings()).announcement).toEqual(changed.announcement)

    await expect(mockAdminApi.updateAnnouncement({ text: 'x'.repeat(141) })).rejects.toMatchObject({
      code: 'validation',
    })
    expect((await mockAdminApi.updateAnnouncement(null)).announcement).toBeNull()
    expect(getDb().activity[0]).toMatchObject({
      data: { section: 'announcement', action: 'deleted' },
    })
  })
})
