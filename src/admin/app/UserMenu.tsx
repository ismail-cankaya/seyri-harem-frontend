import { useEffect, useId, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router'
import { ChevronDown, ExternalLink, LogOut } from 'lucide-react'
import { useLogoutMutation, useSessionQuery } from '@/entities/api'
import { href } from '@/shared/routing'
import { adminHref } from '@/admin/shared/routing'

/** Signed-in user, role, a link to the public site and sign-out. */
export function UserMenu() {
  const { t } = useTranslation('admin')
  const { data: user } = useSessionQuery()
  const logout = useLogoutMutation()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const menuId = useId()
  const rootRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    const onPointer = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false)
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false)
        buttonRef.current?.focus()
      }
    }
    document.addEventListener('pointerdown', onPointer)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onPointer)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  if (!user) return null
  const initials = user.fullName
    .split(/\s+/)
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toLocaleUpperCase('tr-TR')

  const signOut = () =>
    logout.mutate(undefined, { onSuccess: () => void navigate(adminHref('login')) })

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        aria-label={t('topbar.userMenu')}
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((value) => !value)}
        className="flex h-10 items-center gap-2 rounded-full pr-2 pl-1 hover:bg-ink/5"
      >
        <span
          aria-hidden
          className="grid size-8 place-items-center rounded-full bg-primary text-xs font-semibold text-on-primary"
        >
          {initials}
        </span>
        <span className="hidden text-left leading-tight md:block">
          <span className="block text-sm font-medium">{user.fullName}</span>
          <span className="block text-xs text-ink-muted">{t(`roles.${user.role}`)}</span>
        </span>
        <ChevronDown aria-hidden className="size-4 text-ink-muted" />
      </button>
      {open && (
        <div
          id={menuId}
          className="absolute top-full right-0 z-30 mt-2 w-64 animate-fade-in rounded-card border border-border bg-surface-raised p-2 shadow-card"
        >
          <div className="border-b border-border px-3 pt-1 pb-3">
            <p className="text-sm font-medium">{user.fullName}</p>
            <p className="truncate text-xs text-ink-muted">{user.email}</p>
          </div>
          <a
            href={href('home')}
            target="_blank"
            rel="noreferrer"
            className="mt-1 flex h-10 items-center gap-2.5 rounded-sm px-3 text-sm hover:bg-ink/5"
          >
            <ExternalLink aria-hidden className="size-4" />
            {t('topbar.viewSite')}
          </a>
          <button
            type="button"
            onClick={signOut}
            disabled={logout.isPending}
            className="flex h-10 w-full items-center gap-2.5 rounded-sm px-3 text-sm text-danger hover:bg-danger/5"
          >
            <LogOut aria-hidden className="size-4" />
            {t('topbar.logout')}
          </button>
        </div>
      )}
    </div>
  )
}
