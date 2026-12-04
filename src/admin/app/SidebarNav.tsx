import { useTranslation } from 'react-i18next'
import { useSessionQuery } from '@/entities/api'
import { can } from '@/entities/user'
import { cn } from '@/shared/lib/cn'
import { AdminNavLink } from '@/admin/shared/routing'
import { NAVIGATION } from './navigation'

/** Grouped panel navigation; items the role may not use are not rendered at all. */
export function SidebarNav({
  collapsed = false,
  onNavigate,
}: {
  collapsed?: boolean
  onNavigate?: () => void
}) {
  const { t } = useTranslation('admin')
  const { data: user } = useSessionQuery()
  const groups = NAVIGATION.map((group) => ({
    ...group,
    items: group.items.filter((item) => can(user?.role, item.permission)),
  })).filter((group) => group.items.length > 0)

  return (
    <nav aria-label={t('nav.label')} className="flex flex-col gap-5">
      {groups.map((group) => (
        <div key={group.key}>
          <p
            className={cn(
              'mb-1.5 px-3 text-[0.6875rem] font-semibold tracking-wider text-ink-muted uppercase',
              collapsed && 'sr-only',
            )}
          >
            {t(`nav.groups.${group.key}`)}
          </p>
          <ul className="flex flex-col gap-0.5">
            {group.items.map((item) => {
              const Icon = item.icon
              const label = t(`nav.${item.key}`)
              return (
                <li key={item.key}>
                  <AdminNavLink
                    to={item.to}
                    onClick={onNavigate}
                    title={collapsed ? label : undefined}
                    className={({ isActive }) =>
                      cn(
                        'flex h-10 items-center gap-3 rounded-sm px-3 text-sm transition-colors',
                        collapsed && 'justify-center px-0',
                        isActive ? 'bg-primary text-on-primary' : 'text-ink hover:bg-ink/5',
                      )
                    }
                  >
                    <Icon aria-hidden className="size-[1.125rem] shrink-0" strokeWidth={1.75} />
                    <span className={cn(collapsed && 'sr-only')}>{label}</span>
                  </AdminNavLink>
                </li>
              )
            })}
          </ul>
        </div>
      ))}
    </nav>
  )
}
