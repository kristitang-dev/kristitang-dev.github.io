import { Playground } from './Playground'
import './Bookshelf.css'

/**
 * The desk under About: coursework and photographs live on it as objects (PC, notebook, SD card).
 * The id stays "bookshelf" so existing scroll and back links keep landing here.
 */
export function Bookshelf() {
  return (
    <section id="bookshelf" className="shelf" aria-labelledby="bookshelf-title">
      <div className="shelf__inner">
        <h3 id="bookshelf-title" className="visually-hidden">
          Playground
        </h3>
        <Playground />
      </div>
    </section>
  )
}
