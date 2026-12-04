import { Suspense, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Outlet, ScrollRestoration } from 'react-router'
import { PanelLeftClose, PanelLeftOpen } from 'lucide-react'
import { cn } from '@/shared/lib/cn'
import { Sheet } from '@/shared/ui'
import { AdminLink } from '@/admin/shared/routing'
import { PageLoading } from '@/admin/shared/ui'
import { SidebarNav } from './SidebarNav'
import { TopBar } from './TopBar'

const COLLAPSE_KEY = 'sh-admin-sidebar'

function readCollapsed(): boolean {
  try {
    return window.localStorage.getItem(COLLAPSE_KEY) === 'collapsed'
  } catch {
    return false
  }
}

function BrandMark({ collapsed }: { collapsed: boolean }) {
  const { t } = useTranslation(['admin', 'common'])
  return (
    <AdminLink to="dashboard" className="flex h-16 items-center gap-3 px-4">
      <img
        src="/brand/logo.webp"
        width={354}
        height={144}
        alt={t('common:brand.name')}
        className={cn('h-9 w-auto', collapsed && 'h-7')}
      />
      <span className={cn('text-xs font-medium text-ink-muted', collapsed && 'sr-only')}>
        {t('brand')}
      </span>
    </AdminLink>
  )
}

/**
 * Panel frame: collapsible sidebar (a drawer under 1024 px), top bar and the screen. Quiet and
 * dense by design (docs/design/principles.md, panel section).
 */
export function AdminLayout() {
  const { t } = useTranslation('admin')
  const [collapsed, setCollapsed] = useState(readCollapsed)
  const [navOpen, setNavOpen] = useState(false)

  const toggle = () => {
    setCollapsed((value) => {
      try {
        window.localStorage.setItem(COLLAPSE_KEY, value ? 'expanded' : 'collapsed')
      } catch {
        // preference only lasts for this page
      }
      return !value
    })
  }

  return (
    <div className="flex min-h-dvh bg-bg text-ink">
      <meta name="robots" content="noindex, nofollow" />
      <a
        href="#admin-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-primary focus:px-4 focus:py-2 focus:text-on-primary"
      >
        {t('skipToContent')}
      </a>
      <aside
        className={cn(
          'sticky top-0 hidden h-dvh shrink-0 flex-col border-r border-border bg-surface-raised transition-[width] duration-200 lg:flex',
          collapsed ? 'w-16' : 'w-60',
        )}
      >
        <BrandMark collapsed={collapsed} />
        <div className="flex-1 overflow-y-auto px-2 py-4">
          <SidebarNav collapsed={collapsed} />
        </div>
        <button
          type="button"
          onClick={toggle}
          aria-label={collapsed ? t('nav.expand') : t('nav.collapse')}
          aria-pressed={collapsed}
          className="m-2 flex h-10 items-center justify-center gap-2 rounded-sm text-sm text-ink-muted hover:bg-ink/5 hover:text-ink"
        >
          {collapsed ? (
            <PanelLeftOpen aria-hidden className="size-[1.125rem]" />
          ) : (
            <PanelLeftClose aria-hidden className="size-[1.125rem]" />
          )}
        </button>
      </aside>

      <Sheet
        open={navOpen}
        onClose={() => setNavOpen(false)}
        title={t('brand')}
        closeLabel={t('nav.close')}
        side="right"
      >
        <SidebarNav onNavigate={() => setNavOpen(false)} />
      </Sheet>

      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar onOpenNav={() => setNavOpen(true)} />
        <main id="admin-content" className="mx-auto w-full max-w-[1600px] flex-1 px-4 py-6 md:px-8">
          <Suspense fallback={<PageLoading />}>
            <Outlet />
          </Suspense>
        </main>
      </div>
      <ScrollRestoration />
    </div>
  )
}
