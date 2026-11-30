import { createBrowserRouter, RouterProvider } from 'react-router'
import { ThemeSwitcher } from '@/app/dev/ThemeSwitcher'
import { routes } from '@/app/routes'

const router = createBrowserRouter(routes)

export default function App() {
  return (
    <>
      <RouterProvider router={router} />
      <ThemeSwitcher />
    </>
  )
}
