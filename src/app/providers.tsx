import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useState, type ReactNode } from 'react'
import { useSettingsQuery } from '@/entities/api'
import { defaultContact } from '@/shared/config/site'
import { SiteContactContext } from '@/shared/config/siteContact'

function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: { staleTime: 60_000, refetchOnWindowFocus: false },
    },
  })
}

/** Contact details from the panel's settings; the defaults in `site.ts` until they load. */
function SiteContactProvider({ children }: { children: ReactNode }) {
  const { data: settings } = useSettingsQuery()
  return (
    <SiteContactContext value={settings?.contact ?? defaultContact}>{children}</SiteContactContext>
  )
}

export function AppProviders({ children, client }: { children: ReactNode; client?: QueryClient }) {
  const [queryClient] = useState(() => client ?? createQueryClient())
  return (
    <QueryClientProvider client={queryClient}>
      <SiteContactProvider>{children}</SiteContactProvider>
    </QueryClientProvider>
  )
}
