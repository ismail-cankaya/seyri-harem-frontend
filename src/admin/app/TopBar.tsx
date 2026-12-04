import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router'
import { Menu, Search } from 'lucide-react'
import { adminHref } from '@/admin/shared/routing'
import { UserMenu } from './UserMenu'

/** Booking search (reference, name or phone) and the account menu. */
export function TopBar({ onOpenNav }: { onOpenNav: () => void }) {
  const { t } = useTranslation('admin')
  const navigate = useNavigate()
  const [query, setQuery] = useState('')

  const onSubmit = (event: FormEvent) => {
    event.preventDefault()
    const q = query.trim()
    void navigate(adminHref('bookings', {}, { q }))
  }

  return (
    <div className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-border bg-surface-raised px-4 md:px-6">
      <button
        type="button"
        onClick={onOpenNav}
        aria-label={t('nav.open')}
        className="grid size-10 place-items-center rounded-full hover:bg-ink/5 lg:hidden"
      >
        <Menu aria-hidden className="size-5" />
      </button>
      <search className="max-w-md flex-1">
        <form onSubmit={onSubmit} className="relative">
          <label htmlFor="admin-search" className="sr-only">
            {t('topbar.searchLabel')}
          </label>
          <Search
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-muted"
          />
          <input
            id="admin-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t('topbar.searchPlaceholder')}
            className="h-10 w-full rounded-full border border-border bg-bg pr-4 pl-9 text-sm text-ink placeholder:text-ink-muted/80 focus:border-ink focus:outline-none"
          />
        </form>
      </search>
      <div className="ml-auto">
        <UserMenu />
      </div>
    </div>
  )
}
