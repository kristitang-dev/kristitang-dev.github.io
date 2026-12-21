import { useState } from 'react'
import type { GalleryCard } from './galleryItems'
import { useSpatialStore } from '../../store/spatialStore'

/** Devices with a real hover (mouse, trackpad): hover previews, click opens. */
const canHover = () => window.matchMedia('(hover: hover) and (pointer: fine)').matches

export function ProjectTile({ item, onOpen }: { item: GalleryCard; onOpen?: (to: string) => void }) {
  const selected = useSpatialStore((state) => state.activeProjectId === item.id)
  const setActiveProject = useSpatialStore((state) => state.setActiveProject)
  const [playing, setPlaying] = useState(false)
  const showMotion = Boolean(item.motion && (playing || selected))

  const preview = () => {
    if (canHover()) setActiveProject(item.id)
  }

  const choose = (event: { stopPropagation: () => void }) => {
    event.stopPropagation()
    if (onOpen && canHover()) {
      onOpen(item.to)
      return
    }
    // Touch: the first tap shows this project in the details card (which stays put); a second
    // tap on the same tile, or the card's button, opens the project.
    if (selected && onOpen) onOpen(item.to)
    else setActiveProject(item.id)
  }

  return (
    <div className={`disco-tile${item.quiet ? ' disco-tile--quiet' : ''}`}>
      <button
        type="button"
        className={`disco-card${item.quiet ? ' disco-card--quiet' : ''}${selected ? ' is-active' : ''}`}
        aria-pressed={selected}
        aria-label={item.title}
        data-project-id={item.id}
        onPointerEnter={() => {
          preview()
          if (item.motion) setPlaying(true)
        }}
        onPointerLeave={() => setPlaying(false)}
        onFocus={() => item.motion && setPlaying(true)}
        onBlur={() => setPlaying(false)}
        onClick={choose}
      >
        {item.preview ? (
          <iframe
            className="disco-card__preview"
            src={item.preview}
            title=""
            tabIndex={-1}
            loading="lazy"
          />
        ) : (
          <>
            {/\.(mp4|webm)$/i.test(item.image ?? '') ? (
              <video src={item.image} muted loop autoPlay playsInline aria-hidden="true" />
            ) : (
              <img className={item.contain ? 'is-contain' : undefined} src={item.image} alt="" draggable={false} />
            )}
            {item.motion && showMotion && (
              <img className="disco-card__motion" src={item.motion} alt="" draggable={false} />
            )}
          </>
        )}
      </button>
      <div className="disco-tile__meta" onClick={choose} onPointerEnter={preview}>
        <p className="disco-tile__title">{item.title}</p>
        {(item.previewTags ?? item.tags).length > 0 && (
          <ul className="disco-tile__tags">
            {(item.previewTags ?? item.tags).map((tag) => (
              <li key={tag}>{tag}</li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
