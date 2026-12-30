import * as THREE from 'three'

/**
 * Hand-built low-poly desk things for the Playground (boxes, cylinders, a capsule), so nothing
 * on the desk needs a third-party licence. Each builder faces +z ("front") and sits on y = 0;
 * the Playground scales them to size.
 */

const mat = (color: string, extra: Partial<THREE.MeshStandardMaterialParameters> = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness: 0.75, flatShading: true, ...extra })

function box(w: number, h: number, d: number, material: THREE.Material, x = 0, y = 0, z = 0) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material)
  mesh.position.set(x, y + h / 2, z)
  return mesh
}

const BEIGE = '#d8cdb0'
const BEIGE_DARK = '#b9ad8e'
const INK = '#2b2b30'
const OFF_WHITE = '#ecebe6'

/** Round parts (cylinders) with their axis along z, so they face the front. */
function disc(r: number, depth: number, material: THREE.Material, x: number, y: number, z: number) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r, r, depth, 28), material)
  mesh.rotation.x = Math.PI / 2
  mesh.position.set(x, y, z)
  return mesh
}

const smooth = (color: string, extra: Partial<THREE.MeshStandardMaterialParameters> = {}) =>
  mat(color, { flatShading: false, ...extra })

/**
 * A small desktop speaker: a cabinet on a plinth with a lighter front panel, a woofer (surround,
 * cone, dust cap), a tweeter, a volume knob, a power light and a bass-port slot.
 */
function buildSpeaker() {
  const g = new THREE.Group()
  const cabinet = mat('#26262b')
  const panel = mat('#34343c')
  const trim = smooth('#4a4a54', { roughness: 0.6 })
  const cone = smooth('#141417', { roughness: 0.9 })

  g.add(box(0.38, 0.05, 0.46, mat('#18181b'))) // plinth
  g.add(box(0.34, 0.74, 0.4, cabinet, 0, 0.05, 0)) // cabinet
  g.add(box(0.37, 0.03, 0.43, panel, 0, 0.79, 0)) // top cap
  g.add(box(0.3, 0.66, 0.02, panel, 0, 0.1, 0.205)) // front panel

  // tweeter: dome in a ring, near the top
  g.add(disc(0.056, 0.02, trim, 0, 0.64, 0.222))
  g.add(disc(0.038, 0.026, cone, 0, 0.64, 0.226))
  g.add(disc(0.014, 0.03, trim, 0, 0.64, 0.23))

  // woofer: surround, cone, dust cap
  g.add(disc(0.125, 0.022, trim, 0, 0.35, 0.222))
  g.add(disc(0.1, 0.03, cone, 0, 0.35, 0.226))
  g.add(disc(0.062, 0.034, mat('#1d1d21', { flatShading: false }), 0, 0.35, 0.23))
  g.add(disc(0.026, 0.04, trim, 0, 0.35, 0.234))

  // bass port, volume knob and power light along the bottom
  g.add(box(0.16, 0.025, 0.02, mat('#0d0d0f'), 0, 0.13, 0.217))
  g.add(disc(0.03, 0.03, trim, -0.09, 0.2, 0.226))
  g.add(box(0.016, 0.03, 0.01, mat('#d8d8d2'), -0.09, 0.2, 0.243)) // knob tick
  g.add(disc(0.012, 0.014, new THREE.MeshBasicMaterial({ color: '#7fe08a' }), 0.09, 0.2, 0.222))
  return g
}

/** True when the visitor asked for less motion: the screen then holds one finished frame. */
const calm = () => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

/**
 * The monitor's screen: a tiny creative-coding window. Code types itself out line by line on the
 * left while a sketch of bobbing dots plays on the right, then it starts over. Everything is
 * drawn big and bold, because the screen is only a few dozen pixels wide on the page.
 */
