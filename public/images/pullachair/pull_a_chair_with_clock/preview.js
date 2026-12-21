/*
 * Room preview: see the projection on a 3D model of the room, no projector needed.
 *
 *   r   room preview on/off      (or open projection.html?room)
 *   d   mouse demo on/off: chair A stays put, chair B follows the mouse
 *   b   in the demo: bring chair B in, or take it away
 *
 * Without the demo it shows what the camera page is sending.
 */

const startInRoom = new URLSearchParams(location.search).has("room");
const isMonitor = new URLSearchParams(location.search).has("monitor"); // the small view on the camera page
let roomView = startInRoom || isMonitor;
let mouseDemo = startInRoom;
let walls = null; // one picture per surface
let demoB = false; // is chair B in the room? (demo only)
let hint = null;

function runDemo() {
  let dt = min(deltaTime / 1000, 0.1);
  let a = { u: 0.25, v: 0.55 };
  let b = { u: constrain(mouseX / width, 0.05, 0.95), v: constrain(mouseY / height, 0.05, 0.95) };
  let gap = dist(a.u * state.floor.w, a.v * state.floor.d, b.u * state.floor.w, b.v * state.floor.d);
  let near = constrain(map(gap, 20, 6, 0, 1), 0, 1);

  let together = near > 0.6 ? min(1, state.together + dt / 10) : max(0, state.together - dt / 20);
  state = { floor: state.floor, spots: [a, b], presence: [1, demoB ? 1 : 0], together, near: demoB ? near : 0 };
}

// paint one surface into its own picture
function picture(g, paint) {
  g.push();
  paint();
  g.pop();
}

// a flat panel with a picture on it: corners go top-left, top-right, bottom-right, bottom-left
function panel(g, corners) {
  texture(g);
  beginShape();
  [[0, 0], [1, 0], [1, 1], [0, 1]].forEach(([u, v], i) => vertex(...corners[i], u, v));
  endShape(CLOSE);
}

function drawRoom() {
  let { w, d } = state.floor;
  let W = w * PX;
  let D = d * PX;
  let H = WALL_H * PX;
  if (!walls) {
    walls = { floor: createGraphics(W, D), back: createGraphics(W, H), left: createGraphics(D, H) };
    Object.values(walls).forEach((g) => g.pixelDensity(1));
  }

  picture(walls.floor, () => paintFloor(walls.floor, PX, PX));
  picture(walls.back, () => paintWall(walls.back, "back", walls.back));
  picture(walls.left, () => paintWall(walls.left, "left", walls.left));

  if (!hint) {
    hint = createDiv("");
    hint.style("position:fixed;left:12px;top:10px;color:#999;font:13px system-ui;pointer-events:none");
  }
  hint.html(Story.label() + (isMonitor ? "" : "<br>b: chair B in / out &nbsp; 1-5: scenes &nbsp; a: auto play &nbsp; 0: follow chairs"));

  // look into the corner from the front right, a bit above
  let far = max(W, D) * 1.9;
  camera(W * 0.85, -far * 0.6, far, W * 0.4, -H * 0.2, D * 0.35, 0, 1, 0);
  perspective(PI / 4, width / height, 10, far * 10);
  noStroke();
  textureMode(NORMAL);
  panel(walls.floor, [[0, 0, 0], [W, 0, 0], [W, 0, D], [0, 0, D]]);
  panel(walls.back, [[0, -H, 0], [W, -H, 0], [W, 0, 0], [0, 0, 0]]);
  panel(walls.left, [[0, -H, D], [0, -H, 0], [0, 0, 0], [0, 0, D]]);

  camera(); // back to normal for the mapper
  perspective();
}
