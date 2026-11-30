import { createBrowserRouter, RouterProvider } from 'react-router'
import { ThemeSwitcher } from '@/app/dev/ThemeSwitcher'
import { AppProviders } from '@/app/providers'
import { routes } from '@/app/routes'

const router = createBrowserRouter(routes)

export default function App() {
  return (
    <AppProviders>
      <RouterProvider router={router} />
      <ThemeSwitcher />
    </AppProviders>
  )
}
