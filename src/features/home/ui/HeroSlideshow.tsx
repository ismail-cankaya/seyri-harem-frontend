import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react'
import type { PhotoKey } from '@/shared/config/photos'
import { whatsappHref } from '@/shared/config/site'
import { useSiteContact } from '@/shared/config/siteContact'
import { useMediaQuery } from '@/shared/hooks/useMediaQuery'
import { cn } from '@/shared/lib/cn'
import { LocalizedLink } from '@/shared/routing'
import { buttonClasses, Container, Photo } from '@/shared/ui'

type Slide = { photo: PhotoKey; place: string; title: string; body: string }

/** Seconds each photograph stays; the Ken Burns pull-back runs a little longer. */
const SLIDE_SECONDS = 7
const SWIPE_PX = 48

/**
 * Full-screen opening (Europe site): photographs of the Haramain pull back slowly from a close
 * crop and cross-fade to the next every few seconds. With reduced motion there is no movement
 * and no autoplay; visitors step through with the buttons, arrow keys or a swipe.
 */
export function HeroSlideshow() {
  const contact = useSiteContact()
  const { t } = useTranslation(['home', 'common'])
  const slides = t('slideshow.slides', { returnObjects: true }) as Slide[]
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)')
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const sectionRef = useRef<HTMLElement>(null)
  const autoplay = !reducedMotion && !paused

  const go = (next: number) => setIndex((next + slides.length) % slides.length)
  const current = slides[index]

  // Autoplay: a fresh timer per slide, so a manual step restarts the count.
  useEffect(() => {
    if (!autoplay) return
    const timer = window.setTimeout(
      () => setIndex((i) => (i + 1) % slides.length),
      SLIDE_SECONDS * 1000,
    )
    return () => window.clearTimeout(timer)
  }, [autoplay, index, slides.length])

  // Arrow keys while focus is inside the slideshow; horizontal swipe on touch screens.
  const count = slides.length
  useEffect(() => {
    const section = sectionRef.current
    if (!section) return
    let startX: number | null = null
    const step = (delta: number) => setIndex((i) => (i + delta + count) % count)
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowRight') step(1)
      if (event.key === 'ArrowLeft') step(-1)
    }
    const onPointerDown = (event: PointerEvent) => {
      startX = event.clientX
    }
    const onPointerUp = (event: PointerEvent) => {
      if (startX === null) return
      const delta = event.clientX - startX
      startX = null
      if (Math.abs(delta) >= SWIPE_PX) step(delta < 0 ? 1 : -1)
    }
    section.addEventListener('keydown', onKeyDown)
    section.addEventListener('pointerdown', onPointerDown)
    section.addEventListener('pointerup', onPointerUp)
    return () => {
      section.removeEventListener('keydown', onKeyDown)
      section.removeEventListener('pointerdown', onPointerDown)
      section.removeEventListener('pointerup', onPointerUp)
    }
  }, [count])

  return (
    <section
      aria-roledescription="carousel"
      aria-label={t('slideshow.label')}
      ref={sectionRef}
      className="relative isolate flex h-svh min-h-[34rem] touch-pan-y flex-col overflow-hidden bg-primary text-on-primary select-none"
    >
      {/* Photographs, stacked; the active one fades in while it pulls back */}
      <div className="absolute inset-0 -z-10">
        {slides.map((slide, i) => (
          <div
            key={slide.photo}
            aria-hidden={i !== index}
            className={cn(
              'absolute inset-0 transition-opacity duration-[1400ms] ease-out',
              i === index ? 'opacity-100' : 'opacity-0',
            )}
          >
            <Photo
              name={slide.photo}
              priority={i === 0}
              className="h-full w-full"
              imgClassName={cn(
                'origin-center will-change-transform',
                i === index && !reducedMotion && 'animate-kenburns',
              )}
            />
          </div>
        ))}
        {/* Legibility: dark at the top for the header, deeper at the bottom for the copy */}
        <div
          aria-hidden
          className="absolute inset-0 bg-gradient-to-b from-ink/55 via-ink/10 to-ink/80"
        />
        <div
          aria-hidden
          className="absolute inset-0 bg-gradient-to-r from-ink/55 via-ink/10 to-transparent"
        />
      </div>

      <Container className="flex flex-1 flex-col justify-end pt-32 pb-24 md:pb-28">
        <div key={index} aria-live={autoplay ? 'off' : 'polite'} className="max-w-3xl">
          <p className="animate-rise text-xs font-medium tracking-[0.22em] text-on-primary/80 uppercase md:text-sm">
            <span className="hidden sm:inline">{t('slideshow.tagline')}</span>
            <span
              aria-hidden
              className="mr-3 inline-block h-px w-8 bg-accent align-middle sm:mx-3"
            />
            {current.place}
          </p>
          <h1 className="mt-5 animate-rise text-[2.5rem] leading-[1.02] [animation-delay:120ms] md:text-display-lg lg:text-[5rem]">
            {current.title}
          </h1>
          <p className="mt-5 max-w-xl animate-rise text-base leading-relaxed text-on-primary/85 [animation-delay:240ms] md:text-lg">
            {current.body}
          </p>
        </div>

        <div className="mt-8 flex flex-wrap gap-3">
          <LocalizedLink to="tours" className={buttonClasses('accent', 'lg')}>
            {t('slideshow.primary')}
          </LocalizedLink>
          <a
            href={whatsappHref(t('common:whatsapp.defaultMessage'), contact)}
            target="_blank"
            rel="noreferrer"
            className={buttonClasses(
              'ghost',
              'lg',
              'border border-on-primary/40 text-on-primary hover:bg-on-primary/10',
            )}
          >
            {t('slideshow.whatsapp')}
          </a>
        </div>

        {/* Controls: counter, previous/next, pause */}
        <div className="mt-10 flex items-center justify-end gap-4 md:mt-14">
          <p className="hidden text-sm text-on-primary/70 tabular sm:block">
            {t('slideshow.counter', { current: index + 1, total: slides.length })}
          </p>
          <div className="flex gap-1">
            <ControlButton label={t('slideshow.previous')} onClick={() => go(index - 1)}>
              <ChevronLeft aria-hidden className="size-5" />
            </ControlButton>
            <ControlButton label={t('slideshow.next')} onClick={() => go(index + 1)}>
              <ChevronRight aria-hidden className="size-5" />
            </ControlButton>
            {!reducedMotion && (
              <ControlButton
                label={paused ? t('slideshow.play') : t('slideshow.pause')}
                onClick={() => setPaused((value) => !value)}
              >
                {paused ? (
                  <Play aria-hidden className="size-4" />
                ) : (
                  <Pause aria-hidden className="size-4" />
                )}
              </ControlButton>
            )}
          </div>
        </div>
      </Container>
    </section>
  )
}

function ControlButton({
  label,
  onClick,
  children,
}: {
  label: string
  onClick: () => void
  children: ReactNode
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="grid size-10 place-items-center rounded-full border border-on-primary/30 text-on-primary transition-colors hover:bg-on-primary/10"
    >
      {children}
    </button>
  )
}