function makeScreen() {
  const W = 320
  const H = 220
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')!
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace

  const PINK = '#ff8fb1'
  const GOLD = '#ffd86b'
  const MINT = '#7fe0a8'
  const SKY = '#7fc8ff'
  const PAPER = '#e9eef5'
  // one array per line: [indent, [colour, length], ...]
  const CODE: [number, ...[string, number][]][] = [
    [0, [PINK, 34], [PAPER, 52]],
    [1, [SKY, 52], [GOLD, 28]],
    [1, [MINT, 28], [PAPER, 64]],
    [2, [GOLD, 44], [SKY, 24]],
    [1, [PAPER, 40], [PINK, 36]],
    [0, [MINT, 22]],
  ]
  const BAR = 1.7 // px per unit of bar length
  const TOTAL = CODE.reduce((n, [, ...segs]) => n + segs.reduce((m, [, len]) => m + len, 0), 0)
  const DOTS = ['#ff8fb1', '#ffd86b', '#7fe0a8', '#7fc8ff']

  const roundRect = (x: number, y: number, w: number, h: number, r: number) => {
    ctx.beginPath()
    ctx.roundRect(x, y, w, h, r)
    ctx.fill()
  }

  function draw(t: number) {
    // desktop
    const sky = ctx.createLinearGradient(0, 0, 0, H)
    sky.addColorStop(0, '#56a6d1')
    sky.addColorStop(1, '#3f86b8')
    ctx.fillStyle = sky
    ctx.fillRect(0, 0, W, H)

    // window with a title bar
    ctx.fillStyle = '#1d2230'
    ctx.fillRect(10, 10, 300, 178)
    ctx.fillStyle = '#2f4f9d'
    ctx.fillRect(10, 10, 300, 24)
    ctx.fillStyle = '#e9eef5'
    roundRect(20, 18, 70, 8, 3) // title
    ;[0, 1, 2].forEach((i) => {
      ctx.fillStyle = i === 2 ? '#e8604c' : '#c9d3ea'
      ctx.fillRect(268 + i * 14, 16, 10, 10)
    })

    // code, typed out: a cycle is typing, then a pause, then a restart
    const cycle = 9
    const phase = calm() ? 1 : (t % cycle) / cycle
    const typed = Math.min(1, phase / 0.7) * TOTAL
    let left = typed
    let caretX = 24
    let caretY = 48
    typing: for (let row = 0; row < CODE.length; row++) {
      if (left <= 0) break
      const [indent, ...segs] = CODE[row]
      let x = 24 + indent * 14
      const y = 48 + row * 22
      caretX = x
      caretY = y
      for (const [color, len] of segs) {
        if (left <= 0) break typing
        const used = Math.min(len, left)
        ctx.fillStyle = color
        roundRect(x, y, used * BAR, 10, 3)
        x += used * BAR + 6
        left -= used
        caretX = x
        if (used < len) break typing
      }
    }
    // blinking caret
    if (calm() || Math.floor(t * 2.4) % 2 === 0) {
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(caretX, caretY - 3, 8, 16)
    }

    // the sketch: a panel of dots riding a wave
    ctx.fillStyle = '#0e121b'
    ctx.fillRect(198, 44, 100, 134)
    DOTS.forEach((color, i) => {
      for (let k = 0; k < 5; k++) {
        const x = 210 + k * 19
        const y = 64 + i * 26 + Math.sin(t * 2.2 + k * 0.7 + i * 0.9) * 9
        ctx.fillStyle = color
        ctx.beginPath()
        ctx.arc(x, y, 6, 0, Math.PI * 2)
        ctx.fill()
      }
    })

    // taskbar: a start button and a clock
    ctx.fillStyle = '#cfcab9'
    ctx.fillRect(0, 196, W, 24)
    ctx.fillStyle = '#6fbf5f'
    roundRect(6, 199, 52, 18, 4)
    ctx.fillStyle = '#e9eef5'
    roundRect(14, 205, 30, 6, 2)
    ctx.fillStyle = '#9d9887'
    roundRect(266, 201, 46, 14, 3)

    // faint scanlines and a soft vignette make it read as glass
    ctx.fillStyle = 'rgba(0,0,0,0.07)'
    for (let y = 0; y < H; y += 4) ctx.fillRect(0, y, W, 2)
    const vig = ctx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, W * 0.65)
    vig.addColorStop(0, 'rgba(0,0,0,0)')
    vig.addColorStop(1, 'rgba(0,0,0,0.28)')
    ctx.fillStyle = vig
    ctx.fillRect(0, 0, W, H)
    texture.needsUpdate = true
  }

  draw(0)
  let last = -1
  return {
    texture,
    // called every frame with the clock; redraws about 12 times a second
    update(t: number) {
      if (calm() || t - last < 1 / 12) return
      last = t
      draw(t)
    },
  }
}

