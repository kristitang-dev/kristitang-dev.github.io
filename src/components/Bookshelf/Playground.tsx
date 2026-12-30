import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber'
import { ContactShadows, useGLTF } from '@react-three/drei'
import * as THREE from 'three'
import { useNavigate } from 'react-router-dom'
import { notebooks } from '../../data/bookshelf'
import type { CatalogEntry } from '../../data/entry'
import { returnLinkProps, useSpatialStore } from '../../store/spatialStore'
import {
  buildCassette,
  buildComputer,
  buildController,
  buildKeyboard,
  buildMetroCard,
  buildMouse,
  buildNotebook,
  buildSdCard,
  buildSketchbook,
  buildStationeryBox,
} from './playgroundModels'

/**
 * Coursework as a sandbox: a desk with a few low-poly things lying around (hand-built in
 * playgroundModels; the duck is a CC0 model). Everything can be
 * dragged. Five of them are ways in: the old PC (Creative Coding), the notebook (Ideation &
 * Prototyping), the SD card (the photo gallery) the sketchbook (50 Days of Sketches) and the stationery box (KT's Toolbox). Clicking one goes straight in (a drag only
 * moves it). Hovering one shows a small card saying where it leads, with its own Enter button.
 * The five ways in take turns breathing a faint ripple. On phones the desk becomes a list of cards, each with its own little model.
 */

type DoorId = 'creative-coding' | 'ideation-prototyping' | 'photographs' | 'daily-sketches' | 'toolbox'

type Thing = {
  id: string
  /** a CC0 model file in /models/playground (only the duck) */
  file?: string
  /** or a hand-built model from playgroundModels */
  build?: () => THREE.Object3D
  /** largest side, in scene units */
  size: number
  /** position on screen: x across, y down (nearer the viewer); converted to the floor below */
  at: [number, number]
  turn?: number
  /** lay it down (the model ships standing on its edge) */
  flat?: boolean
  /** this thing is a way in: hover/click shows that entry's preview card */
  door?: DoorId
}

const THINGS: Thing[] = [
  { id: 'computer', build: buildComputer, size: 3.1, at: [0, -0.6], turn: 0.1, door: 'creative-coding' },
  { id: 'notebook', build: buildNotebook, size: 1.7, at: [-3.9, -0.6], turn: 3.6, door: 'ideation-prototyping' },
  { id: 'sd-card', build: buildSdCard, size: 0.75, at: [1.7, 0.5], turn: 0.5, door: 'photographs' },
  { id: 'sketchbook', build: buildSketchbook, size: 1.5, at: [-2.6, 1.2], turn: 0.5, door: 'daily-sketches' },
  { id: 'stationery-box', build: buildStationeryBox, size: 1.1, at: [-3.7, 2.2], turn: 0.35, door: 'toolbox' },
  { id: 'cassette', build: buildCassette, size: 1.1, at: [3, 0.9], turn: -0.4 },
  { id: 'keyboard', build: buildKeyboard, size: 2.2, at: [0.2, 1.7], turn: 0.05 },
  { id: 'mouse', build: buildMouse, size: 0.6, at: [1.9, 1.9], turn: 0.3 },
  { id: 'metrocard', build: buildMetroCard, size: 0.9, at: [4.5, 2.2], turn: -0.35 },
  { id: 'controller', build: buildController, size: 1.1, at: [4.8, -0.6], turn: -0.3 },
  { id: 'duck', file: 'duck', size: 0.75, at: [-5, 1.4], turn: 2.2 },
]

type Door = {
  title: string
  text: string
  image?: string
  /** external link, internal route, or an action (the photo gallery overlay) */
  href?: string
  to?: string
  action?: () => void
}

const entryDoor = (entry: CatalogEntry | undefined): Door | undefined =>
  entry && {
    title: entry.courseLabel ?? entry.title,
    text: entry.description ?? '',
    image: entry.notebookCover,
    ...(entry.redirect && entry.link ? { href: entry.link } : { to: `/garden/${entry.id}` }),
  }

const DOORS: Partial<Record<DoorId, Door>> = {
  'creative-coding': entryDoor(notebooks.find((e) => e.id === 'creative-coding')),
  'ideation-prototyping': entryDoor(notebooks.find((e) => e.id === 'ideation-prototyping')),
  photographs: {
    title: 'Photographs',
    text: 'Cities, people and landscapes: what I see in the streets and out in nature.',
    image: '/images/citylife.jpg',
    action: () => useSpatialStore.getState().setActiveOverlay('camera'),
  },
  'daily-sketches': {
    title: '50 Days of Sketches',
    text: 'A small daily p5.js practice: one sketch a day, started December 2026.',
    image: '/images/50days.jpg',
    href: 'https://kristitang.com/50days_of_sketches/',
  },
  toolbox: {
    title: "KT's Toolbox",
    text: 'Small tools I built for the way I like to work: a halftone camera, a vinyl spiral, and more soon.',
    image: '/images/toolbox.jpg',
    href: 'https://kristitang.com/toolbox/',
  },
}

