import { useLayoutEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ArrowRight, Bus, Plane } from 'lucide-react'
import type { PhotoKey } from '@/shared/config/photos'
import { useScrollProgress } from '@/shared/hooks/useScrollProgress'
import { cn } from '@/shared/lib/cn'
import { LocalizedLink } from '@/shared/routing'
import { buttonClasses, Container, Photo } from '@/shared/ui'

type Stop = {
  place: string
  short: string
  title: string
  body: string
  photo: PhotoKey
  highlights: string[]
}

/** The way into a stop: `legs[i]` leads to `stops[i]`. */
type Leg = { mode: 'none' | 'flight' | 'bus'; text: string }

type Geometry = { width: number; height: number; d: string }
type Marker = { x: number; y: number; drawn: number }

/** Half the height of the S-bend the road takes between two rows (px). */
const BEND = 48

/**
 * "Umre adım adım" as a route: İstanbul → Medine → Mekke → İstanbul. The stops zig-zag on wide
 * screens and a road is drawn between them as the visitor scrolls, with a marker at its tip;
 * each card rises in when the road reaches its stop. The road runs straight down between the
 * columns and only bends in the gap between rows, so it never passes under a card. On phones the
 * nodes line up on the left and the same measurement gives a straight line.
 *
 * Scroll only drives decoration: every stop is in the DOM from the start, and with reduced
 * motion the road is drawn and the cards are shown at once (useScrollProgress).
 */
