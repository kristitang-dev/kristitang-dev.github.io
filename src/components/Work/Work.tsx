import { Link } from 'react-router-dom'
import { featuredWork, type FeaturedSlot, type WorkItem } from '../../data/work'
import { returnLinkProps, useSpatialStore } from '../../store/spatialStore'
import './Work.css'

function WorkCard({ item, slot }: { item: WorkItem; slot: FeaturedSlot }) {
  return (
    <li className={`work-card work-card--${slot}`}>
      <article>
        <Link
          {...returnLinkProps(`/work/${item.id}`, { kind: 'section', section: 'work' })}
          className="work-card__media-link"
        >
          <div className="work-card__media">
            {/\.(mp4|webm)$/i.test(item.cardImage ?? item.image) ? (
              <video
                src={item.cardImage ?? item.image}
                className="work-card__image"
                style={{ objectPosition: item.cardPosition }}
                muted
                loop
                autoPlay
                playsInline
                aria-hidden="true"
              />
            ) : (
              <img
                src={item.cardImage ?? item.image}
                alt=""
                className="work-card__image"
                loading="lazy"
              />
            )}
          </div>
        </Link>

        <div className="work-card__body">
          <div className="work-card__meta">
            <span>{item.period}</span>
            <span aria-hidden="true">·</span>
            <span>{item.type}</span>
          </div>

          <h3 className="work-card__title">
            <Link {...returnLinkProps(`/work/${item.id}`, { kind: 'section', section: 'work' })}>
              {item.title}
            </Link>
          </h3>
          <p className="work-card__subtitle">{item.subtitle}</p>
          <p className="work-card__desc">{item.description}</p>

          <div className="work-card__tags">
            {item.tags.map((tag) => (
              <span key={tag} className="work-card__tag">
                {tag}
              </span>
            ))}
          </div>
        </div>
      </article>
    </li>
  )
}

export function Work() {
  return (
    <section id="work" className="work">
      <div className="work__inner">
        <div className="work__header">
          <div className="work__titles">
            <h2 className="work__title">Featured Work</h2>
            <p className="work__intro">
              Digital work across VR/MR, games, and assistive tech — where design meets computation.
            </p>
          </div>
        </div>

        <ul className="work__grid">
          {featuredWork.map(({ item, slot }) => (
            <WorkCard key={item.id} item={item} slot={slot} />
          ))}
        </ul>
        <button
          type="button"
          className="work__more"
          onClick={() => useSpatialStore.getState().setActiveOverlay('laptop')}
        >
          <span className="work__more-label">See more of my work</span>
          <span className="work__more-arrow" aria-hidden="true">
            →
          </span>
        </button>
      </div>
    </section>
  )
}