/** 90s desktop: flat case, a monitor with a live screen on top, and a speaker either side. */
export function buildComputer() {
  const g = new THREE.Group()
  const beige = mat(BEIGE)
  const shade = mat(BEIGE_DARK)
  const ink = mat(INK)

  // case
  g.add(box(2.2, 0.55, 1.8, beige))
  g.add(box(0.7, 0.05, 0.02, ink, -0.55, 0.3, 0.91)) // floppy slot
  g.add(box(0.12, 0.08, 0.02, mat('#7fbf6a'), 0.85, 0.22, 0.91)) // power light
  g.add(box(2.24, 0.04, 1.84, shade, 0, 0.55, 0)) // seam

  // monitor
  const monitor = new THREE.Group()
  monitor.position.set(0, 0.59, -0.1)
  monitor.add(box(0.9, 0.12, 0.8, shade)) // neck
  monitor.add(box(1.75, 1.35, 1.3, beige, 0, 0.12, -0.05)) // body
  monitor.add(box(1.25, 1.05, 0.5, beige, 0, 0.28, -0.85)) // CRT back
  monitor.add(box(1.4, 1.0, 0.03, ink, 0, 0.3, 0.61)) // bezel
  monitor.add(box(1.25, 0.86, 0.03, mat('#5aa9cc', { roughness: 0.4 }), 0, 0.37, 0.63)) // screen backing

  // the live screen, just in front of the backing
  const screen = makeScreen()
  const glass = new THREE.Mesh(
    new THREE.PlaneGeometry(1.25, 0.86),
    new THREE.MeshBasicMaterial({ map: screen.texture, toneMapped: false }),
  )
  glass.position.set(0, 0.8, 0.647)
  monitor.add(glass)
  monitor.add(box(0.07, 0.03, 0.02, new THREE.MeshBasicMaterial({ color: '#7fe08a' }), 0.5, 0.325, 0.628)) // power LED
  g.add(monitor)
  g.userData.update = screen.update

  // speakers, turned in a little toward the screen
  const left = buildSpeaker()
  left.position.set(-1.38, 0, 0.45)
  left.rotation.y = 0.22
  const right = buildSpeaker()
  right.position.set(1.38, 0, 0.45)
  right.rotation.y = -0.22
  g.add(left, right)
  return g
}

/** Flat keyboard with a grid of raised keys and a long space bar. */
export function buildKeyboard() {
  const g = new THREE.Group()
  g.add(box(2.4, 0.12, 0.85, mat(OFF_WHITE)))
  const key = mat('#d6d5cf')
  const cols = 14
  const rows = 4
  const kw = 0.13
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      g.add(box(kw, 0.05, kw, key, -1.05 + c * 0.162, 0.12, -0.3 + r * 0.16))
    }
  }
  g.add(box(0.9, 0.05, kw, key, 0, 0.12, 0.34)) // space bar
  return g
}

