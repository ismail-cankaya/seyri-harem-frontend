import { adminHref, adminRoutePattern } from './paths'

describe('admin routes', () => {
  it('builds english, unprefixed admin urls with params and query', () => {
    expect(adminHref('dashboard')).toBe('/admin')
    expect(adminHref('bookingDetail', { reference: 'SH-7K4M2Q' })).toBe('/admin/bookings/SH-7K4M2Q')
    expect(adminHref('bookings', {}, { status: 'paid', q: '', page: 2 })).toBe(
      '/admin/bookings?status=paid&page=2',
    )
  })

  it('fails loudly when a param is missing', () => {
    expect(() => adminHref('manifest')).toThrow(/missing route param "id"/)
  })

  it('exposes patterns relative to the admin root', () => {
    expect(adminRoutePattern('dashboard')).toBe('/')
    expect(adminRoutePattern('rooming')).toBe('tours/:id/rooming')
  })
})
