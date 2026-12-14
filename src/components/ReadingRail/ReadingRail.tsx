import { useCallback, useEffect, useRef, useState, type RefObject } from 'react'
import { Link } from 'react-router-dom'
import './ReadingRail.css'

/** pos: where the tick is drawn on the rail (0–1). Ticks are evenly spaced. */
type Tick = { id: number; label: string; pos: number; el: HTMLElement }

type ReadingRailProps = {
  /** The article being read. Progress runs from its top to its bottom. */
  targetRef: RefObject<HTMLElement | null>
  /** Section headings inside the article that get a tick. */
  headingSelector: string
  /** Where the page's own "← Back" link goes; shown once that link scrolls away. */
  back?: { to: string; label: string; state?: unknown }
  /** Dark sections the rail may sit over (switches it to light ink there). */
  darkSelector?: string
}

const NAV_OFFSET = 72 // nav height plus breathing room, in px
const NAME_LINGER = 5000 // how long the section name stays after scrolling stops, in ms

function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/**
 * Section ticks in the right margin (desktop) and a back button that follows
 * the reader (left margin on desktop, bottom-left pill on phones).
 */
export function ReadingRail({ targetRef, headingSelector, back, darkSelector }: ReadingRailProps) {
  const [ticks, setTicks] = useState<Tick[]>([])
  const [active, setActive] = useState(-1)
  const [showBack, setShowBack] = useState(false)
  const [scrollable, setScrollable] = useState(false)
  const [railDark, setRailDark] = useState(false)
  const [backDark, setBackDark] = useState(false)
  const [atFooter, setAtFooter] = useState(false)
  const [overMedia, setOverMedia] = useState(false)
  const [scrolling, setScrolling] = useState(false)
  const railRef = useRef<HTMLElement>(null)
  const backRef = useRef<HTMLAnchorElement>(null)
  const frame = useRef(0)

  // Scroll range for the article: 0 when its top meets the nav, 1 when its end
  // reaches the bottom of the screen.
  const range = useCallback(() => {
    const article = targetRef.current
    if (!article) return null
    const box = article.getBoundingClientRect()
    const top = box.top + window.scrollY
    const start = top - NAV_OFFSET
    const end = top + box.height - window.innerHeight
    return { start, end: Math.max(end, start + 1) }
  }, [targetRef])

  const measure = useCallback(() => {
    const article = targetRef.current
    const span = range()
    if (!article || !span) return
    setScrollable(span.end - span.start > window.innerHeight * 0.5)
    const found = Array.from(article.querySelectorAll<HTMLElement>(headingSelector))
      .map((el, id) => ({ el, id, label: (el.textContent ?? '').trim() }))
      .filter((tick) => tick.label.length > 0)
    // Same gap between every tick, whatever the section lengths.
    const last = Math.max(found.length - 1, 1)
    setTicks(found.map((tick, index) => ({ ...tick, pos: index / last })))
  }, [targetRef, headingSelector, range])

  const update = useCallback(() => {
    const span = range()
    if (!span) return
    const y = window.scrollY

    // Current section: the last heading that has passed the upper third.
    const line = NAV_OFFSET + window.innerHeight * 0.3
    let current = -1
    ticks.forEach((tick, index) => {
      if (tick.el.getBoundingClientRect().top <= line) current = index
    })
    setActive(current)

    // The follow-along back button appears once the page's own back link is gone.
    setShowBack(y > span.start + 220)

    // Step aside when the footer scrolls up to the rail.
    const footer = document.querySelector('.footer')
    const rail = railRef.current
    if (footer && rail) {
      setAtFooter(footer.getBoundingClientRect().top < rail.getBoundingClientRect().bottom + 24)
    }

    // Hide the current section's name while a wide picture sits behind it.
    const label = rail?.querySelectorAll('.reading-rail__label')[current]?.getBoundingClientRect()
    const media = targetRef.current?.querySelectorAll('img, video, iframe, canvas') ?? []
    setOverMedia(
      label != null &&
        Array.from(media).some((el) => {
          const box = el.getBoundingClientRect()
          return (
            box.right > label.left - 8 &&
            box.left < label.right &&
            box.bottom > label.top - 8 &&
            box.top < label.bottom + 8
          )
        }),
    )

    if (darkSelector) {
      const darks = Array.from(document.querySelectorAll(darkSelector)).map((el) =>
        el.getBoundingClientRect(),
      )
      const over = (el: HTMLElement | null) => {
        if (!el) return false
        const box = el.getBoundingClientRect()
        const mid = box.top + box.height / 2
        return darks.some((d) => mid >= d.top && mid <= d.bottom)
      }
      setRailDark(over(railRef.current))
      setBackDark(over(backRef.current))
    }
  }, [range, ticks, darkSelector, targetRef])

  // Re-measure when the article changes size (images loading, fonts, resize).
  useEffect(() => {
    const article = targetRef.current
    if (!article) return
    measure()
    const observer = new ResizeObserver(() => measure())
    observer.observe(article)
    window.addEventListener('resize', measure)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [targetRef, measure])

  // The rail only mounts once the page is long enough; measure tick spacing then.
  useEffect(() => {
    if (scrollable) measure()
  }, [scrollable, measure])

  useEffect(() => {
    const onScroll = () => {
      cancelAnimationFrame(frame.current)
      frame.current = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(frame.current)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [update])

  // The section name shows while scrolling, then fades once the reader settles.
  useEffect(() => {
    let timer = 0
    const onScroll = () => {
      setScrolling(true)
      window.clearTimeout(timer)
      timer = window.setTimeout(() => setScrolling(false), NAME_LINGER)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('scroll', onScroll)
    }
  }, [])

  const jumpTo = (tick: Tick) => {
    const y = tick.el.getBoundingClientRect().top + window.scrollY - NAV_OFFSET
    window.scrollTo({ top: y, behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
  }

  if (!scrollable) return null

  return (
    <>
      {back && (
        <Link
          ref={backRef}
          to={back.to}
          state={back.state}
          className={`reading-back${showBack ? ' is-shown' : ''}${backDark ? ' is-dark' : ''}`}
          aria-hidden={!showBack}
          tabIndex={showBack ? 0 : -1}
        >
          <span className="reading-back__arrow" aria-hidden="true">
            ←
          </span>
          <span className="reading-back__label">{back.label}</span>
        </Link>
      )}

      <nav
        ref={railRef}
        className={`reading-rail${railDark ? ' is-dark' : ''}${atFooter ? ' is-away' : ''}${scrolling ? ' is-scrolling' : ''}${overMedia ? ' is-over-media' : ''}`}
        aria-label="Sections"
      >
        <div className="reading-rail__track">
          {ticks.map((tick, index) => (
            <button
              key={tick.id}
              type="button"
              className={`reading-rail__tick${index === active ? ' is-active' : ''}`}
              style={{ top: `${tick.pos * 100}%` }}
              onClick={() => jumpTo(tick)}
              aria-current={index === active ? 'location' : undefined}
            >
              <span className="reading-rail__label">{tick.label}</span>
            </button>
          ))}
        </div>
      </nav>
    </>
  )
}