// The camera looks down the (1,1,1) diagonal, so on the floor "screen right" is (1,0,-1) and
// "screen down" is (1,0,1). Layout and drag limits are written in that screen space.
const BOUNDS = { x: 6, y: 2.6 }
const R = Math.SQRT1_2
const toFloor = (sx: number, sy: number): [number, number] => [(sx + sy) * R, (sy - sx) * R]
const toScreen = (x: number, z: number): [number, number] => [(x - z) * R, (x + z) * R]
const FLOOR = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0)

for (const thing of THINGS) if (thing.file) useGLTF.preload(`/models/playground/${thing.file}.glb`)

/** Scale to the wanted size and rest the model on the floor, centred on its own footprint. */
function fit(object: THREE.Object3D, size: number) {
  object.traverse((node) => {
    if ((node as THREE.Mesh).isMesh) node.castShadow = true
  })
  const box = new THREE.Box3().setFromObject(object)
  const dims = box.getSize(new THREE.Vector3())
  const scale = size / Math.max(dims.x, dims.y, dims.z)
  const centre = box.getCenter(new THREE.Vector3())
  const outer = new THREE.Group()
  object.position.sub(centre.setY(box.min.y))
  outer.add(object)
  outer.scale.setScalar(scale)
  return outer
}

function GltfThing(props: ThingProps & { file: string }) {
  const { scene } = useGLTF(`/models/playground/${props.file}.glb`)
  const { thing } = props
  const model = useMemo(() => {
    const copy = scene.clone(true)
    if (thing.flat) {
      // wrap so the lie-down rotation is baked in before measuring
      const holder = new THREE.Group()
      copy.rotation.x = -Math.PI / 2
      holder.add(copy)
      holder.updateMatrixWorld(true)
      return fit(holder, thing.size)
    }
    return fit(copy, thing.size)
  }, [scene, thing.size, thing.flat])
  return <Draggable {...props} model={model} />
}

function BuiltThing(props: ThingProps & { build: () => THREE.Object3D }) {
  const { build } = props
  const built = useMemo(() => {
    const object = build()
    return { object, model: fit(object, props.thing.size) }
  }, [build, props.thing.size])
  // Some things animate (the PC's screen): a builder can hang an `update(time)` on userData.
  useFrame(({ clock }) => built.object.userData.update?.(clock.elapsedTime))
  return <Draggable {...props} model={built.model} />
}

type ThingProps = {
  thing: Thing
  /** a door was clicked (not dragged) */
  onDoor: (door: DoorId) => void
  setHovered: (id: string | null) => void
  hovered: boolean
  /** show the "this opens" ripple */
  cue: boolean
}

