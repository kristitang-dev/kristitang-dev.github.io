import { site } from '../../data/site'
import './HeroContent.css'

/** Text and the spacer that reserves room for the 3D scene. */
export function HeroContent() {
  return (
    <div className="hero-content">
      <div className="hero-content__left">
        <div className="hero-copy">
          <h1 className="hero-copy__name">{site.name}</h1>
          <p className="hero-copy__tagline">
            is a <em>creative technologist and interaction designer</em> who uses design,
            computation, and play to investigate how people see, feel, and connect.
          </p>
        </div>
      </div>

      {/* Spacer keeps the same split layout while the real scene sits in an overlay layer */}
      <div className="hero-content__right" aria-hidden="true">
        <div className="hero-scene hero-scene--spacer" />
      </div>
    </div>
  )
}