export function JourneyRoute() {
  const { t } = useTranslation('home')
  const stops = t('journey.stops', { returnObjects: true }) as Stop[]
  const legs = t('journey.legs', { returnObjects: true }) as Leg[]
  const summary = t('journey.summary', { returnObjects: true }) as string[]

  const boxRef = useRef<HTMLDivElement>(null)
  const rows = useRef<Array<HTMLElement | null>>([])
  const nodes = useRef<Array<HTMLElement | null>>([])
  const pathRef = useRef<SVGPathElement>(null)
  const [geometry, setGeometry] = useState<Geometry | null>(null)
  const [marker, setMarker] = useState<Marker | null>(null)
  // The line sits 10% below the middle, so each stop lights up a little before it reaches the centre.
  const { progress, reached } = useScrollProgress(boxRef, nodes, 0.6)

  // Thread the road through the node centres, bending only in the gaps between rows.
  useLayoutEffect(() => {
    const box = boxRef.current
    if (!box) return
    const measure = () => {
      const origin = box.getBoundingClientRect()
      const centre = (el: HTMLElement) => {
        const rect = el.getBoundingClientRect()
        return {
          x: rect.left + rect.width / 2 - origin.left,
          y: rect.top + rect.height / 2 - origin.top,
        }
      }
      const points = nodes.current.flatMap((node) => (node ? [centre(node)] : []))
      if (points.length < 2) return
      let d = `M ${points[0].x} ${points[0].y}`
      for (let i = 1; i < points.length; i++) {
        const from = points[i - 1]
        const to = points[i]
        const above = rows.current[i - 1]?.getBoundingClientRect()
        const below = rows.current[i]?.getBoundingClientRect()
        if (Math.abs(from.x - to.x) < 1 || !above || !below) {
          d += ` L ${to.x} ${to.y}`
          continue
        }
        const gapTop = above.bottom - origin.top
        const gapBottom = below.top - origin.top
        const middle = (gapTop + gapBottom) / 2
        const bend = Math.min(BEND, (gapBottom - gapTop) / 2)
        d += ` L ${from.x} ${middle - bend}`
        d += ` C ${from.x} ${middle}, ${to.x} ${middle}, ${to.x} ${middle + bend}`
        d += ` L ${to.x} ${to.y}`
      }
      setGeometry({ width: origin.width, height: origin.height, d })
    }
    measure()
    if (typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(measure)
    observer.observe(box)
    return () => observer.disconnect()
  }, [])

  // The road only ever goes down, so find the point at the scroll line's height: the drawn
  // tip, the marker and the lit nodes then all meet the same line.
  useLayoutEffect(() => {
    const path = pathRef.current
    if (!path || !geometry || typeof path.getTotalLength !== 'function') return
    const total = path.getTotalLength()
    const target = progress * geometry.height
    let low = 0
    let high = total
    for (let i = 0; i < 24; i++) {
      const mid = (low + high) / 2
      if (path.getPointAtLength(mid).y < target) low = mid
      else high = mid
    }
    const point = path.getPointAtLength(low)
    setMarker({ x: point.x, y: point.y, drawn: total ? low / total : 1 })
  }, [progress, geometry])

  const drawn = marker?.drawn ?? (progress >= 1 ? 1 : 0)

  return (
    <section aria-labelledby="journey-title" className="bg-surface py-16 text-ink md:py-28">
      <Container>
        <div className="max-w-2xl">
          <h2 id="journey-title" className="text-display-sm md:text-display-md">
            {t('journey.title')}
          </h2>
          <p className="mt-5 text-lg leading-relaxed text-ink-muted">{t('journey.intro')}</p>
          <p
            aria-label={t('journey.summaryLabel')}
            className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm"
          >
            {summary.map((place, index) => (
              <span key={`${place}-${index}`} className="inline-flex items-center gap-3">
                {index > 0 && <span aria-hidden className="h-px w-6 bg-accent" />}
                <span className="font-medium tracking-[0.14em] uppercase">{place}</span>
              </span>
            ))}
          </p>
        </div>

        <div ref={boxRef} className="relative mt-14 md:mt-20">
          {geometry && (
            <svg
              aria-hidden
              className="pointer-events-none absolute inset-0 overflow-visible"
              width={geometry.width}
              height={geometry.height}
            >
              <path
                d={geometry.d}
                fill="none"
                className="stroke-ink/20"
                strokeWidth={2}
                strokeDasharray="2 8"
                strokeLinecap="round"
              />
              <path
                ref={pathRef}
                d={geometry.d}
                fill="none"
                className="stroke-accent"
                strokeWidth={3}
                strokeLinecap="round"
                pathLength={1}
                strokeDasharray="1 1"
                strokeDashoffset={1 - drawn}
              />
              {marker && progress > 0 && progress < 1 && (
                <g transform={`translate(${marker.x} ${marker.y})`}>
                  <circle r={11} className="fill-accent/25" />
                  <circle r={5} className="fill-accent" />
                </g>
              )}
            </svg>
          )}

          <ol className="relative flex flex-col gap-16 md:gap-28">
            {stops.map((stop, index) => {
              const isReached = index <= reached
              const right = index % 2 === 1
              const leg = legs[index]
              const LegIcon = leg?.mode === 'flight' ? Plane : Bus
              return (
                <li
                  key={`${stop.short}-${index}`}
                  ref={(el) => {
                    rows.current[index] = el
                  }}
                  className="grid items-center gap-6 pl-16 lg:grid-cols-12 lg:gap-10 lg:pl-0"
                >
                  <div
                    className={cn(
                      'relative flex flex-col items-start gap-3 lg:col-span-4 lg:row-start-1 lg:items-center lg:text-center',
                      right ? 'lg:col-start-9' : 'lg:col-start-1',
                    )}
                  >
                    {leg && leg.mode !== 'none' && (
                      <p className="relative inline-flex items-center gap-2 bg-surface px-2 text-sm text-ink-muted lg:-mb-1">
                        <LegIcon aria-hidden className="size-4 shrink-0 text-accent" />
                        {leg.text}
                      </p>
                    )}
                    <span
                      ref={(el) => {
                        nodes.current[index] = el
                      }}
                      aria-hidden
                      className={cn(
                        'absolute top-0 -left-16 grid size-12 place-items-center rounded-full border-2 font-medium tabular transition-colors duration-500 lg:relative lg:left-auto',
                        leg && leg.mode !== 'none' && 'max-lg:top-9',
                        isReached
                          ? 'border-accent bg-accent text-on-accent'
                          : 'border-ink/20 bg-surface text-ink-muted',
                      )}
                    >
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <p
                      aria-hidden
                      className={cn(
                        'bg-surface px-2 font-display text-3xl font-bold uppercase transition-colors duration-500 max-lg:-ml-2 lg:text-5xl',
                        isReached ? 'text-primary' : 'text-ink/25',
                      )}
                    >
                      {stop.short}
                    </p>
                  </div>

                  <article
                    className={cn(
                      'grid overflow-hidden rounded-card bg-surface-raised shadow-card transition-[opacity,translate] duration-700 ease-[cubic-bezier(0.2,0.7,0.2,1)] sm:grid-cols-5 lg:col-span-7 lg:row-start-1',
                      right ? 'lg:col-start-1' : 'lg:col-start-6',
                      !isReached && 'motion-safe:translate-y-8 motion-safe:opacity-0',
                    )}
                  >
                    <Photo
                      name={stop.photo}
                      className="aspect-[4/3] sm:col-span-2 sm:aspect-auto"
                    />
                    <div className="p-6 sm:col-span-3 md:p-7">
                      <p className="text-xs font-medium tracking-[0.18em] text-accent-ink uppercase">
                        {stop.place}
                      </p>
                      <h3 className="mt-2 text-2xl">{stop.title}</h3>
                      <p className="mt-3 leading-relaxed text-ink-muted">{stop.body}</p>
                      <ul className="mt-4 flex flex-col gap-1.5 text-sm">
                        {stop.highlights.map((item) => (
                          <li key={item} className="flex items-center gap-2">
                            <span
                              aria-hidden
                              className="size-1.5 shrink-0 rounded-full bg-accent"
                            />
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </article>
                </li>
              )
            })}
          </ol>
        </div>

        <div className="mt-16 flex justify-center">
          <LocalizedLink to="tours" className={buttonClasses('primary', 'lg')}>
            {t('journey.cta')}
            <ArrowRight aria-hidden className="size-4" />
          </LocalizedLink>
        </div>
      </Container>
    </section>
  )
}