function Draggable({ thing, onDoor, setHovered, hovered, cue, model }: ThingProps & { model: THREE.Object3D }) {
  const { gl } = useThree()
  const group = useRef<THREE.Group>(null)
  const lift = useRef(0)
  const drag = useRef<{ offset: THREE.Vector3; startX: number; startY: number; moved: boolean } | null>(null)

  useFrame((_, delta) => {
    const g = group.current
    if (!g) return
    const target = drag.current ? 0.45 : hovered ? 0.12 : 0
    lift.current = THREE.MathUtils.damp(lift.current, target, 12, delta)
    g.position.y = lift.current
  })

  const hit = new THREE.Vector3()
  const restCursor = thing.door ? 'pointer' : 'grab'

  const onPointerDown = (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation()
    const g = group.current
    if (!g || !event.ray.intersectPlane(FLOOR, hit)) return
    ;(event.target as Element).setPointerCapture(event.pointerId)
    drag.current = {
      offset: new THREE.Vector3(g.position.x - hit.x, 0, g.position.z - hit.z),
      startX: event.clientX,
      startY: event.clientY,
      moved: false,
    }
    gl.domElement.style.cursor = 'grabbing'
  }

  const onPointerMove = (event: ThreeEvent<PointerEvent>) => {
    const d = drag.current
    const g = group.current
    if (!d || !g) return
    event.stopPropagation()
    if (Math.hypot(event.clientX - d.startX, event.clientY - d.startY) > 4) d.moved = true
    if (!d.moved || !event.ray.intersectPlane(FLOOR, hit)) return
    const [sx, sy] = toScreen(hit.x + d.offset.x, hit.z + d.offset.z)
    const [x, z] = toFloor(
      THREE.MathUtils.clamp(sx, -BOUNDS.x, BOUNDS.x),
      THREE.MathUtils.clamp(sy, -BOUNDS.y, BOUNDS.y),
    )
    g.position.x = x
    g.position.z = z
  }

  const onPointerUp = (event: ThreeEvent<PointerEvent>) => {
    const d = drag.current
    drag.current = null
    ;(event.target as Element).releasePointerCapture?.(event.pointerId)
    gl.domElement.style.cursor = hovered ? restCursor : ''
    if (d && !d.moved && thing.door) onDoor(thing.door)
  }

  const [startX, startZ] = toFloor(thing.at[0], thing.at[1])

  return (
    <group ref={group} position={[startX, 0, startZ]} rotation={[0, thing.turn ?? 0, 0]}>
      <primitive
        object={model}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerOver={(event: ThreeEvent<PointerEvent>) => {
          event.stopPropagation()
          setHovered(thing.id)
          if (!drag.current) gl.domElement.style.cursor = restCursor
        }}
        onPointerOut={() => {
          setHovered(null)
          if (!drag.current) gl.domElement.style.cursor = ''
        }}
      />
      {cue && thing.door && !hovered && <Ripple radius={thing.size * 0.5} turn={DOOR_ORDER.indexOf(thing.id)} />}
    </group>
  )
}

const reducedMotion = () =>
  typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

const DOOR_ORDER = THINGS.filter((t) => t.door).map((t) => t.id)
const RIPPLE_SECONDS = 2.8

/**
 * A thin ring on the floor that slowly widens and fades: "this one does something". The ways in
 * take turns, one ripple at a time.
 */
function Ripple({ radius, turn }: { radius: number; turn: number }) {
  const mesh = useRef<THREE.Mesh>(null)
  const still = useMemo(reducedMotion, [])
  useFrame(({ clock }) => {
    const m = mesh.current
    if (!m) return
    const material = m.material as THREE.MeshBasicMaterial
    if (still) {
      material.opacity = 0.35
      return
    }
    const cycle = RIPPLE_SECONDS * DOOR_ORDER.length
    const local = (((clock.elapsedTime - turn * RIPPLE_SECONDS) % cycle) + cycle) % cycle
    if (local > RIPPLE_SECONDS) {
      material.opacity = 0
      return
    }
    const t = local / RIPPLE_SECONDS
    m.scale.setScalar(0.85 + t * 0.45)
    material.opacity = 0.5 * (1 - t) * Math.min(1, t * 6)
  })
  return (
    <mesh ref={mesh} rotation-x={-Math.PI / 2} position-y={0.01}>
      <ringGeometry args={[radius * 0.94, radius, 48]} />
      <meshBasicMaterial color="#c8463c" transparent opacity={0} depthWrite={false} />
    </mesh>
  )
}

/** Fit the desk to the canvas width with an isometric-ish orthographic view. */
function Rig() {
  const { camera, size } = useThree()
  useEffect(() => {
    const cam = camera as THREE.OrthographicCamera
    // phones: crop the empty margins so the things stay a usable size
    cam.zoom = Math.min(size.width / (size.width < 600 ? 12 : 14), size.height / 7)
    cam.position.set(9, 9, 9)
    cam.lookAt(0, 0, 0)
    cam.updateProjectionMatrix()
  }, [camera, size])
  return null
}