/** Rounded mouse: a squashed capsule with a split line and a scroll wheel. */
export function buildMouse() {
  const g = new THREE.Group()
  const shell = new THREE.Mesh(new THREE.CapsuleGeometry(0.28, 0.32, 4, 10), mat(OFF_WHITE))
  shell.rotation.x = Math.PI / 2
  shell.scale.set(1, 1, 0.55)
  shell.position.y = 0.16
  g.add(shell)
  g.add(box(0.015, 0.02, 0.32, mat('#c4c3bd'), 0, 0.3, -0.18))
  const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.05, 10), mat(INK))
  wheel.rotation.z = Math.PI / 2
  wheel.position.set(0, 0.31, -0.2)
  g.add(wheel)
  return g
}

/** A small stack of 3.5" floppy disks, each with a shutter and a label. */
export function buildFloppies() {
  const g = new THREE.Group()
  const colors = ['#2f2f35', '#34528a', '#d14b3c']
  colors.forEach((color, i) => {
    const disk = new THREE.Group()
    disk.add(box(0.9, 0.04, 0.94, mat(color)))
    disk.add(box(0.42, 0.012, 0.3, mat('#c8cbd2', { metalness: 0.5, roughness: 0.35 }), 0.05, 0.04, -0.3))
    disk.add(box(0.62, 0.012, 0.36, mat('#f6f4ee'), 0, 0.04, 0.24))
    disk.position.y = i * 0.05
    disk.rotation.y = (i - 1) * 0.22
    g.add(disk)
  })
  return g
}

/** Audio cassette lying flat: black shell, cream label, two reels through the window. */
export function buildCassette() {
  const g = new THREE.Group()
  g.add(box(1.0, 0.1, 0.64, mat(INK)))
  g.add(box(0.84, 0.01, 0.4, mat('#efe7d2'), 0, 0.1, -0.04))
  g.add(box(0.5, 0.012, 0.16, mat('#1b1b1f'), 0, 0.1, -0.04)) // window
  const reel = mat('#f4f4f2')
  ;[-0.15, 0.15].forEach((x) => {
    const r = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.02, 10), reel)
    r.position.set(x, 0.115, -0.04)
    g.add(r)
  })
  g.add(box(0.5, 0.012, 0.08, mat('#3a3a40'), 0, 0.1, 0.27)) // tape-head edge
  return g
}

/** Game controller: body with two grips, two sticks and four coloured buttons. */
export function buildController() {
  const g = new THREE.Group()
  const shell = mat('#f2f2f0')
  g.add(box(0.9, 0.22, 0.5, shell, 0, 0, -0.02))
  ;[-0.42, 0.42].forEach((x) => {
    const grip = new THREE.Mesh(new THREE.SphereGeometry(0.26, 10, 8), shell)
    grip.scale.set(1, 0.5, 1.2)
    grip.position.set(x, 0.11, 0.1)
    g.add(grip)
  })
  const stick = mat('#3a3a40')
  ;[
    [-0.3, -0.05],
    [0.14, 0.14],
  ].forEach(([x, z]) => {
    const s = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.08, 10), stick)
    s.position.set(x, 0.26, z)
    g.add(s)
  })
  ;[
    ['#5cb85c', 0.36, 0.06],
    ['#d9534f', 0.44, -0.02],
    ['#4a7fd6', 0.28, -0.02],
    ['#e8c547', 0.36, -0.1],
  ].forEach(([color, x, z]) => {
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), mat(color as string))
    b.position.set(x as number, 0.24, z as number)
    g.add(b)
  })
  return g
}

