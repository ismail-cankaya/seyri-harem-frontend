import { Outlet, ScrollRestoration } from 'react-router'

/** Public site shell. Header, footer and floating actions are added in the layout step. */
export function SiteLayout() {
  return (
    <>
      <main id="content">
        <Outlet />
      </main>
      <ScrollRestoration />
    </>
  )
}
