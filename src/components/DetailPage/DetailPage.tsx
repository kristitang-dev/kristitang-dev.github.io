import { useEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router-dom'
import type { HomeLocationState } from '../../store/spatialStore'
import {
  HistoryTimeline,
  type HistoryEra,
} from './HistoryTimeline'
import { PalomaFlip } from './PalomaFlip'
import PlaytestSurvey from '../Research/PlaytestSurvey'
import RitualPathways from '../Research/RitualPathways'
import { SafeBoundary } from '../Research/SafeBoundary'
import { ReadingRail } from '../ReadingRail/ReadingRail'
import './DetailPage.css'

/** Turn **words** inside section text into <strong>words</strong>. */
function renderInlineBold(text: string): ReactNode {
  if (!text.includes('**')) return text
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith('**') && part.endsWith('**') ? (
      <strong key={i} className="detail-section__strong">{part.slice(2, -2)}</strong>
    ) : (
      part
    ),
  )
}

/**
 * A short looping clip that stands in for a GIF: silent, inline, and only fetched once it is
 * near the screen. With reduced motion it shows the first frame with play controls instead.
 */
function LoopVideo({ src, alt, className }: { src: string; alt: string; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null)
  const [near, setNear] = useState(false)
  const still =
    typeof window !== 'undefined' &&
    !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io: IntersectionObserver = new IntersectionObserver(
      ([entry]) => {
        // Re-check after the layout settles: images above load in late and push this down.
        if (entry.isIntersecting)
          window.setTimeout(() => {
            if (el.getBoundingClientRect().top < window.innerHeight + 300) setNear(true)
            else io.observe(el)
          }, 600)
      },
      { rootMargin: '300px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <video
      ref={ref}
      className={className}
      // reserves the frame's height before the clip loads, so the page doesn't collapse and
      // trigger every clip at once (all the clips are 16:9)
      style={{ aspectRatio: '16 / 9' }}
      src={near ? src : undefined}
      aria-label={alt}
      muted
      loop
      playsInline
      autoPlay={!still}
      controls={still}
      preload="metadata"
    />
  )
}

const isVideo = (src: string) => /\.(mp4|webm)$/i.test(src)

export type DetailSectionBlock =
  /** label: optional small mono heading above the paragraph (e.g. a method name) */
  | { type: 'text'; text: string; label?: string }
  /** Small, muted aside (e.g. a limitation) set off by a thin rule */
  | { type: 'note'; text: string }
  | {
      type: 'image'
      src: string
      caption?: string
      fullBleed?: boolean
      scale?: number
      /** Click opens the image at full size in an overlay (for dense diagrams) */
      zoom?: boolean
    }
  | { type: 'code'; code: string; label?: string }
  /** A live page (e.g. a p5 sketch) in a 16:9 frame with a control strip under it */
  | { type: 'sketch'; src: string; title: string; caption?: string }
  | {
      type: 'imageGrid'
      images: { src: string; caption?: string }[]
      /** height = equal crop height; width = full image, equal column width */
      fit?: 'height' | 'width'
      /** Force a column count, e.g. 2 for a 2x2 grid of four images */
      columns?: 2 | 3
    }
  | {
      type: 'historyTimeline'
      eras: HistoryEra[]
      hint?: string
    }
  | {
      type: 'split'
      text: string
      image: string
      caption?: string
      /** text-image = words left; image-text = picture left */
      layout?: 'text-image' | 'image-text'
    }
  | { type: 'palomaFlip' }
  /** A simple data table. A cell can span rows: { text, rowSpan }. */
  | {
      type: 'table'
      head: string[]
      rows: (string | { text: string; rowSpan?: number })[][]
      caption?: string
    }
  /** Live D3 chart of the Together to the Beyond playtest survey */
  | { type: 'playtestSurvey' }
  /** D3 diagram of how ritual demands and expectations act on each other */
  | { type: 'ritualPathways' }
  /** One larger line that carries the section's main point */
  | { type: 'statement'; text: string }
  /** External link inside a section (opens in a new tab) */
  | { type: 'link'; href: string; label: string }

export interface DetailSection {
  heading: string
  text?: string
  paragraphs?: string[]
  image?: string
  caption?: string
  images?: { src: string; caption?: string }[]
  /** Ordered mix of text, images, and code — preferred when interleaving is needed */
  blocks?: DetailSectionBlock[]
  /** Inline act / step timeline rendered inside this section */
  timelineSteps?: DetailTimelineStep[]
  /** dark = black band (e.g. SoMo from Solution onward) */
  theme?: 'light' | 'dark'
}

export interface DetailTimelineStep {
  title: string
  text: string
  image?: string
  caption?: string
  /** Marks steps that belong to the repeating core loop */
  loop?: boolean
  /** side = thumbnail beside copy (default); below = full-width under copy */
  imagePlacement?: 'side' | 'below'
}

export interface DetailGalleryItem {
  src: string
  caption?: string
}

/** scroll = strip; 1x1 = one full-width image; 2x1/3x1/4x1 = column grids */
export type DetailGalleryLayout = 'scroll' | '1x1' | '2x1' | '3x1' | '4x1'

/** One gallery band on a detail page — mix several with different layouts */
export interface DetailGalleryBlock {
  layout: DetailGalleryLayout
  title?: string
  images: DetailGalleryItem[] | string[]
}

interface DetailPageProps {
  backTo: string
  backLabel: string
  backState?: HomeLocationState
  eyebrow: string
  title: string
  subtitle?: string
  lead?: string
  meta?: string[]
  image?: string
  imageAlt?: string
  /** GIF shown over the hero while it's hovered (e.g. the film's opening seconds) */
  imageMotion?: string
  /** Live page embedded in place of the hero image */
  preview?: string
  /** Small note under the live preview, with an optional link */
  previewNote?: { text: string; link?: { href: string; label: string } }
  body?: Array<
    | string
    | { type: 'image'; src: string; caption?: string; scale?: number }
    | { type: 'images'; images: { src: string; caption?: string }[] }
    | {
        type: 'embed'
        src: string
        title?: string
        height?: number
      }
    | {
        type: 'split'
        text: string
        image: string
        caption?: string
        layout?: 'text-image' | 'image-text'
      }
  >
  sections?: DetailSection[]
  timeline?: DetailTimelineStep[]
  timelineTitle?: string
  /** Simple single gallery (still supported) */
  gallery?: DetailGalleryItem[] | string[]
  galleryTitle?: string
  galleryLayout?: DetailGalleryLayout
  /** Preferred: stack multiple layouts (2x1 + 1x1 + 3x1, etc.) */
  galleryBlocks?: DetailGalleryBlock[]
  /** From this section heading to the end of the page, use a black band */
  darkBandFrom?: string
  /** Heading color in the dark band. Default is glowing cyan. */
  darkBandAccent?: 'red'
  epilogue?: {
    heading: string
    paragraphs: string[]
    image?: string
  }
  tags?: string[]
  externalLink?: {
    href: string
    label: string
    icon?: string
  }
  /** Prompt placed under the preview image */
  tryPrompt?: {
    href: string
    label: string
    icon?: string
  }
  children?: ReactNode
  /** Rendered right after the gallery (e.g. live playtest charts) */
  afterGallery?: ReactNode
}

type TimelineBlock =
  | { type: 'step'; step: DetailTimelineStep; index: number }
  | { type: 'loop'; steps: { step: DetailTimelineStep; index: number }[] }

/**
 * Image that opens at its natural size in a full-screen overlay.
 * Portaled to <body> because full-bleed figures use transform, which would
 * trap position: fixed inside the figure.
 */
function ZoomableImage({ src, alt }: { src: string; alt: string }) {
  const [open, setOpen] = useState(false)
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    closeRef.current?.focus()
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <>
      <button
        type="button"
        className="detail-zoom__trigger"
        onClick={() => setOpen(true)}
        aria-label={`Open full-size image${alt ? `: ${alt}` : ''}`}
      >
        <img src={src} alt={alt} className="detail-section__image" />
        <span className="detail-zoom__hint" aria-hidden="true">
          Click to enlarge
        </span>
      </button>
      {open &&
        createPortal(
          <div
            className="detail-zoom__overlay"
            role="dialog"
            aria-modal="true"
            aria-label={alt || 'Full-size image'}
            onClick={() => setOpen(false)}
          >
            <button
              ref={closeRef}
              type="button"
              className="detail-zoom__close"
              onClick={() => setOpen(false)}
            >
              Close ✕
            </button>
            <div className="detail-zoom__scroller">
              <img
                src={src}
                alt={alt}
                className="detail-zoom__image"
                onClick={(e) => e.stopPropagation()}
              />
            </div>
          </div>,
          document.body,
        )}
    </>
  )
}