/** The site's blue spiral notebook, matching the notebook covers elsewhere. */
export function buildNotebook() {
  const book = new THREE.Group()
  const w = 1.1
  const d = 1.5
  const cover = mat('#34528a', { roughness: 0.8, flatShading: false })
  const metal = mat('#b9bcc4', { metalness: 0.6, roughness: 0.35, flatShading: false })

  book.add(box(w, 0.025, d, cover))
  book.add(box(w - 0.06, 0.1, d - 0.06, mat('#f7f5ef'), 0.02, 0.025))
  book.add(box(w, 0.025, d, cover, 0, 0.125))
  book.add(box(w * 0.62, 0.006, d * 0.2, mat('#fdfcf8'), 0.06, 0.15, -d * 0.22))

  const ring = new THREE.TorusGeometry(0.075, 0.012, 6, 14)
  for (let i = 0; i < 9; i++) {
    const loop = new THREE.Mesh(ring, metal)
    loop.rotation.x = Math.PI / 2
    loop.rotation.y = Math.PI / 2
    loop.position.set(-w / 2, 0.075, -d / 2 + 0.12 + i * ((d - 0.24) / 8))
    book.add(loop)
  }
  return book
}

/** SD card: dark body with a notched corner, white label and gold contacts. */
export function buildSdCard() {
  const g = new THREE.Group()
  const w = 0.64
  const d = 0.84
  const notch = 0.16
  const shape = new THREE.Shape()
  shape.moveTo(-w / 2, -d / 2)
  shape.lineTo(w / 2, -d / 2)
  shape.lineTo(w / 2, d / 2 - notch)
  shape.lineTo(w / 2 - notch, d / 2)
  shape.lineTo(-w / 2, d / 2)
  shape.closePath()
  const body = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: 0.05, bevelEnabled: false }), mat('#2b3a5c'))
  body.rotation.x = -Math.PI / 2
  g.add(body)
  g.add(box(0.5, 0.008, 0.44, mat('#f6f4ee'), -0.02, 0.05, 0.08))
  g.add(box(0.22, 0.006, 0.06, mat('#d63b3b'), -0.1, 0.058, 0.2))
  const gold = mat('#d8b65a', { metalness: 0.7, roughness: 0.3 })
  for (let i = 0; i < 6; i++) g.add(box(0.05, 0.006, 0.12, gold, -0.22 + i * 0.085, 0.05, -0.32))
  return g
}

/** Face art for the MetroCard: golden-yellow card, blue wordmark, the swipe arrow and fine print. */
function metroCardFace() {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 324
  const c = canvas.getContext('2d')!
  c.fillStyle = '#f5c518'
  c.fillRect(0, 0, 512, 324)
  // a slightly deeper band along the bottom, as on the real card
  c.fillStyle = '#e8b40f'
  c.fillRect(0, 238, 512, 86)
  c.fillStyle = '#1d3f91'
  c.font = 'italic 700 74px Helvetica, Arial, sans-serif'
  c.textBaseline = 'alphabetic'
  c.fillText('MetroCard', 34, 128)
  // the swipe arrow
  c.beginPath()
  c.moveTo(40, 190)
  c.lineTo(300, 190)
  c.lineTo(300, 172)
  c.lineTo(340, 200)
  c.lineTo(300, 228)
  c.lineTo(300, 210)
  c.lineTo(40, 210)
  c.closePath()
  c.fill()
  c.font = '600 22px Helvetica, Arial, sans-serif'
  c.fillText('INSERT THIS WAY / THIS SIDE FACING YOU', 34, 288)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 4
  return texture
}

/** A New York MetroCard lying flat: thin yellow card with the wordmark and swipe arrow. */
export function buildMetroCard() {
  const g = new THREE.Group()
  const w = 0.856
  const d = 0.54
  const t = 0.012
  g.add(box(w, t, d, mat('#e8b40f', { flatShading: false })))
  const face = new THREE.Mesh(
    new THREE.PlaneGeometry(w, d),
    new THREE.MeshStandardMaterial({ map: metroCardFace(), roughness: 0.6 }),
  )
  face.rotation.x = -Math.PI / 2
  face.position.y = t + 0.001
  g.add(face)
  return g
}