export function Playground() {
  const navigate = useNavigate()
  const host = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)
  const [hovered, setHovered] = useState<string | null>(null)
  // The preview card: shown while a door (or the card) is hovered.
  const [overCard, setOverCard] = useState(false)
  const [lingering, setLingering] = useState<DoorId | null>(null)
  const hoveredDoor = THINGS.find((t) => t.id === hovered)?.door ?? null
  const [shownDoor, setShownDoor] = useState<DoorId>('creative-coding')
  const active = hoveredDoor ?? (overCard || lingering ? shownDoor : null)
  const peek = active !== null

  // Keep the last card's content while it fades out.
  useEffect(() => {
    if (active) setShownDoor(active)
  }, [active])

  // Only start the 3D desk once it scrolls near the screen, so the hero keeps the GPU to itself.
  useEffect(() => {
    const node = host.current
    if (!node) return
    const io = new IntersectionObserver(([entry]) => entry.isIntersecting && setVisible(true), {
      rootMargin: '300px',
    })
    io.observe(node)
    return () => io.disconnect()
  }, [])

  // A short grace period after leaving a door, so the pointer can travel to the card.
  useEffect(() => {
    if (hoveredDoor) {
      setLingering(hoveredDoor)
      return
    }
    const timer = window.setTimeout(() => setLingering(null), 350)
    return () => window.clearTimeout(timer)
  }, [hoveredDoor])

  const close = () => {
    setOverCard(false)
    setLingering(null)
  }

  /** Go through a door: an outside site in a new tab, a page of this site, or an overlay. */
  const enter = (id: DoorId) => {
    const target = DOORS[id]
    if (!target) return
    close()
    if (target.href) {
      window.open(target.href, '_blank', 'noopener,noreferrer')
    } else if (target.to) {
      const link = returnLinkProps(target.to, { kind: 'section', section: 'bookshelf' })
      link.onClick()
      navigate(link.to, { state: link.state })
    } else {
      target.action?.()
    }
  }

  const door = DOORS[shownDoor]
  const internalLink = door?.to ? returnLinkProps(door.to, { kind: 'section', section: 'bookshelf' }) : null

  return (
    <div ref={host} className="playground">
      {visible && (
        <Canvas
          className="playground__canvas"
          orthographic
          shadows
          dpr={[1, 1.6]}
          camera={{ position: [9, 9, 9], near: 0.1, far: 100 }}
          gl={{ alpha: true, antialias: true }}
        >
          <Rig />
          <ambientLight intensity={1.6} />
          <directionalLight
            position={[4, 9, 3]}
            intensity={1.8}
            castShadow
            shadow-mapSize={[1024, 1024]}
          />
          <Suspense fallback={null}>
            {THINGS.map((thing) => {
              const props: ThingProps = {
                thing,
                onDoor: enter,
                hovered: hovered === thing.id,
                setHovered,
                cue: true,
              }
              return thing.file ? (
                <GltfThing key={thing.id} {...props} file={thing.file} />
              ) : thing.build ? (
                <BuiltThing key={thing.id} {...props} build={thing.build} />
              ) : null
            })}
          </Suspense>
          <ContactShadows position={[0, 0.001, 0]} scale={16} far={3} blur={2.4} opacity={0.32} />
        </Canvas>
      )}

      {door && (
        <aside
          className={`playground__peek${peek ? ' is-shown' : ''}`}
          aria-label="Where this leads"
          inert={!peek}
          onPointerEnter={() => setOverCard(true)}
          onPointerLeave={() => setOverCard(false)}
        >
          {door.image && <img className="playground__peek-image" src={door.image} alt="" loading="lazy" />}
          <p className="playground__peek-title">{door.title}</p>
          <p className="playground__peek-text">{door.text}</p>
          <div className="playground__peek-actions">
            {door.href ? (
              <a href={door.href} target="_blank" rel="noopener noreferrer" className="playground__peek-enter">
                Enter <span aria-hidden="true">↗</span>
              </a>
            ) : internalLink ? (
              <a
                href={`#${internalLink.to}`}
                className="playground__peek-enter"
                onClick={(event) => {
                  event.preventDefault()
                  internalLink.onClick()
                  navigate(internalLink.to, { state: internalLink.state })
                }}
              >
                Enter <span aria-hidden="true">→</span>
              </a>
            ) : (
              <button
                type="button"
                className="playground__peek-enter"
                onClick={() => {
                  close()
                  door.action?.()
                }}
              >
                Enter <span aria-hidden="true">→</span>
              </button>
            )}
          </div>
        </aside>
      )}

      <p className="playground__hint">
        <span aria-hidden="true">↖</span> <i>drag things around · click to open</i>
      </p>
      {/* Keyboard route to the same places, shown only when tabbed to */}
      <div className="playground__skip">
        {DOORS['creative-coding']?.href && (
          <a href={DOORS['creative-coding'].href} target="_blank" rel="noopener noreferrer">
            Creative Coding ↗
          </a>
        )}
        <a href="#/garden/ideation-prototyping">Ideation &amp; Prototyping →</a>
        <a href="https://kristitang.com/50days_of_sketches/" target="_blank" rel="noopener noreferrer">
          50 Days of Sketches ↗
        </a>
        <a href="https://kristitang.com/toolbox/" target="_blank" rel="noopener noreferrer">
          KT&apos;s Toolbox ↗
        </a>
        <button type="button" onClick={() => useSpatialStore.getState().setActiveOverlay('camera')}>
          Photographs →
        </button>
      </div>
    </div>
  )
}
