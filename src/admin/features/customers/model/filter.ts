import type { AdminCustomer } from '@/entities/api'

export type CustomerView = 'all' | AdminCustomer['kind']

export function parseCustomerView(value: string | null): CustomerView {
  return value === 'member' || value === 'guest' ? value : 'all'
}

const fold = (text: string) => text.toLocaleLowerCase('tr').trim()

/** Name, e-mail or phone (any spacing: "0532 111" finds "+90532111…"). */
export function filterCustomers(customers: AdminCustomer[], view: CustomerView, query: string) {
  const q = fold(query)
  const digits = query.replace(/\D/g, '').replace(/^0/, '')
  return customers.filter(
    (customer) =>
      (view === 'all' || customer.kind === view) &&
      (!q ||
        fold(customer.fullName).includes(q) ||
        fold(customer.email ?? '').includes(q) ||
        (digits.length >= 3 && customer.phone.replace(/\D/g, '').includes(digits))),
  )
}