function isVideoHref(href: string) {
  return /(?:youtu\.be|youtube\.com|vimeo\.com)/i.test(href)
}

/** Cover that links to the film; hovering plays a short clip from its start. */
function HeroVideoLink({
  href,
  label,
  image,
  motion,
}: {
  href: string
  label: string
  image: string
  motion?: string
}) {
  // Each hover mounts a fresh <img>, so the GIF starts again from its first frame.
  const [play, setPlay] = useState(0)
  const [hovered, setHovered] = useState(false)

  // Warm the cache so the clip starts the moment the pointer arrives.
  useEffect(() => {
    if (!motion) return
    const preload = new Image()
    preload.src = motion
  }, [motion])

  const start = () => {
    if (hovered) return
    setHovered(true)
    setPlay((count) => count + 1)
  }
  const stop = () => setHovered(false)

  return (
    <a
      className={`detail__hero-link${motion ? ' detail__hero-link--motion' : ''}`}
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      onPointerEnter={start}
      onPointerLeave={stop}
      onFocus={start}
      onBlur={stop}
    >
      <img src={image} alt="" className="detail__hero-image" />
      {motion && hovered && (
        <img key={play} src={motion} alt="" className="detail__hero-motion" />
      )}
      <span className="detail__hero-play">
        <span className="detail__hero-play-icon" aria-hidden="true" />
        <span className="detail__hero-play-label">{label}</span>
      </span>
    </a>
  )
}

