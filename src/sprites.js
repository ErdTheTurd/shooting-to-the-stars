/**
 * Hand-placed SNES sprites.
 * Suit slots: 24-27  Ship slots: 28-31  Outline: 3  Visor glass: 33-35
 * Skin: 16-18  Wear/scuff: 41-42
 */

export const SUIT_PALETTES = [
  [24, 25, 26, 27], /* FOREST */
  [28, 29, 30, 31], /* COBALT */
  [12, 13, 14, 15], /* RUST */
  [36, 37, 38, 39], /* PLUM */
];

export const SHIP_PALETTES = [
  [29, 30, 31, 33], /* COBALT — mid/light readable on void */
  [15, 16, 17, 19], /* RUST */
  [25, 26, 27, 18], /* JADE */
  [37, 38, 39, 19], /* PLUM */
];

export const OPTION_NAMES = {
  body: ['SLIM', 'BROAD', 'STOCKY'],
  helmet: ['DOME', 'BOX', 'COMMS'],
  suit: ['FOREST', 'COBALT', 'RUST', 'PLUM'],
  ship: ['COBALT', 'RUST', 'JADE', 'PLUM'],
  visor: ['CLEAR', 'AMBER', 'TINTED'],
  trim: ['PLAIN', 'RAILS', 'STRIPE'],
};

const V = 34; /* visor mid */

/** Full pilot bust ~16x22 base (scaled in UI) */
export const BODIES = [
  {
    /* SLIM */
    rows: [
      [0, 0, 0, 3, 3, 3, 3, 3, 0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 3, 24, 25, 25, 25, 24, 3, 0, 0, 0, 0, 0, 0, 0],
      [0, 3, 24, 25, 26, 25, 26, 25, 24, 3, 0, 0, 0, 0, 0, 0],
      [0, 3, 24, 25, 25, 25, 25, 25, 24, 3, 0, 0, 0, 0, 0, 0],
      [0, 3, 24, 25, 27, 27, 27, 25, 24, 3, 0, 0, 0, 0, 0, 0],
      [0, 0, 3, 24, 25, 25, 25, 24, 3, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 3, 24, 24, 24, 24, 24, 3, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 3, 25, 24, 42, 24, 25, 3, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 3, 25, 24, 24, 24, 25, 3, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 3, 25, 25, 25, 3, 0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 3, 25, 3, 25, 3, 0, 0, 0, 0, 0, 0, 0, 0],
    ],
  },
  {
    /* BROAD shoulders */
    rows: [
      [0, 0, 3, 3, 3, 3, 3, 3, 3, 3, 0, 0, 0, 0, 0, 0],
      [0, 3, 24, 25, 25, 25, 25, 25, 25, 24, 3, 0, 0, 0, 0, 0],
      [3, 24, 25, 26, 25, 25, 25, 26, 25, 25, 24, 3, 0, 0, 0, 0],
      [3, 24, 25, 25, 27, 27, 27, 25, 25, 25, 24, 3, 0, 0, 0, 0],
      [3, 24, 25, 25, 25, 25, 25, 25, 25, 25, 24, 3, 0, 0, 0, 0],
      [0, 3, 24, 24, 24, 42, 24, 24, 24, 24, 3, 0, 0, 0, 0, 0],
      [0, 3, 25, 3, 3, 3, 3, 3, 3, 25, 3, 0, 0, 0, 0, 0],
      [0, 3, 25, 3, 0, 0, 0, 0, 3, 25, 3, 0, 0, 0, 0, 0],
      [0, 0, 3, 25, 25, 25, 25, 25, 25, 3, 0, 0, 0, 0, 0, 0],
    ],
  },
  {
    /* STOCKY */
    rows: [
      [0, 0, 0, 3, 3, 3, 3, 3, 0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 3, 24, 25, 25, 25, 24, 3, 0, 0, 0, 0, 0, 0, 0],
      [0, 3, 24, 25, 26, 25, 26, 25, 24, 3, 0, 0, 0, 0, 0, 0],
      [0, 3, 24, 25, 25, 25, 25, 25, 24, 3, 0, 0, 0, 0, 0, 0],
      [0, 3, 24, 25, 27, 27, 27, 25, 24, 3, 0, 0, 0, 0, 0, 0],
      [0, 3, 24, 24, 24, 24, 24, 24, 24, 3, 0, 0, 0, 0, 0, 0],
      [0, 3, 25, 24, 42, 24, 42, 24, 25, 3, 0, 0, 0, 0, 0, 0],
      [0, 0, 3, 3, 25, 25, 25, 3, 3, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 3, 25, 25, 25, 25, 25, 3, 0, 0, 0, 0, 0, 0, 0],
    ],
  },
];

