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

/** 90s desktop: flat case, monitor on top with a blue screen, keyboard tray slot. */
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
  monitor.add(box(1.25, 0.86, 0.03, mat('#5aa9cc', { roughness: 0.4 }), 0, 0.37, 0.63)) // screen
  // a few "UI" bars on the screen
  const ui = mat('#d9f0f7', { roughness: 0.4 })
  ;[0.95, 0.78, 0.61].forEach((y, i) => monitor.add(box(i === 0 ? 0.8 : 0.6, 0.08, 0.02, ui, -0.1, y, 0.65)))
  g.add(monitor)

  // speakers
  g.add(box(0.32, 0.7, 0.4, ink, -1.35, 0, 0.45))
  g.add(box(0.32, 0.7, 0.4, ink, 1.35, 0, 0.45))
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