/** Sketchbook: red cover with a paper label, a few pages, and a pencil lying across it. */
export function buildSketchbook() {
  const g = new THREE.Group()
  const w = 1.2
  const d = 0.9
  const cover = mat('#c23a32', { roughness: 0.85, flatShading: false })
  g.add(box(w, 0.025, d, cover))
  g.add(box(w - 0.05, 0.08, d - 0.05, mat('#f7f5ef'), 0.015, 0.025))
  g.add(box(w, 0.025, d, cover, 0, 0.105))
  g.add(box(0.072, 0.136, d + 0.008, mat('#8f2620'), -w / 2 + 0.03, -0.003)) // spine, a touch bigger so no faces share a plane
  g.add(box(w * 0.5, 0.005, d * 0.26, mat('#f4efe2'), 0.1, 0.131, -d * 0.18)) // label
  g.add(box(w * 0.3, 0.006, 0.015, mat('#9a948a'), 0.1, 0.136, -d * 0.18)) // a ruled line

  // pencil: hexagonal body, sharpened wood, graphite tip, pink eraser
  const pencil = new THREE.Group()
  const len = 1.0
  const r = 0.028
  const body = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 6), mat('#e7b52f'))
  const wood = new THREE.Mesh(new THREE.ConeGeometry(r, 0.12, 6), mat('#e6c9a0'))
  wood.position.y = len / 2 + 0.06
  const lead = new THREE.Mesh(new THREE.ConeGeometry(0.011, 0.04, 6), mat(INK))
  lead.position.y = len / 2 + 0.14
  const ferrule = new THREE.Mesh(new THREE.CylinderGeometry(r + 0.002, r + 0.002, 0.06, 12), mat('#b9bcc4', { metalness: 0.6 }))
  ferrule.position.y = -len / 2 - 0.03
  const eraser = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.05, 12), mat('#e58f9a'))
  eraser.position.y = -len / 2 - 0.085
  pencil.add(body, wood, lead, ferrule, eraser)
  pencil.rotation.z = Math.PI / 2
  pencil.rotation.y = 0.5
  pencil.position.set(0.05, 0.16, 0.14)
  g.add(pencil)
  return g
}

/** Stationery box: an open slate-blue tray holding a few pens, a pencil and a ruler. */
export function buildStationeryBox() {
  const g = new THREE.Group()
  const w = 1.0
  const d = 0.5
  const h = 0.2
  const t = 0.03
  const shell = mat('#3f6f86', { flatShading: false })
  g.add(box(w, t, d, shell)) // floor
  g.add(box(w, h, t, shell, 0, 0, d / 2 - t / 2)) // front
  g.add(box(w, h, t, shell, 0, 0, -d / 2 + t / 2)) // back
  g.add(box(t, h, d - 2 * t, shell, -w / 2 + t / 2, 0, 0)) // left
  g.add(box(t, h, d - 2 * t, shell, w / 2 - t / 2, 0, 0)) // right
  g.add(box(w * 0.3, 0.004, 0.012, mat('#ecebe6'), 0, h * 0.6, d / 2 + 0.001)) // a label stripe on the front

  // things lying inside: pens and a pencil in different colours, a short ruler
  const stick = (len: number, r: number, color: string, x: number, y: number, z: number, ry: number) => {
    const s = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 8), mat(color))
    s.rotation.z = Math.PI / 2
    s.rotation.y = ry
    s.position.set(x, y, z)
    return s
  }
  g.add(box(w * 0.82, 0.012, 0.07, mat('#e9dfb8'), 0, t, 0.02)) // ruler
  g.add(stick(0.7, 0.022, '#c23a32', -0.02, t + 0.05, -0.08, 0.06))
  g.add(stick(0.64, 0.02, '#e7b52f', 0.06, t + 0.055, 0.12, -0.08))
  g.add(stick(0.58, 0.02, '#2b2b30', -0.1, t + 0.1, 0.0, 0.14))
  return g
}
