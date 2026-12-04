import { can } from './permissions'

describe('can', () => {
  it('keeps customers out of the panel', () => {
    expect(can('customer', 'panel.access')).toBe(false)
    expect(can(null, 'panel.access')).toBe(false)
  })

  it('lets staff work bookings but not manage tours, settings or exports', () => {
    expect(can('staff', 'payments.record')).toBe(true)
    expect(can('staff', 'tours.manage')).toBe(false)
    expect(can('staff', 'settings.manage')).toBe(false)
    expect(can('staff', 'data.export')).toBe(false)
  })

  it('gives admins everything', () => {
    expect(can('admin', 'tours.manage')).toBe(true)
    expect(can('admin', 'data.export')).toBe(true)
  })
})
