/*
 * THE FLOOR: white, until the lights go down in scene 5.
 * Then it is dark. Set SPOTLIGHTS to true for a soft light under each chair.
 *
 *   w, h         size of the floor in cm, (0, 0) is the back-left corner
 *   room.chairs  the chairs, each with x, y in cm and presence 0..1
 *   room.dark    0 = lights on, 1 = lights down
 */

const FLOOR_LIGHT = 255; // the white
const FLOOR_DARK = 14;   // the floor once the lights are down
const SPOTLIGHTS = false;
const SPOT_SIZE = 9;     // spotlight width in cm

function myFloor(g, w, h, room) {
  g.noStroke();
  g.fill(lerp(FLOOR_LIGHT, FLOOR_DARK, room.dark));
  g.rect(0, 0, w, h);
  if (!SPOTLIGHTS || room.dark < 0.01) return;

  // many faint ovals on top of each other make a soft edge
  for (let chair of room.chairs) {
    for (let i = 12; i >= 1; i--) {
      g.fill(255, 248, 230, 42 * room.dark * chair.presence);
      g.ellipse(chair.x, chair.y, (SPOT_SIZE * i) / 12, (SPOT_SIZE * 0.75 * i) / 12);
    }
  }
}
