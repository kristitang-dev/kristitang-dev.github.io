/*
 * The drawings for the back wall and the left wall, in five scenes.
 *
 *   1  A            a line and squares
 *   2  B comes in   a line and circles
 *   3  closer       a) waving lines   b) flower   c) fireworks
 *   4  away again   dissociation
 *   5  lights down  A alone in the dark, with some of B's colour left
 *
 * The back wall is the story, the left wall is a clock whose two hands are A and B.
 * Colours, speeds and line weight are under "things to play with" below.
 *
 * Everything is inside Story, so its names don't clash with the rest of the project.
 * The projector page uses: Story.init(), Story.update(), Story.back(), Story.side()
 */

const Story = (() => {
// ---------- things to play with ----------
const INK_A = '#1f4fd8';
const INK_B = '#f5ab00';
const INK_BOTH = '#1d1b1a';   // a few loose fragments in scene 4
const PAPER = '#ffffff';
const NIGHT = '#0c0e13';
const DIM = '#39435a';        // A's lines once the lights are down
const WEIGHT = 5.5;
const WOBBLE = 1.8;           // hand-drawn shake
const FLOW = 6;               // the slow wave that always runs through the lines
const CHANGE = 2.4;           // seconds to turn from one scene into the next

// chair distances in camera pixels
const FAR = 400, FLOWER_AT = 270, FIREWORKS_AT = 150;
const FARTHEST = 520, CLOSEST = 60;   // the whole range the chairs can move in
const FOLLOW = 2.2;           // how quickly the drawing answers a move; lower = softer

// ---------- scenes ----------
const ORDER = ['a', 'b', 'wave', 'flower', 'fire', 'away', 'night'];
const LABEL = { a: '1 A', b: '2 B', wave: '3 Wave', flower: '3 Flower', fire: '3 Fireworks', away: '4 Away', night: '5 Lights down' };
const SECONDS = { a: 7, b: 7, wave: 7, flower: 8, fire: 8, away: 9, night: 10 };

const W = 1600, H = 900;      // drawing space, fitted to the window
const SIDE_W = 900;           // the side wall is 900 x 900 in the same units; change to your model's shape
let SIDE = 'left';           // which side of the back wall it is on: 'right' or 'left'
const DETAIL = 1;             // sharpness of the wall images; 1.5 is sharper but slower
const CLOCK_SIZE = 190;       // radius of the clock
const CLOCK_RIM = 0.4;        // how visible the face is, 0 to 1; the hands are always full strength
const N = 360;                // points per line
const M = 9;                  // shapes per family

let blue, yellow, both, dim, paper, night;
let scene = 'a', since = 0, clock = 0;
let auto = false, live = true;
let pull = 0;
let backWall, sideWall;       // the two finished walls
let g;                        // the one being painted right now
let from, now;                // the picture we are leaving, and the one on screen
let jitter;
let paths = {};

let thickness = 3.5;          // how many times thicker the lines are

// Redraws one wall into its own image.
function paintWall(wall, wide, paint, bg) {
  g = wall;
  g.background(...bg);
  g.push();
  g.scale(wall.width / wide);
  g.strokeCap(ROUND);
  g.strokeJoin(ROUND);
  g.noFill();
  paint(bg, WEIGHT * thickness);
  g.pop();
}

function paintBack(bg, w) {
  if (now.fire > 0.02) drawSparks(bg, w);
  if (now.debris > 0.02) drawDebris(bg, w);
  now.lines.forEach((l, i) => drawLine(l, i, bg, w));
  now.shapes.forEach((s, i) => drawShape(s, i, bg, w * 0.85));
}

function go(name) {
  if (!SECONDS[name]) return;
  // squares and circles look the same after a quarter turn, so keep the angles small
  from = { ...now, shapes: now.shapes.map(s => ({ ...s, rot: s.rot % HALF_PI })) };
  scene = name;
  since = 0;
  pull = pullNow();
  markControls();
}

// Where the chairs are within this scene's stretch of distance, 0 to 1.
function pullNow() {
  const reach = {
    b: [FARTHEST, FAR], wave: [FAR, FLOWER_AT], flower: [FLOWER_AT, FIREWORKS_AT],
    fire: [FIREWORKS_AT, CLOSEST], away: [FAR, FARTHEST] }[scene];
  if (!reach) return 0;
  if (live) return constrain((seats.distance - reach[0]) / (reach[1] - reach[0]), 0, 1) || 0;
  if (auto) return ease(since / (SECONDS[scene] * 0.8));   // no chairs: act out the approach
  return 0.5 - 0.5 * cos(since * 0.6);                     // a picked scene sways in and out
}

// The scene we are heading for, blended with the one we are leaving.
function picture() {
  const to = SCENES[scene](since);
  const m = ease(since / CHANGE);
  if (m >= 1) return to;
  const n = (a, b) => a + (b - a) * m;
  return {
    dark: n(from.dark, to.dark), fire: n(from.fire, to.fire),
    debris: n(from.debris, to.debris),
    lines: to.lines.map((l, i) => ({
      to: n(from.lines[i].to, l.to),
      pts: l.pts.map((p, j) => {
        const q = from.lines[i].pts[j];
        return { x: n(q.x, p.x), y: n(q.y, p.y), c: mix(q.c, p.c, m), v: n(q.v, p.v), glow: n(q.glow, p.glow) };
      }),
    })),
    shapes: to.shapes.map((s, i) => {
      const q = from.shapes[i], o = { c: mix(q.c, s.c, m) };
      for (const key of ['x', 'y', 'r', 'rot', 'round', 'gap', 'v', 'glow']) o[key] = n(q[key], s[key]);
      return o;
    }),
  };
}

// ---------- building blocks ----------
// a line: at(u, i) gives [x, y]; look(u, i, x) may give color, visibility, glow
function line_(at, c, look, to = 1) {
  const pts = [];
  for (let i = 0; i < N; i++) {
    const u = i / (N - 1), [x, y, tag] = at(u, i);
    pts.push({ x, y, c, v: 1, glow: 0, ...(look ? look(u, i, x, tag) : null) });
  }
  return { pts, to };
}
function shape(x, y, r, o) {
  return { x, y, r, rot: 0, round: 0, gap: 0, v: 1, glow: 0, c: blue, ...o };
}
function scenery(o) { return { dark: 0, fire: 0, debris: 0, ...o }; }
function family(f) { return Array.from({ length: M }, (_, i) => f(i)); }

// a line keeps what it has already drawn and adds the rest
function drawnBy(i, seconds) { return max(from.lines[i].to, constrain(since / seconds, 0, 1)); }

function wave(x) { return FLOW * sin(x * 0.011 - clock * 1.8); }

// squares don't roll, they tip over: a quarter turn, a rest, a quarter turn
function tumble(s, i) {
  const q = s * 0.42 + (i * 0.37) % 1;
  return HALF_PI * (floor(q) + ease((q % 1) * 2.4)) - HALF_PI * ease(((i * 0.37) % 1) * 2.4);
}

const gone = c => line_(u => [1640 + u * 300, 450], c, () => ({ v: 0 }), 0);
const curl = (shift, size, u) => {
  const phi = u * TAU * 5, r = size * (58 + 30 * sin(u * 9 + 1) + 5 * sin(clock * 1.3 + u * 7));
  return [1530 + shift - 640 * size * u - r * sin(phi), 590 - 60 * sin(u * 5) - r * (1 - cos(phi)) + 7 * sin(clock * 1.5 + u * 6)];
};

const SPOTS_A = [[1330, 440, 92], [150, 290, 34], [330, 775, 46], [640, 215, 58], [740, 780, 30], [930, 330, 26], [1070, 775, 54], [1460, 720, 40], [1230, 190, 30]];
const SPOTS_2 = [[560, 235, 64], [120, 330, 30], [240, 765, 40], [350, 290, 22], [430, 745, 54], [610, 755, 24], [705, 400, 30], [95, 745, 20], [235, 165, 44]];

function blank() {
  return scenery({
    lines: [line_((u, i) => paths.alone[i], blue, null, 0), gone(yellow)],
    shapes: [...family(i => shape(SPOTS_A[i][0], SPOTS_A[i][1], 0, { v: 0 })),
             ...family(i => shape(1700, 100 + i * 80, 0, { v: 0, round: 1, c: yellow }))],
  });
}

const SCENES = {
  // 1. A arrives, one right angle at a time
  a: s => scenery({
    lines: [line_((u, i) => [paths.alone[i][0], paths.alone[i][1] + wave(paths.alone[i][0])], blue, null, drawnBy(0, 4.5)), gone(yellow)],
    shapes: [
      ...family(i => {
        const [x, y, r] = SPOTS_A[i], pop = ease((s - 0.8 - i * 0.35) / 0.7);
        return shape(x, y + 8 * sin(clock + i), r * pop, { v: pop, rot: tumble(s, i) });
      }),
      ...family(i => shape(1700, 100 + i * 80, 10, { v: 0, round: 1, c: yellow }))],
  }),

  // 2. B curls in from the other side; A makes room
  b: s => scenery({
    lines: [
      line_((u, i) => [paths.room[i][0] + 85 * pull, paths.room[i][1] + wave(paths.room[i][0])], blue),
      line_(u => curl(-85 * pull, 1, u), yellow, null, drawnBy(1, 4))],
    shapes: [
      ...family(i => shape(SPOTS_2[i][0] + 70 * pull, SPOTS_2[i][1] + 8 * sin(clock + i), SPOTS_2[i][2], { rot: tumble(s, i) })),
      ...family(i => {
        const [x, y, r] = SPOTS_2[i], pop = ease((s - 0.6 - i * 0.25) / 0.8);
        return shape(W - x - 70 * pull + 12 * cos(clock * 0.7 + i * 2), y + 20 * sin(clock * 0.9 + i * 1.3), r * pop * (1 + 0.05 * sin(clock * 2 + i)), { round: 1, c: yellow, v: pop });
      })],
  }),

  // 3a. both lines cross the whole space; A's wave still has shoulders, B's is round
  wave: s => {
    const env = x => 0.45 + 0.55 * sin(PI * constrain((x - 60) / 1480, 0, 1));
    const size = 110 + 100 * pull;
    const beat = x => sin(x * 0.0115 - clock * 1.5);        // the rhythm they end up sharing
    const yA = x => 450 - 26 * pull + size * env(x) * lerp(Math.tanh(2.6 * beat(x)), beat(x), pull);
    const yB = x => 450 + 26 * pull + size * env(x) * lerp(sin(x * 0.0095 + clock * 1.3 + 2), beat(x), pull);
    return scenery({
      lines: [line_(u => [60 + 1480 * u, yA(60 + 1480 * u)], blue), line_(u => [1540 - 1480 * u, yB(1540 - 1480 * u)], yellow)],
      shapes: [
        ...family(i => {
          const x = 130 + i * 168, r = 20 + (i * 7 % 5) * 6;
          return shape(x, yA(x) - r - 16, r, { rot: 0.25 * sin(clock * 1.5 + i), round: 0.2 });
        }),
        ...family(i => {
          const x = 1470 - i * 168, r = 18 + (i * 3 % 5) * 6;
          return shape(x, yB(x) + r + 16, r, { round: 1, c: yellow });
        })],
    });
  },

  // 3b. two stems wind together and open into one flower
  flower: s => {
    const cx = 800, cy = 370, turn = clock * 0.12, open = lerp(0.3, 1.05, pull) * (1 + 0.05 * sin(clock * 1.4));
    const stem = (k, side) => [cx + side * 26 * sin(k * PI * 3 + clock * 0.8) * (1 - k * 0.6) + 40 * sin(k * 2.4) * (1 - k), lerp(890, cy, k)];
    return scenery({
      lines: [
        line_(u => {
          if (u < 0.2) return stem(u / 0.2, 1);
          const a = (u - 0.2) / 0.8 * TAU, r = open * 285 * pow(abs(sin(a * 3)), 0.55);
          return [cx + r * cos(a + turn), cy + r * sin(a + turn)];
        }, blue),
        line_(u => {
          if (u < 0.2) return stem(u / 0.2, -1);
          if (u < 0.75) {
            const a = (u - 0.2) / 0.55 * TAU, r = open * 185 * pow(abs(sin(a * 3)), 0.8);
            return [cx + r * cos(a + turn + PI / 6), cy + r * sin(a + turn + PI / 6)];
          }
          const k = (u - 0.75) / 0.25, a = k * TAU * 3, r = 52 * k * lerp(0.5, 1, pull);    // the heart is a spiral
          return [cx + r * cos(a + turn), cy + r * sin(a + turn)];
        }, yellow)],
      shapes: [
        ...family(i => {
          const a = i / M * TAU - turn * 1.6, r = lerp(230, 380, pull) + 14 * sin(clock * 1.2 + i * 2);
          return shape(cx + 1.35 * r * cos(a), cy + 40 + r * 0.95 * sin(a), 16 + (i % 3) * 7, { rot: a, round: 0.4 });
        }),
        ...family(i => {
          const a = (i + 0.5) / M * TAU - turn * 1.6, r = lerp(200, 355, pull) + 14 * sin(clock * 1.1 + i * 3);
          return shape(cx + 1.35 * r * cos(a), cy + 40 + r * 0.95 * sin(a), 12 + (i % 4) * 6, { round: 1, c: yellow });
        })],
    });
  },

  // 3c. two rockets, two bursts: A's is spiky, B's is all petals
  fire: s => {
    const burst = (cx, cy, x0, late, spiky) => {
      const p = boom(s - late);
      return u => {
        if (u < 0.22) {
          const k = u / 0.22;
          return [bez(x0, x0, lerp(x0, cx, 0.6), cx, k), bez(890, 600, cy + 120, cy, k)];
        }
        const a = (u - 0.22) / 0.78, R = 50 + 215 * p.out * p.fade * lerp(0.35, 1, pull);
        const r = spiky ? lerp(34, R, 1 - abs((a * 16 % 1) * 2 - 1)) : 30 + (R - 30) * abs(sin(a * PI * 12));
        return [cx + r * cos(a * TAU + 0.1 * clock), cy + r * sin(a * TAU + 0.1 * clock)];
      };
    };
    const fly = (i, cx, cy, late, o) => {
      const p = boom(s - late), a = (i + 0.3) / M * TAU;
      const r = 360 * lerp(0.4, 1, pull) * p.out * (0.75 + 0.25 * (i * 5 % 4) / 3);
      return shape(cx + r * cos(a), cy + r * sin(a) + 90 * p.t * p.t, (12 + (i % 3) * 8) * (0.4 + 0.6 * p.out), { v: p.fade, rot: p.t * 3, ...o });
    };
    return scenery({
      fire: 1,
      lines: [line_(burst(590, 380, 250, 0, true), blue), line_(burst(1020, 330, 1350, 0.9, false), yellow)],
      shapes: [...family(i => fly(i, 590, 380, 0, { round: 0.2 })), ...family(i => fly(i, 1020, 330, 0.9, { round: 1, c: yellow }))],
    });
  },

  // 4. both retreat and come apart; a few pieces went home with the wrong one
  away: s => {
    const drift = lerp(5, 150, pull);
    const broken = side => (u, i) => {
      const crack = noise(i * 0.09, side * 40 + clock * 0.12);
      return { v: ease((crack - lerp(0.3, 0.5, pull)) / 0.06) };
    };
    const tremble = i => 10 * (noise(i * 0.05, clock * 0.5) - 0.5) * ease(s / 4);
    return scenery({
      debris: 1,
      lines: [
        line_((u, i) => [paths.back[i][0] - drift * 0.2 + tremble(i), paths.back[i][1] + tremble(i + 99) * 4], blue,
          (u, i) => ({ ...broken(1)(u, i), c: u > 0.5 && u < 0.62 ? yellow : blue })),
        line_((u, i) => { const p = curl(40 + drift * 0.2, 0.7, u); return [p[0] + tremble(i), p[1] - 20 + tremble(i + 50) * 4]; }, yellow,
          (u, i) => ({ ...broken(2)(u, i), c: u > 0.4 && u < 0.5 ? blue : yellow }))],
      shapes: [
        ...family(i => {
          const [x, y, r] = SPOTS_2[i];
          return shape(x * 0.8 - 10 - drift * (0.3 + (i % 3) * 0.25), y + (y - 450) * drift / 600 + 8 * sin(clock * 0.6 + i), r * 0.8,
            { rot: 0.3 + i + s * 0.05 * (i % 2 ? 1 : -1), round: 0.25, gap: 0.22 + 0.05 * (i % 4), c: i === 4 ? yellow : blue });
        }),
        ...family(i => {
          const [x, y, r] = SPOTS_2[i];
          return shape(W - x * 0.8 + 10 + drift * (0.3 + (i % 3) * 0.25), y + (y - 450) * drift / 600 + 10 * sin(clock * 0.5 + i * 2), r * 0.8,
            { rot: i * 2 + s * 0.05, round: 0.8, gap: 0.25 + 0.05 * (i % 4), c: i === 8 ? blue : yellow });
        })],
    });
  },

  // 5. lights down. A walks the same line as in scene 1, but one loop stayed round, and yellow
  night: s => {
    const breath = 0.7 + 0.3 * sin(clock * 1.1);
    const lit = [2, 3, 8];
    return scenery({
      dark: 1,
      lines: [
        line_((u, i) => [paths.after[i][0], paths.after[i][1] + wave(paths.after[i][0]), paths.after[i][2]], dim,
          (u, i, x, tag) => {
            const k = max(tag, u > 0.86 ? ease((u - 0.86) / 0.05) : 0);
            return { c: mix(dim, yellow, k), glow: k * breath };
          }),
        line_(u => curl(260, 0.7, u), yellow, () => ({ v: 0 }), 0)],
      shapes: [
        ...family(i => {
          const [x, y, r] = SPOTS_A[i], on = lit.includes(i);
          return shape(x + (i ? 70 : 40), y + 6 * sin(clock * 0.6 + i), r, { rot: 0.12 * sin(clock * 0.4 + i), round: on ? 0.35 : 0, c: on ? yellow : dim, glow: on ? 0.7 + 0.3 * sin(clock * 1.1 + i) : 0 });
        }),
        ...family(i => shape(1760, SPOTS_2[i][1], 10, { round: 1, c: yellow, v: 0 }))],
    });
  },
};

// one firework cycle: shoots out, hangs, fades
function boom(s) {
  const t = s < 0 ? 0 : (s % 2.8) / 2.8;
  return { t, out: 1 - pow(1 - min(t * 1.5, 1), 3), fade: s < 0 ? 0 : 1 - ease((t - 0.66) / 0.34) };
}

// ---------- drawing ----------
function shaken(x, y, i, amount = 1) {
  const j = jitter[floor(clock * 7) % 4][i % 512];
  return [x + j[0] * amount, y + j[1] * amount];
}

function drawLine(l, id, bg, w) {
  const end = floor(l.to * (N - 1));
  if (end < 1) return;
  const pts = l.pts.slice(0, end + 1).map((p, i) => ({ ...p, at: shaken(p.x, p.y, i + id * 170) }));

  // glow first, underneath
  for (const [size, alpha] of [[26, 26], [13, 50]]) {
    let run = [];
    const flush = () => {
      if (run.length > 1) {
        g.stroke(...run[run.length >> 1].c, alpha * run[run.length >> 1].glow);
        g.strokeWeight(size * thickness);
        g.beginShape();
        run.forEach(p => g.vertex(...p.at));
        g.endShape();
      }
      run = [];
    };
    for (const p of pts) p.glow > 0.3 ? run.push(p) : flush();
    flush();
  }

  for (let i = 1; i < pts.length; i++) {
    const p = pts[i], q = pts[i - 1], v = min(p.v, q.v);
    if (v < 0.03) continue;
    g.stroke(...mix(bg, p.c, v));
    g.strokeWeight(w * (0.4 + 0.6 * v));
    g.line(...q.at, ...p.at);
  }

  // where it starts, and the pen tip while it is still being drawn
  g.noStroke();
  for (const [p, d] of [[pts[0], 2.6], [pts[end], l.to < 0.995 ? 3.6 : 2.6]]) {
    if (p.v < 0.1) continue;
    g.fill(...mix(bg, p.c, p.v));
    g.circle(...p.at, w * d);
  }
  g.noFill();
}

// a shape between square (round 0) and circle (round 1)
function edge(s, a) {
  const square = 1 / max(abs(cos(a)), abs(sin(a)));
  return s.r * lerp(square, 1, s.round);
}

function drawShape(s, id, bg, w) {
  if (s.v < 0.03 || s.r < 1.5) return;
  const steady = min(1, 0.25 + s.r / 90);            // small shapes shake less
  const n = 48, last = floor(n * (1 - s.gap));
  const outline = () => {
    g.beginShape();
    for (let i = 0; i <= last; i++) {
      const a = i / n * TAU, r = edge(s, a);
      g.vertex(...shaken(s.x + r * cos(a + s.rot), s.y + r * sin(a + s.rot), id * 31 + i % n, steady));
    }
    g.endShape();
  };
  if (s.glow > 0.03) {
    for (const [size, alpha] of [[26, 26], [13, 50]]) {
      g.stroke(...s.c, alpha * s.glow);
      g.strokeWeight(size * thickness);
      outline();
    }
  }
  g.stroke(...mix(bg, s.c, s.v));
  g.strokeWeight(w * (0.4 + 0.6 * s.v));
  outline();
}

// the loose sparks around the fireworks, and a third, shared burst
function drawSparks(bg, w) {
  const bursts = [[590, 380, 0, [blue]], [1020, 330, 0.9, [yellow]], [805, 190, 1.8, [blue, yellow]]];
  for (const [cx, cy, late, colors] of bursts) {
    const p = boom(since - late), v = p.fade * now.fire;
    if (v < 0.03 || p.out <= 0) continue;
    const n = 22, R = (colors.length > 1 ? 170 : 330) * lerp(0.4, 1, pull);
    for (let i = 0; i < n; i++) {
      const a = (i + 0.5) / n * TAU, far = R * p.out * (i % 2 ? 1 : 0.84), near = far * (0.72 + 0.2 * p.t), drop = 60 * p.t * p.t;
      const c = mix(bg, colors[i % colors.length], v);
      g.stroke(...c);
      g.strokeWeight(w * 0.8);
      const tip = shaken(cx + far * cos(a), cy + far * sin(a) + drop, i * 7);
      g.line(...shaken(cx + near * cos(a), cy + near * sin(a) + drop * 0.6, i * 7 + 3), ...tip);
      if (i % 2) { g.noStroke(); g.fill(...c); g.circle(...tip, w * 2.2); g.noFill(); }
    }
  }
}

// small broken strokes left in the empty middle
function drawDebris(bg, w) {
  for (let i = 0; i < 15; i++) {
    const side = i % 2 ? 1 : -1, spread = 40 + i * 17 + min(since * 10, 90);
    const x = 800 + side * spread + 10 * sin(clock * 0.5 + i), y = 190 + (i * 97) % 520 + 14 * sin(clock * 0.4 + i * 2);
    const a = i * 1.9 + clock * 0.08 * side, r = 8 + (i * 5) % 17;
    g.stroke(...mix(bg, i % 5 === 0 ? both : side < 0 ? blue : yellow, now.debris * (0.5 + 0.4 * noise(i, clock * 0.4))));
    g.strokeWeight(w * 0.75);
    g.line(...shaken(x - r * cos(a), y - r * sin(a), i * 11), ...shaken(x + r * cos(a), y + r * sin(a), i * 11 + 4));
  }
}

// ---------- side wall: the clock and the voices ----------
// For each scene: is B here, how round the face is, the angle between the hands in degrees
// (far, close), how much the voices talk and how far they reach.
const CLOCK = {
  a:      { b: 0, round: 0,    gap: [180, 180], talk: 0 },
  b:      { b: 1, round: 0.3,  gap: [180, 140], talk: 0 },
  wave:   { b: 1, round: 0.5,  gap: [130, 85],  talk: 1, reach: [0.1, 0.35] },
  flower: { b: 1, round: 0.75, gap: [75, 35],   talk: 1, reach: [0.4, 0.65] },
  fire:   { b: 1, round: 1,    gap: [30, 0],    talk: 1, reach: [0.7, 1] },
  away:   { b: 1, round: 0.45, gap: [100, 180], talk: 0, broken: 1 },
  night:  { b: 0, round: 0.35, gap: [180, 180], talk: 0 },
};
// what is on the wall now; every value glides toward the scene's value
const dial = { b: 0, round: 0, gap: 180, talk: 0, reach: 0, broken: 0, hand: 0, aim: 0, next: 1 };

function runClock(dt) {
  const c = CLOCK[scene], go = 1 - exp(-FOLLOW * dt);
  const glideTo = (key, value) => { dial[key] += (value - dial[key]) * go; };
  for (const key of ['b', 'round', 'talk']) glideTo(key, c[key]);
  glideTo('gap', lerp(c.gap[0], c.gap[1], pull));
  glideTo('broken', c.broken ? 0.3 + 0.5 * pull : 0);
  if (c.reach) glideTo('reach', lerp(c.reach[0], c.reach[1], pull));

  // alone, A's hand ticks around from hour to hour; with B there it rests at twelve
  if (c.b) dial.aim = round(dial.hand / TAU) * TAU;
  else if (clock > dial.next) {
    dial.aim = round(dial.aim / (PI / 6)) * PI / 6 + PI / 6;
    dial.next = clock + (scene === 'night' ? 2.4 : 1);
  }
  dial.hand += (dial.aim - dial.hand) * (1 - exp(-(c.b ? 2.5 : 9) * dt));
}

function paintSide(bg, w) {
  const d = dial, dark = now.dark;
  const cx = SIDE_W / 2, cy = 450 - 70 * d.talk, R = CLOCK_SIZE;
  const mine = mix(blue, dim, dark);
  const face = { r: R, round: d.round };
  const on = (a, k) => {                                       // a point on the face; a = 0 is twelve
    const q = a - HALF_PI, e = edge(face, q) * k;
    return [cx + e * cos(q), cy + e * sin(q)];
  };
  // A's half is blue, B's half is yellow, both pale
  const colorAt = a => mix(bg, mix(mine, mix(blue, yellow, ease(0.5 + 1.2 * sin(a))), d.b), lerp(CLOCK_RIM, 0.75, dark));

  // the rim, and four short marks
  const n = 144;
  for (let i = 0; i < n; i++) {
    const a = i / n * TAU, b = (i + 1) / n * TAU;
    const v = 1 - d.broken * ease((lerp(0.35, 0.55, d.broken) - noise(i * 0.13, 70 + clock * 0.1)) / 0.05 + 0.5);
    if (v < 0.04) continue;
    g.stroke(...mix(bg, colorAt(a), v));
    g.strokeWeight(w * 0.75);
    g.line(...shaken(...on(a, 1), i, 0.7), ...shaken(...on(b, 1), (i + 1) % n, 0.7));
  }
  for (let i = 0; i < 4; i++) {
    const a = i * HALF_PI;
    g.stroke(...colorAt(a));
    g.line(...shaken(...on(a, 0.86), 200 + i, 0.5), ...shaken(...on(a, 0.94), 210 + i, 0.5));
  }

  // the hands. After the lights go down only one is left: it is just time
  const beat = 0.025 * sin(clock * 2.1);
  drawHand(cx, cy, d.hand + radians(d.gap) - beat, R * 0.5, yellow, d.b, 1, bg, w, 1);
  drawHand(cx, cy, d.hand + beat, R * 0.6, mine, 1, 0, bg, w, 0);

  if (d.talk > 0.02) drawVoices(bg, w);
}

function drawHand(cx, cy, a, long, c, v, isRound, bg, w, id) {
  if (v < 0.03) return;
  const at = k => shaken(cx + k * sin(a), cy - k * cos(a), 300 + id * 40 + floor(k / 18));
  g.stroke(...mix(bg, c, v));
  g.strokeWeight(w * 1.2);
  for (let k = 0; k < long; k += 18) g.line(...at(k), ...at(min(k + 18, long)));
  drawShape(shape(cx + (long + 12) * sin(a), cy - (long + 12) * cos(a), 12, { rot: a, round: isRound, c, v }), 60 + id, bg, w);
}

// Two light voices under the clock. A's comes from the left and is squarish, B's from the
// right and is round. They take turns; the closer the chairs, the further the voices reach,
// until both talk at once.
function drawVoices(bg, w) {
  const y = 730, left = 70, right = SIDE_W - 70, far = right - left;
  const turn = 0.5 + 0.5 * Math.tanh(3 * sin(clock * 1.1));      // 1: A is talking, 0: B is
  const reach = lerp(0.44, 1, dial.reach);
  for (const side of [0, 1]) {
    const turnOf = side ? 1 - turn : turn;
    const loud = lerp(0.1 + 0.9 * turnOf, 0.75 + 0.25 * turnOf, dial.reach) * lerp(52, 80, dial.reach);
    g.stroke(...mix(bg, side ? yellow : blue, dial.talk * lerp(0.55, 0.9, turnOf)));
    g.strokeWeight(w * 0.65);
    g.beginShape();
    for (let i = 0; i <= 190; i++) {
      const k = i / 190, gone = k * reach * far;                 // distance from the speaker
      const word = pow(constrain(noise(gone * 0.009 - clock * 1.5 + 500, side * 30) * 1.9 - 0.45, 0, 1), 1.3);
      const tone = sin(gone * (side ? 0.1 : 0.085) - clock * 9);
      const form = side ? tone : Math.tanh(3 * tone);
      g.vertex(side ? right - gone : left + gone, y + loud * word * form * sin(PI * pow(k, 0.7)));
    }
    g.endShape();
    const p = shaken(side ? right : left, y, 400 + side);
    g.noStroke();
    g.fill(...mix(bg, side ? yellow : blue, dial.talk));
    if (side) g.circle(...p, w * 3); else { g.rectMode(CENTER); g.square(...p, w * 2.8); }
    g.noFill();
  }
}


function markControls() {}

function init() {
  [backWall, sideWall] = [W, SIDE_W].map(wide => {
    const wall = createGraphics(wide * DETAIL, H * DETAIL);
    wall.pixelDensity(1);
    return wall;
  });
  [blue, yellow, both, dim, paper, night] = [INK_A, INK_B, INK_BOTH, DIM, PAPER, NIGHT].map(rgb);

  jitter = Array.from({ length: 4 }, (_, f) => Array.from({ length: 512 }, (_, i) =>
    [noise(i * 0.3, f * 9) - 0.5, noise(i * 0.3 + 90, f * 9) - 0.5].map(v => v * 4 * WOBBLE)));

  const walk = [
    { run: 90, size: 120, dy: -90 }, { run: 110, size: 190, dy: 120 },
    { run: 80, size: 80, dy: -60 }, { run: 130, size: 150, dy: 40 }];
  paths.alone = evenly(squareWalk(70, 600, walk, 1), N);
  paths.room = evenly(squareWalk(70, 560, walk, 0.56), N);
  paths.back = evenly(squareWalk(60, 560, walk, 0.42), N);
  paths.after = evenly(squareWalk(200, 600, walk.map((w, i) => i === 1 ? { ...w, round: true } : w), 1), N);

  from = blank();
  now = from;
}

// ---------- from chairs to scenes ----------
const seats = { seenA: -99, seenB: -99, distance: Infinity };
let met = false;              // have they been close yet?
let wanted = 'a', wantedSince = 0;

function sceneForChairs() {
  // a chair counts as gone only after 2 seconds, so a dropped frame changes nothing
  if (clock - seats.seenB > 2) {
    seats.distance = Infinity;
    if (clock - seats.seenA > 6) met = false;           // both gone: the story starts over
    return met ? 'night' : 'a';
  }
  const d = seats.distance, slack = { wave: FAR, flower: FLOWER_AT, fire: FIREWORKS_AT }[scene] ? 25 : 0;
  if (d > FAR + slack) return met ? 'away' : 'b';
  if (d > FLOWER_AT + (scene === 'flower' ? 25 : 0)) return 'wave';
  if (d > FIREWORKS_AT + (scene === 'fire' ? 25 : 0)) return 'flower';
  return 'fire';
}

function followChairs(room) {
  const count = room.presence.filter(p => p > 0.5).length;
  if (count >= 1) seats.seenA = clock;
  if (count >= 2) {
    seats.seenB = clock;
    // closeness 0..1 from the camera page becomes this sketch's distance
    const d = lerp(FARTHEST, CLOSEST, room.near);
    seats.distance = Number.isFinite(seats.distance) ? lerp(seats.distance, d, 1 - exp((-10 * min(deltaTime, 500)) / 1000)) : d;
  }
  const s = sceneForChairs();
  if (s !== wanted) { wanted = s; wantedSince = clock; }
  if (wanted !== scene && clock - wantedSince > 0.5 && since > CHANGE * 0.6) go(wanted);
  if (['flower', 'fire'].includes(scene)) met = true;
}

// call once per frame, with what the camera page (or the demo) says
function update(room) {
  const dt = min(deltaTime, 500) / 1000;   // real time, even if the frame rate drops
  clock += dt;
  since += dt;
  if (live) followChairs(room);
  else if (auto && since > SECONDS[scene]) go(ORDER[(ORDER.indexOf(scene) + 1) % ORDER.length]);
  pull += (pullNow() - pull) * (1 - exp(-FOLLOW * dt));
  now = picture();
  runClock(dt);
  const bg = mix(paper, night, now.dark);
  paintWall(backWall, W, paintBack, bg);
  // the page shows only the back wall, so the side wall (the clock) is not painted here
}

function pick(name) { auto = live = false; go(name); }
function key(k) {
  if (k === '0') { live = true; auto = false; }
  if (k === 'a') { live = false; auto = true; go('a'); }
  if (k === '3') pick({ wave: 'flower', flower: 'fire' }[scene] || 'wave');
  const direct = { 1: 'a', 2: 'b', 4: 'away', 5: 'night' }[k];
  if (direct) pick(direct);
}

return {
  init, update, key, pick,
  setThickness: (t) => { thickness = t; },
  back: () => backWall,
  side: () => sideWall,
  dark: () => now.dark,
  label: () => LABEL[scene] + (live ? '  (following the chairs)' : auto ? '  (auto play)' : '  (picked by key)'),
};

// ---------- helpers ----------
function ease(u) { u = constrain(u, 0, 1); return u * u * (3 - 2 * u); }
function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }

// a line that walks right and makes a square loop now and then. The third value marks a round loop.
function squareWalk(x, y, steps, k) {
  const out = [[x, y, 0]], to = (nx, ny, tag = 0) => { x = nx; y = ny; out.push([x, y, tag]); };
  for (const { run, size, dy, round: isRound } of steps) {
    const z = size * k;
    to(x + run * k, y);
    if (isRound) {
      const cx = x + z / 2, cy = y - z / 2;
      to(cx, y);
      for (let i = 0; i <= 40; i++) to(cx + z / 2 * sin(i / 40 * TAU), cy + z / 2 * cos(i / 40 * TAU), i % 40 ? 1 : 0);
      to(cx + z / 2, y);
    } else {
      to(x + z, y); to(x, y - z); to(x - z, y); to(x, y + z); to(x + z, y);
    }
    to(x, y + dy * k);
  }
  to(x + 120 * k, y);
  return out;
}

// exactly n evenly spaced points along a path
function evenly(path, n) {
  const at = [0];
  for (let i = 1; i < path.length; i++) at.push(at[i - 1] + dist(path[i - 1][0], path[i - 1][1], path[i][0], path[i][1]));
  const out = [];
  for (let j = 0, i = 1; j < n; j++) {
    const d = j / (n - 1) * at[at.length - 1];
    while (i < path.length - 1 && at[i] < d) i++;
    const k = (d - at[i - 1]) / (at[i] - at[i - 1] || 1);
    out.push(path[i].map((v, c) => lerp(path[i - 1][c], v, k)));
  }
  return out;
}

function bez(a, b, c, d, t) {
  const s = 1 - t;
  return s * s * s * a + 3 * s * s * t * b + 3 * s * t * t * c + t * t * t * d;
}
function rgb(hex) { return [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)); }
})();