function highlightCodePlaceholders(code: string) {
  const parts = code.split(/(\{[^}]+\})/g)
  return parts.map((part, index) =>
    part.startsWith('{') && part.endsWith('}') ? (
      <span key={`${part}-${index}`} className="detail-section__token">
        {part}
      </span>
    ) : (
      <span key={`plain-${index}`}>{part}</span>
    ),
  )
}

function normalizeGallery(
  gallery?: DetailGalleryItem[] | string[],
): DetailGalleryItem[] {
  if (!gallery) return []
  return gallery.map((item) =>
    typeof item === 'string' ? { src: item } : item,
  )
}

function isPhotoGridLayout(layout: DetailGalleryLayout) {
  return (
    layout === '1x1' ||
    layout === '2x1' ||
    layout === '3x1' ||
    layout === '4x1'
  )
}

function resolveGalleryBlocks(
  galleryBlocks: DetailGalleryBlock[] | undefined,
  gallery: DetailGalleryItem[] | string[] | undefined,
  galleryTitle: string | undefined,
  galleryLayout: DetailGalleryLayout,
): { layout: DetailGalleryLayout; title?: string; images: DetailGalleryItem[] }[] {
  if (galleryBlocks && galleryBlocks.length > 0) {
    return galleryBlocks.map((block) => ({
      layout: block.layout,
      title: block.title,
      images: normalizeGallery(block.images),
    }))
  }

  const images = normalizeGallery(gallery)
  if (images.length === 0) return []

  return [
    {
      layout: galleryLayout,
      title: galleryTitle,
      images,
    },
  ]
}