export const HELMETS = [
  {
    /* DOME with face hint under clear visor */
    rows: [
      [0, 0, 0, 0, 3, 3, 3, 3, 3, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 3, 25, 25, 25, 25, 25, 3, 0, 0, 0, 0, 0, 0],
      [0, 0, 3, 25, 26, 25, 25, 25, 26, 25, 3, 0, 0, 0, 0, 0],
      [0, 0, 3, 25, V, V, V, V, V, 25, 3, 0, 0, 0, 0, 0],
      [0, 0, 3, 25, V, 16, 17, 16, V, 25, 3, 0, 0, 0, 0, 0],
      [0, 0, 3, 25, V, 17, 13, 17, V, 25, 3, 0, 0, 0, 0, 0],
      [0, 0, 3, 25, V, V, V, V, V, 25, 3, 0, 0, 0, 0, 0],
      [0, 0, 0, 3, 25, 25, 25, 25, 25, 3, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 3, 3, 3, 3, 3, 0, 0, 0, 0, 0, 0, 0],
    ],
  },
  {
    /* BOX helmet */
    rows: [
      [0, 0, 0, 3, 3, 3, 3, 3, 3, 3, 0, 0, 0, 0, 0, 0],
      [0, 0, 3, 25, 25, 25, 25, 25, 25, 25, 3, 0, 0, 0, 0, 0],
      [0, 0, 3, 25, V, V, V, V, V, 25, 3, 0, 0, 0, 0, 0],
      [0, 0, 3, 25, V, 16, 17, 16, V, 25, 3, 0, 0, 0, 0, 0],
      [0, 0, 3, 25, V, 17, 13, 17, V, 25, 3, 0, 0, 0, 0, 0],
      [0, 0, 3, 25, 25, 25, 25, 25, 25, 25, 3, 0, 0, 0, 0, 0],
      [0, 0, 0, 3, 3, 3, 3, 3, 3, 3, 0, 0, 0, 0, 0, 0],
    ],
  },
  {
    /* COMMS antenna + twin lights */
    rows: [
      [0, 0, 0, 0, 0, 27, 3, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 3, 27, 25, 3, 0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 3, 25, 25, 25, 25, 3, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 3, 25, V, V, V, V, 25, 3, 0, 0, 0, 0, 0, 0],
      [0, 0, 3, 25, V, 27, V, 27, 25, 3, 0, 0, 0, 0, 0, 0],
      [0, 0, 3, 25, V, V, V, V, 25, 3, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 3, 25, 25, 25, 25, 3, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 3, 3, 3, 3, 0, 0, 0, 0, 0, 0, 0, 0],
    ],
  },
];

export const VISOR_OVERLAY = [
  null,
  {
    /* ABER tint bars */
    rows: [
      [0, 0, 0, 0, 18, 18, 18, 18, 0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 18, 19, 19, 19, 19, 18, 0, 0, 0, 0, 0, 0, 0],
    ],
    oy: 3,
  },
  {
    /* TINTED dark glass glints */
    rows: [
      [0, 0, 0, 0, 30, 30, 30, 30, 0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 11, 0, 0, 11, 0, 0, 0, 0, 0, 0, 0, 0],
    ],
    oy: 3,
  },
];

