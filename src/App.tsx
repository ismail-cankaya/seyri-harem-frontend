import { ThemeSwitcher } from '@/app/dev/ThemeSwitcher'

export default function App() {
  return (
    <main className="mx-auto grid min-h-dvh max-w-3xl content-center gap-6 px-4">
      <h1 className="text-display-md text-ink">Seyr-i Harem Turizm</h1>
      <p className="max-w-prose text-lg text-ink-muted">Birlikte Vuslata Yolculuk</p>
      <div className="flex flex-wrap gap-3">
        <span className="rounded-card bg-primary px-4 py-3 text-on-primary">primary</span>
        <span className="rounded-card bg-accent px-4 py-3 text-on-accent">accent</span>
        <span className="rounded-card bg-surface px-4 py-3 text-ink">surface</span>
      </div>
      <ThemeSwitcher />
    </main>
  )
}