function GalleryBlockView({
  layout,
  title,
  images,
  blockIndex,
}: {
  layout: DetailGalleryLayout
  title?: string
  images: DetailGalleryItem[]
  blockIndex: number
}) {
  if (images.length === 0) return null

  const isGrid = isPhotoGridLayout(layout)

  return (
    <section
      className={`detail__gallery-wrap${isGrid ? ' detail__gallery-wrap--grid' : ''}`}
    >
      {title ? <h2 className="detail__gallery-title">{title}</h2> : null}
      <div
        className={
          isGrid
            ? `detail__gallery detail__gallery--${layout}`
            : 'detail__gallery'
        }
        tabIndex={isGrid ? undefined : 0}
      >
        {images.map((item, itemIndex) => (
          <figure
            key={`${blockIndex}-${item.src}-${itemIndex}`}
            className="detail__gallery-item"
          >
            <img
              src={item.src}
              alt={item.caption ?? ''}
              className="detail__gallery-image"
            />
            {item.caption && (
              <figcaption className="detail__gallery-caption">
                {item.caption}
              </figcaption>
            )}
          </figure>
        ))}
      </div>
    </section>
  )
}

function groupTimeline(timeline: DetailTimelineStep[]): TimelineBlock[] {
  const blocks: TimelineBlock[] = []
  let i = 0

  while (i < timeline.length) {
    const step = timeline[i]
    if (step.loop) {
      const steps: { step: DetailTimelineStep; index: number }[] = []
      while (i < timeline.length && timeline[i].loop) {
        steps.push({ step: timeline[i], index: i })
        i += 1
      }
      blocks.push({ type: 'loop', steps })
    } else {
      blocks.push({ type: 'step', step, index: i })
      i += 1
    }
  }

  return blocks
}

function TimelineStepRow({
  step,
  index,
}: {
  step: DetailTimelineStep
  index: number
}) {
  const placement = step.imagePlacement ?? 'side'

  return (
    <li className="detail-timeline__item">
      <span className="detail-timeline__index" aria-hidden="true">
        {String(index + 1).padStart(2, '0')}
      </span>
      <div
        className={`detail-timeline__content detail-timeline__content--${placement}`}
      >
        <div className="detail-timeline__copy">
          <h3 className="detail-timeline__step">{step.title}</h3>
          <p className="detail-timeline__text">{step.text}</p>
        </div>
        {step.image && (
          <figure className="detail-timeline__figure">
            {isVideo(step.image) ? (
              <LoopVideo
                src={step.image}
                alt={step.caption ?? step.title}
                className="detail-timeline__image"
              />
            ) : (
              <img
                src={step.image}
                alt={step.caption ?? step.title}
                loading="lazy"
                className="detail-timeline__image"
              />
            )}
            {step.caption && (
              <figcaption className="detail-timeline__caption">
                {step.caption}
              </figcaption>
            )}
          </figure>
        )}
      </div>
    </li>
  )
}