/** Fighter ~32x14 facing right — rivets, scuffs, multi-shade hull */
export const SHIP_BASE = {
  rows: [
    [0, 0, 0, 0, 0, 0, 0, 0, 0, 3, 3, 18, 18, 3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    [0, 0, 0, 0, 0, 0, 0, 0, 3, 29, 30, 28, 28, 18, 3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    [0, 0, 0, 0, 0, 3, 18, 3, 29, 30, 28, 28, 28, 28, 18, 3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    [0, 0, 0, 3, 18, 30, 28, 28, 28, 28, 28, 11, 28, 28, 30, 18, 3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    [0, 3, 18, 30, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 30, 18, 3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    [3, 18, 30, 28, 28, 42, 28, 28, 28, 28, 28, 28, 28, 42, 28, 28, 30, 18, 3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    [3, 29, 30, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 30, 29, 3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    [0, 3, 29, 30, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 30, 29, 3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    [0, 0, 3, 29, 29, 30, 30, 28, 28, 30, 30, 29, 29, 3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    [0, 0, 0, 3, 3, 29, 27, 27, 27, 29, 3, 3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  ],
};

export const SHIP_TRIMS = [
  null,
  {
    rows: [
      [0, 0, 0, 0, 18, 0, 0, 0, 0, 18, 0, 0, 0, 0, 0, 18, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 18, 0, 0, 0, 0, 0, 0, 18, 0, 0, 0, 0, 0, 18, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    ],
    oy: 2,
  },
  {
    rows: [
      [0, 0, 0, 0, 0, 19, 0, 0, 0, 19, 0, 0, 0, 0, 0, 19, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 19, 0, 0, 0, 0, 0, 19, 0, 0, 0, 0, 0, 19, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 19, 0, 0, 0, 0, 0, 0, 0, 19, 0, 0, 0, 0, 0, 19, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    ],
    oy: 4,
  },
];

export const THRUST_FRAMES = [
  [
    [0, 0, 16, 0, 0],
    [0, 16, 18, 16, 0],
    [16, 18, 23, 18, 16],
    [0, 16, 18, 16, 0],
    [0, 0, 16, 0, 0],
  ],
  [
    [0, 16, 0, 16, 0],
    [16, 0, 18, 0, 16],
    [0, 18, 23, 18, 0],
    [0, 16, 0, 0, 16],
    [0, 0, 0, 16, 0],
  ],
  [
    [0, 0, 0, 16, 0],
    [0, 18, 18, 0, 16],
    [16, 0, 23, 18, 0],
    [0, 16, 0, 18, 0],
    [0, 0, 16, 0, 0],
  ],
];

export function mapSuit(ci, suitIdx) {
  const p = SUIT_PALETTES[suitIdx];
  if (ci === 3) return 12; /* warm dark outline, readable on void */
  if (ci === 24) return p[0];
  if (ci === 25) return p[1];
  if (ci === 26) return p[2];
  if (ci === 27) return p[3];
  if (ci === V || ci === 34) return 34;
  if (ci === 33) return 33;
  if (ci === 35) return 35;
  return ci;
}

export function mapShip(ci, shipIdx, trimIdx) {
  const p = SHIP_PALETTES[shipIdx];
  if (ci === 3) return 12;
  if (ci === 28) return p[0];
  if (ci === 29) return p[1];
  if (ci === 30) return p[2];
  if (ci === 31) return p[3];
  if (ci === 18) return trimIdx === 2 ? 19 : p[3];
  if (ci === 19) return 19;
  if (ci === 27) return p[3];
  if (ci === 11) return 11;
  if (ci === 42) return 42;
  return ci;
}

export function drawPilotPortrait(r, pilot, cx, cy, scale = 2) {
  const body = BODIES[pilot.body % BODIES.length];
  const helm = HELMETS[pilot.helmet % HELMETS.length];
  const map = (c) => mapSuit(c, pilot.suit);
  const hh = helm.rows.length;
  const bh = body.rows.length;
  const totalH = (hh + bh) * scale;
  const helmY = (cy - totalH / 2) | 0;
  const bodyY = helmY + hh * scale;
  r.spriteCentered(helm, cx, helmY + (hh * scale) / 2, map, scale);
  r.spriteCentered(body, cx, bodyY + (bh * scale) / 2, map, scale);
  const vis = VISOR_OVERLAY[pilot.visor % VISOR_OVERLAY.length];
  if (vis) {
    const vx = (cx - (vis.rows[0].length * scale) / 2) | 0;
    const vy = helmY + (vis.oy || 0) * scale;
    for (let y = 0; y < vis.rows.length; y++) {
      for (let x = 0; x < vis.rows[y].length; x++) {
        const c = vis.rows[y][x];
        if (c) r.rect(vx + x * scale, vy + y * scale, scale, scale, map(c));
      }
    }
  }
}

export function drawPilot(r, pilot, dx, dy) {
  drawPilotPortrait(r, pilot, dx + 16, dy + 20, 1);
}

export function drawShip(r, pilot, dx, dy, thrustFrame = 0, scale = 1) {
  const map = (c) => mapShip(c, pilot.ship, pilot.trim);
  r.spriteRecolor(SHIP_BASE, dx, dy, map, false, scale);
  const tr = SHIP_TRIMS[pilot.trim % SHIP_TRIMS.length];
  if (tr) {
    for (let y = 0; y < tr.rows.length; y++) {
      for (let x = 0; x < tr.rows[y].length; x++) {
        const c = tr.rows[y][x];
        if (c) {
          if (scale === 1) r.px(dx + x, dy + y + (tr.oy || 0), map(c));
          else r.rect(dx + x * scale, dy + (y + (tr.oy || 0)) * scale, scale, scale, map(c));
        }
      }
    }
  }
  const tf = THRUST_FRAMES[thrustFrame % THRUST_FRAMES.length];
  const ty0 = dy + 4 * scale;
  const tx0 = dx - 6 * scale;
  for (let y = 0; y < tf.length; y++) {
    for (let x = 0; x < tf[y].length; x++) {
      const c = tf[y][x];
      if (c) {
        if (scale === 1) r.px(tx0 + x, ty0 + y, c);
        else r.rect(tx0 + x * scale, ty0 + y * scale, scale, scale, c);
      }
    }
  }
}

export function drawShipScaled(r, pilot, dx, dy, thrustFrame, scale) {
  drawShip(r, pilot, dx, dy, thrustFrame, scale);
}

export const SHIP_W = SHIP_BASE.rows[0].length;
export const SHIP_H = SHIP_BASE.rows.length;