function DetailSectionView({ section }: { section: DetailSection }) {
  const blocks: DetailSectionBlock[] =
    section.blocks && section.blocks.length > 0
      ? section.blocks
      : [
          ...(
            section.paragraphs && section.paragraphs.length > 0
              ? section.paragraphs
              : section.text
                ? [section.text]
                : []
          ).map(
            (text): DetailSectionBlock => ({ type: 'text', text }),
          ),
          ...(
            section.images && section.images.length > 0
              ? section.images
              : section.image
                ? [{ src: section.image, caption: section.caption }]
                : []
          ).map(
            (figure): DetailSectionBlock => ({
              type: 'image',
              src: figure.src,
              caption: figure.caption,
            }),
          ),
        ]

  return (
    <section
      className={`detail-section${section.theme === 'dark' ? ' detail-section--dark' : ''}`}
    >
      <h2 className="detail-section__heading">{section.heading}</h2>
      {blocks.map((block, index) => {
        if (block.type === 'note') {
          return (
            <p key={`note-${index}`} className="detail-section__note">
              {renderInlineBold(block.text)}
            </p>
          )
        }

        if (block.type === 'text') {
          const paragraph = (
            <p
              key={`text-${index}-${block.text.slice(0, 24)}`}
              className="detail-section__text"
            >
              {renderInlineBold(block.text)}
            </p>
          )
          if (!block.label) return paragraph
          return (
            <div key={`label-${index}`} className="detail-section__labelled">
              <h3 className="detail-section__label">{block.label}</h3>
              {paragraph}
            </div>
          )
        }

        if (block.type === 'code') {
          return (
            <figure key={`code-${index}`} className="detail-section__code">
              {block.label && (
                <figcaption className="detail-section__code-label">
                  {block.label}
                </figcaption>
              )}
              <pre className="detail-section__pre">
                <code>{highlightCodePlaceholders(block.code)}</code>
              </pre>
            </figure>
          )
        }

        if (block.type === 'sketch') {
          return (
            <figure key={`sketch-${index}`} className="detail-section__sketch">
              <iframe src={block.src} title={block.title} loading="lazy" />
              {block.caption && (
                <figcaption className="detail-section__caption">{block.caption}</figcaption>
              )}
            </figure>
          )
        }

        if (block.type === 'imageGrid') {
          const count =
            block.columns ?? Math.min(Math.max(block.images.length, 1), 3)
          const fit = block.fit ?? 'height'
          return (
            <div
              key={`grid-${index}`}
              className={`detail-section__grid detail-section__grid--${count} detail-section__grid--fit-${fit}`}
            >
              {block.images.map((figure) => (
                <figure key={figure.src} className="detail-section__grid-item">
                  {isVideo(figure.src) ? (
                    <LoopVideo
                      src={figure.src}
                      alt={figure.caption ?? ''}
                      className="detail-section__grid-image"
                    />
                  ) : (
                    <img
                      loading="lazy"
                      src={figure.src}
                      alt={figure.caption ?? ''}
                      className="detail-section__grid-image"
                    />
                  )}
                  {figure.caption && (
                    <figcaption className="detail-section__caption">
                      {figure.caption}
                    </figcaption>
                  )}
                </figure>
              ))}
            </div>
          )
        }

        if (block.type === 'link') {
          return (
            <p key={`link-${index}`} className="detail__external">
              <a href={block.href} target="_blank" rel="noopener noreferrer">
                {block.label} ↗
              </a>
            </p>
          )
        }

        if (block.type === 'statement') {
          return (
            <p key={`statement-${index}`} className="detail-section__statement">
              {block.text}
            </p>
          )
        }

        if (block.type === 'table') {
          return (
            <figure key={`table-${index}`} className="detail-section__table-wrap">
              <table className="detail-section__table">
                <thead>
                  <tr>
                    {block.head.map((h) => (
                      <th key={h} scope="col">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {block.rows.map((row, r) => (
                    <tr key={r}>
                      {row.map((cell, c) =>
                        typeof cell === 'string' ? (
                          <td key={c}>{cell}</td>
                        ) : (
                          <th key={c} scope="rowgroup" rowSpan={cell.rowSpan}>{cell.text}</th>
                        ),
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
              {block.caption && (
                <figcaption className="detail-section__caption">{block.caption}</figcaption>
              )}
            </figure>
          )
        }

        if (block.type === 'playtestSurvey') {
          return (
            <SafeBoundary key={`playtest-survey-${index}`}>
              <div className="detail-section__survey">
                <PlaytestSurvey />
              </div>
            </SafeBoundary>
          )
        }

        if (block.type === 'ritualPathways') {
          return (
            <SafeBoundary key={`ritual-pathways-${index}`}>
              <div className="detail-section__survey">
                <RitualPathways />
              </div>
            </SafeBoundary>
          )
        }

        if (block.type === 'palomaFlip') {
          return <PalomaFlip key={`paloma-flip-${index}`} />
        }

        if (block.type === 'historyTimeline') {
          return (
            <HistoryTimeline
              key={`history-${index}`}
              eras={block.eras}
              hint={block.hint}
            />
          )
        }

        if (block.type === 'split') {
          const layout = block.layout ?? 'text-image'
          const textEl = (
            <p className="detail-section__split-text">{block.text}</p>
          )
          const imageEl = (
            <figure className="detail-section__split-figure">
              <img
                src={block.image}
                alt={block.caption ?? ''}
                className="detail-section__split-image"
              />
              {block.caption && (
                <figcaption className="detail-section__caption">
                  {block.caption}
                </figcaption>
              )}
            </figure>
          )

          return (
            <div
              key={`split-${index}`}
              className={`detail-section__split detail-section__split--${layout}`}
            >
              {layout === 'image-text' ? (
                <>
                  {imageEl}
                  {textEl}
                </>
              ) : (
                <>
                  {textEl}
                  {imageEl}
                </>
              )}
            </div>
          )
        }

        return (
          <figure
            key={block.src}
            className={`detail-section__figure${block.fullBleed ? ' detail-section__figure--full-bleed' : ''}${block.scale && block.scale !== 1 ? ' detail-section__figure--scaled' : ''}`}
            style={
              block.scale && block.scale !== 1
                ? { width: `${block.scale * 100}%` }
                : undefined
            }
          >
            {block.zoom ? (
              <ZoomableImage src={block.src} alt={block.caption ?? ''} />
            ) : (
              isVideo(block.src) ? (
                <LoopVideo
                  src={block.src}
                  alt={block.caption ?? ''}
                  className="detail-section__image"
                />
              ) : (
                <img
                  loading="lazy"
                  src={block.src}
                  alt={block.caption ?? ''}
                  className="detail-section__image"
                />
              )
            )}
            {block.caption && (
              <figcaption className="detail-section__caption">
                {block.caption}
              </figcaption>
            )}
          </figure>
        )
      })}
      {section.timelineSteps && section.timelineSteps.length > 0 && (
        <div className="detail-timeline detail-timeline--inline">
          <ol className="detail-timeline__list">
            {section.timelineSteps.map((step, stepIndex) => (
              <TimelineStepRow
                key={step.title}
                step={step}
                index={stepIndex}
              />
            ))}
          </ol>
        </div>
      )}
    </section>
  )
}

export function DetailPage({
  backTo,
  backLabel,
  backState,
  eyebrow,
  title,
  subtitle,
  lead,
  meta,
  image,
  imageAlt = '',
  imageMotion,
  preview,
  previewNote,
  body = [],
  sections,
  timeline,
  timelineTitle = 'Flow',
  gallery,
  galleryTitle = 'Gallery',
  galleryLayout = 'scroll',
  galleryBlocks,
  darkBandFrom,
  darkBandAccent,
  epilogue,
  tags,
  externalLink,
  tryPrompt,
  children,
  afterGallery,
}: DetailPageProps) {
  const articleRef = useRef<HTMLElement>(null)
  const blocks = resolveGalleryBlocks(
    galleryBlocks,
    gallery,
    galleryTitle,
    galleryLayout,
  )
  const timelineBlocks = timeline ? groupTimeline(timeline) : []
  const usesPhotoGrid = blocks.some((block) => isPhotoGridLayout(block.layout))

  const darkIndex =
    darkBandFrom && sections
      ? sections.findIndex((section) => section.heading === darkBandFrom)
      : -1
  const hasDarkBand = darkIndex >= 0
  const lightSections =
    hasDarkBand && sections ? sections.slice(0, darkIndex) : sections
  const darkSections =
    hasDarkBand && sections ? sections.slice(darkIndex) : []

  const pageTimeline =
    timelineBlocks.length > 0 ? (
      <section className="detail-timeline">
        <h2 className="detail-timeline__title">{timelineTitle}</h2>
        <div className="detail-timeline__blocks">
          {timelineBlocks.map((block) => {
            if (block.type === 'loop') {
              return (
                <div
                  key={`loop-${block.steps[0].index}`}
                  className="detail-timeline__loop"
                >
                  <div className="detail-timeline__loop-header">
                    <span className="detail-timeline__loop-label">
                      Core loop
                    </span>
                    <span className="detail-timeline__loop-hint">
                      Repeats for each customer · 02–05
                    </span>
                  </div>
                  <ol className="detail-timeline__list detail-timeline__list--loop">
                    {block.steps.map(({ step, index }) => (
                      <TimelineStepRow
                        key={step.title}
                        step={step}
                        index={index}
                      />
                    ))}
                  </ol>
                </div>
              )
            }

            return (
              <ol key={block.step.title} className="detail-timeline__list">
                <TimelineStepRow step={block.step} index={block.index} />
              </ol>
            )
          })}
        </div>
      </section>
    ) : null

  const pageGallery = blocks.map((block, blockIndex) => (
    <GalleryBlockView
      key={`gallery-block-${blockIndex}`}
      layout={block.layout}
      title={block.title}
      images={block.images}
      blockIndex={blockIndex}
    />
  ))

  const pageEpilogue = epilogue ? (
    <section className="detail-epilogue">
      <h2 className="detail-epilogue__heading">{epilogue.heading}</h2>
      <div className="detail-epilogue__body">
        {epilogue.paragraphs.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>
      {epilogue.image && (
        <figure className="detail-epilogue__figure">
          <img
            src={epilogue.image}
            alt={epilogue.heading}
            className="detail-epilogue__image"
          />
        </figure>
      )}
    </section>
  ) : null

  const pageTags =
    tags && tags.length > 0 ? (
      <div className="detail__tags">
        {tags.map((tag) => (
          <span key={tag} className="detail__tag">
            {tag}
          </span>
        ))}
      </div>
    ) : null

  return (
    <article
      ref={articleRef}
      className={`detail${usesPhotoGrid ? ' detail--photo-grid' : ''}`}
    >
      <ReadingRail
        targetRef={articleRef}
        headingSelector=".detail-section__heading, .detail-timeline__title, .detail__gallery-title, .detail-epilogue__heading"
        back={{ to: backTo, label: backLabel, state: backState }}
        darkSelector=".detail__dark-band"
      />
      <div className="detail__inner">
        <Link to={backTo} state={backState} className="detail__back">
          ← {backLabel}
        </Link>

        <header className="detail__header">
          {eyebrow && <span className="detail__eyebrow">{eyebrow}</span>}
          <h1 className="detail__title">{title}</h1>
          {subtitle && <p className="detail__subtitle">{subtitle}</p>}
          {meta && meta.length > 0 && (
            <p className="detail__meta">{meta.join(' · ')}</p>
          )}
        </header>

        {lead && <p className="detail__lead">{lead}</p>}

        {externalLink && (
          <p
            className={`detail__external detail__external--early${externalLink.icon ? ' detail__external--icon' : ''}`}
          >
            <a
              href={externalLink.href}
              target="_blank"
              rel="noopener noreferrer"
            >
              {externalLink.icon && (
                <img
                  src={externalLink.icon}
                  alt=""
                  className="detail__external-icon"
                />
              )}
              {externalLink.label}
            </a>
          </p>
        )}

        {preview && (
          <figure className="detail__hero detail__hero--live">
            <iframe
              src={preview}
              title={`${title} live preview`}
              className="detail__hero-preview"
            />
          </figure>
        )}

        {preview && previewNote && (
          <p className="detail__hero-note">
            {previewNote.text}{' '}
            {previewNote.link && (
              <a href={previewNote.link.href} target="_blank" rel="noopener noreferrer">
                {previewNote.link.label}
                <span aria-hidden="true"> ↗</span>
              </a>
            )}
          </p>
        )}

        {!preview && image && (
          <figure className="detail__hero">
            {externalLink && isVideoHref(externalLink.href) ? (
              <HeroVideoLink
                href={externalLink.href}
                label={externalLink.label}
                image={image}
                motion={imageMotion}
              />
            ) : isVideo(image) ? (
              <LoopVideo src={image} alt={imageAlt} className="detail__hero-image" />
            ) : (
              <img src={image} alt={imageAlt} className="detail__hero-image" />
            )}
          </figure>
        )}

        {body.length > 0 && (
          <div className="detail__body">
            {body.map((block, index) => {
              if (typeof block === 'string') {
                return <p key={`body-text-${index}`}>{block}</p>
              }

              if (block.type === 'images') {
                return (
                  <div key={`body-images-${index}`} className="detail__body-row">
                    {block.images.map((item) => (
                      <figure key={item.src} className="detail__body-figure">
                        <img
                          src={item.src}
                          alt={item.caption ?? ''}
                          className="detail__body-image"
                        />
                        {item.caption && (
                          <figcaption className="detail-section__caption">
                            {item.caption}
                          </figcaption>
                        )}
                      </figure>
                    ))}
                  </div>
                )
              }

              if (block.type === 'image') {
                const scale = block.scale
                const scaled = scale != null && scale !== 1
                return (
                  <figure
                    key={`body-image-${index}`}
                    className={`detail__body-figure${scaled ? ' detail__body-figure--scaled' : ''}`}
                    style={scaled ? { width: `${scale * 100}%` } : undefined}
                  >
                    <img
                      src={block.src}
                      alt={block.caption ?? ''}
                      className="detail__body-image"
                    />
                    {block.caption && (
                      <figcaption className="detail-section__caption">
                        {block.caption}
                      </figcaption>
                    )}
                  </figure>
                )
              }

              if (block.type === 'embed') {
                return (
                  <div key={`body-embed-${index}`} className="detail__body-embed">
                    <iframe
                      src={block.src}
                      title={block.title ?? 'Embedded media'}
                      width="100%"
                      height={block.height ?? 152}
                      frameBorder={0}
                      allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                      loading="eager"
                      allowFullScreen
                      referrerPolicy="strict-origin-when-cross-origin"
                    />
                  </div>
                )
              }

              const layout = block.layout ?? 'text-image'
              const textEl = (
                <p className="detail-section__split-text">{block.text}</p>
              )
              const imageEl = (
                <figure className="detail-section__split-figure">
                  <img
                    src={block.image}
                    alt={block.caption ?? ''}
                    className="detail-section__split-image"
                  />
                  {block.caption && (
                    <figcaption className="detail-section__caption">
                      {block.caption}
                    </figcaption>
                  )}
                </figure>
              )

              return (
                <div
                  key={`body-split-${index}`}
                  className={`detail-section__split detail-section__split--${layout}`}
                >
                  {layout === 'image-text' ? (
                    <>
                      {imageEl}
                      {textEl}
                    </>
                  ) : (
                    <>
                      {textEl}
                      {imageEl}
                    </>
                  )}
                </div>
              )
            })}
          </div>
        )}

        {lightSections && lightSections.length > 0 && (
          <div className="detail__sections">
            {lightSections.map((section) => (
              <DetailSectionView key={section.heading} section={section} />
            ))}
          </div>
        )}

        {!hasDarkBand && (
          <>
            {pageTimeline}
            {children}
            {pageGallery}
            {afterGallery}
            {pageEpilogue}
            {pageTags}
          </>
        )}

        {tryPrompt && (
          <p className="detail__external detail__external--end">
            <a
              href={tryPrompt.href}
              target="_blank"
              rel="noopener noreferrer"
            >
              {tryPrompt.label}
            </a>
          </p>
        )}
      </div>

      {hasDarkBand && (
        <div
          className={`detail__dark-band${darkBandAccent ? ` detail__dark-band--${darkBandAccent}` : ''}`}
        >
          <div className="detail__dark-band-inner">
            {darkSections.length > 0 && (
              <div className="detail__sections">
                {darkSections.map((section) => (
                  <DetailSectionView
                    key={section.heading}
                    section={{ ...section, theme: 'dark' }}
                  />
                ))}
              </div>
            )}
            {pageTimeline}
            {children}
            {pageGallery}
            {afterGallery}
            {pageEpilogue}
            {pageTags}
          </div>
        </div>
      )}
    </article>
  )
}
