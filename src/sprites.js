/** Hand-authored SNES-scale sprites — suit 24-27, ship 31-34, outline 3, visor 8 */

export const SUIT_PALETTES = [
  [24, 25, 26, 27],
  [31, 32, 33, 34],
  [36, 37, 38, 39],
  [16, 17, 18, 19],
];

export const SHIP_PALETTES = [
  [31, 32, 33, 34],
  [24, 25, 26, 27],
  [28, 29, 30, 33],
  [41, 37, 38, 47],
];

export const OPTION_NAMES = {
  body: ['SLIM', 'BROAD', 'STOCKY'],
  helmet: ['DOME', 'BOX', 'COMMS'],
  suit: ['FOREST', 'COBALT', 'VOID', 'EMBER'],
  ship: ['COBALT', 'SUNSET', 'JADE', 'MAGENTA'],
  visor: ['CLEAR', 'AMBER', 'GLINT'],
  trim: ['PLAIN', 'RAILS', 'STRIPE'],
};

const V = 8;

export const BODIES = [
  {
    rows: [
      [0, 0, 0, 3, 3, 3, 3, 0, 0, 0, 0, 0],
      [0, 0, 3, 24, 25, 25, 24, 3, 0, 0, 0, 0],
      [0, 3, 24, 25, 24, 24, 25, 24, 3, 0, 0, 0],
      [0, 3, 24, 25, 24, 24, 25, 24, 3, 0, 0, 0],
      [0, 3, 24, 24, 26, 26, 24, 24, 3, 0, 0, 0],
      [0, 0, 3, 24, 27, 27, 24, 3, 0, 0, 0, 0],
      [0, 0, 3, 24, 24, 24, 24, 3, 0, 0, 0, 0],
      [0, 0, 3, 25, 24, 24, 25, 3, 0, 0, 0, 0],
      [0, 0, 0, 3, 25, 25, 3, 0, 0, 0, 0, 0],
      [0, 0, 0, 3, 25, 25, 3, 0, 0, 0, 0, 0],
    ],
  },
  {
    rows: [
      [0, 0, 3, 3, 3, 3, 3, 3, 0, 0, 0, 0],
      [0, 3, 24, 25, 25, 25, 25, 24, 3, 0, 0, 0],
      [3, 24, 25, 24, 24, 24, 25, 25, 24, 3, 0, 0],
      [3, 24, 25, 24, 26, 26, 24, 25, 24, 3, 0, 0],
      [3, 24, 24, 24, 27, 27, 24, 24, 24, 3, 0, 0],
      [0, 3, 24, 24, 24, 24, 24, 24, 3, 0, 0, 0],
      [0, 3, 25, 3, 3, 3, 3, 25, 3, 0, 0, 0],
      [0, 3, 25, 3, 0, 0, 3, 25, 3, 0, 0, 0],
      [0, 0, 3, 25, 25, 25, 25, 3, 0, 0, 0, 0],
    ],
  },
  {
    rows: [
      [0, 0, 0, 3, 3, 3, 3, 0, 0, 0, 0, 0],
      [0, 0, 3, 24, 25, 25, 24, 3, 0, 0, 0, 0],
      [0, 3, 24, 25, 24, 24, 25, 24, 3, 0, 0, 0],
      [0, 3, 24, 24, 26, 26, 24, 24, 3, 0, 0, 0],
      [0, 3, 24, 24, 24, 24, 24, 24, 3, 0, 0, 0],
      [0, 3, 24, 27, 24, 24, 27, 24, 3, 0, 0, 0],
      [0, 3, 25, 24, 24, 24, 24, 25, 3, 0, 0, 0],
      [0, 0, 3, 3, 25, 25, 3, 3, 0, 0, 0, 0],
      [0, 0, 3, 25, 25, 25, 25, 3, 0, 0, 0, 0],
    ],
  },
];

export const HELMETS = [
  {
    rows: [
      [0, 0, 0, 3, 3, 3, 3, 3, 0, 0, 0, 0],
      [0, 0, 3, 25, 25, 25, 25, 25, 3, 0, 0, 0],
      [0, 3, 25, V, V, V, V, V, 25, 3, 0, 0],
      [0, 3, 25, V, 10, 10, V, V, 25, 3, 0, 0],
      [0, 3, 25, V, V, V, V, V, 25, 3, 0, 0],
      [0, 0, 3, 25, 25, 25, 25, 25, 3, 0, 0, 0],
      [0, 0, 0, 3, 3, 3, 3, 3, 0, 0, 0, 0],
    ],
  },
  {
    rows: [
      [0, 0, 3, 3, 3, 3, 3, 3, 3, 0, 0, 0],
      [0, 3, 25, 25, 25, 25, 25, 25, 25, 3, 0, 0],
      [3, 25, V, V, V, V, V, V, V, 25, 3, 0],
      [3, 25, V, 10, 10, 10, 10, V, V, 25, 3, 0],
      [0, 3, 25, 25, 25, 25, 25, 25, 25, 3, 0, 0],
      [0, 0, 3, 3, 3, 3, 3, 3, 3, 0, 0, 0],
    ],
  },
  {
    rows: [
      [0, 0, 0, 0, 3, 27, 3, 0, 0, 0, 0, 0],
      [0, 0, 0, 3, 25, 27, 25, 3, 0, 0, 0, 0],
      [0, 0, 3, 25, 25, 25, 25, 25, 3, 0, 0, 0],
      [0, 3, 25, V, V, V, V, V, 25, 3, 0, 0],
      [0, 3, 25, V, 27, V, 27, V, 25, 3, 0, 0],
      [0, 0, 3, 25, 25, 25, 25, 25, 3, 0, 0, 0],
      [0, 0, 0, 3, 3, 3, 3, 3, 0, 0, 0, 0],
    ],
  },
];

export const VISOR_OVERLAY = [
  null,
  {
    rows: [
      [0, 0, 0, 0, 27, 27, 27, 0, 0, 0, 0, 0],
      [0, 0, 0, 27, 27, 27, 27, 27, 0, 0, 0, 0],
    ],
    oy: 2,
  },
  {
    rows: [
      [0, 0, 0, 0, 10, 0, 10, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 10, 0, 0, 0, 0, 0, 0],
    ],
    oy: 3,
  },
];

/** ~32x14 fighter, facing right */
export const SHIP_BASE = {
  rows: [
    [0, 0, 0, 0, 0, 0, 0, 0, 0, 3, 3, 34, 34, 3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    [0, 0, 0, 0, 0, 0, 0, 0, 3, 32, 33, 31, 31, 34, 3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    [0, 0, 0, 0, 0, 3, 34, 3, 32, 33, 31, 31, 31, 31, 34, 3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    [0, 0, 0, 3, 34, 33, 31, 31, 31, 31, 31, 10, 31, 31, 33, 34, 3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    [0, 3, 34, 33, 31, 31, 31, 31, 31, 31, 31, 31, 31, 31, 31, 33, 34, 3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    [3, 34, 33, 31, 31, 31, 31, 31, 31, 31, 31, 31, 31, 31, 31, 31, 33, 34, 3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    [3, 32, 33, 31, 31, 31, 31, 31, 31, 31, 31, 31, 31, 31, 31, 31, 33, 32, 3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    [0, 3, 32, 33, 31, 31, 31, 31, 31, 31, 31, 31, 31, 31, 33, 32, 3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    [0, 0, 3, 32, 32, 33, 33, 31, 31, 33, 33, 32, 32, 3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    [0, 0, 0, 3, 3, 32, 27, 27, 27, 32, 3, 3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  ],
};

export const SHIP_TRIMS = [
  null,
  {
    rows: [
      [0, 0, 0, 0, 27, 0, 0, 0, 0, 27, 0, 0, 0, 0, 0, 27, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 27, 0, 0, 0, 0, 0, 0, 27, 0, 0, 0, 0, 0, 27, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    ],
    oy: 2,
  },
  {
    rows: [
      [0, 0, 0, 0, 0, 47, 0, 0, 0, 47, 0, 0, 0, 0, 0, 47, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 47, 0, 0, 0, 0, 0, 47, 0, 0, 0, 0, 0, 47, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 47, 0, 0, 0, 0, 0, 0, 0, 47, 0, 0, 0, 0, 0, 47, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    ],
    oy: 4,
  },
];

export const THRUST_FRAMES = [
  [
    [0, 0, 19, 0, 0],
    [0, 19, 18, 19, 0],
    [19, 18, 15, 18, 19],
    [0, 19, 18, 19, 0],
    [0, 0, 19, 0, 0],
  ],
  [
    [0, 19, 0, 19, 0],
    [19, 0, 18, 0, 19],
    [0, 18, 15, 18, 0],
    [0, 19, 0, 0, 19],
    [0, 0, 0, 19, 0],
  ],
  [
    [0, 0, 0, 19, 0],
    [0, 18, 18, 0, 19],
    [19, 0, 15, 18, 0],
    [0, 19, 0, 18, 0],
    [0, 0, 19, 0, 0],
  ],
];

export function mapSuit(ci, suitIdx) {
  const p = SUIT_PALETTES[suitIdx];
  if (ci === 3) return 3;
  if (ci === 24) return p[0];
  if (ci === 25) return p[1];
  if (ci === 26) return p[2];
  if (ci === 27) return p[3];
  if (ci === V) return 33;
  if (ci === 10) return 10;
  return ci;
}

export function mapShip(ci, shipIdx, trimIdx) {
  const p = SHIP_PALETTES[shipIdx];
  const trimColor = trimIdx === 2 ? 47 : p[3];
  if (ci === 3) return 3;
  if (ci === 31) return p[0];
  if (ci === 32) return p[1];
  if (ci === 33) return p[2];
  if (ci === 34) return trimIdx === 1 ? p[3] : trimColor;
  if (ci === 27) return p[3];
  if (ci === 47) return 47;
  if (ci === 10) return 10;
  return ci;
}

export function drawPilotPortrait(r, pilot, cx, cy, scale = 2) {
  const body = BODIES[pilot.body % BODIES.length];
  const helm = HELMETS[pilot.helmet % HELMETS.length];
  const map = (c) => mapSuit(c, pilot.suit);
  const hw = helm.rows[0].length;
  const hh = helm.rows.length;
  const bw = body.rows[0].length;
  const totalH = (hh + body.rows.length) * scale;
  const helmY = cy - (totalH / 2) | 0;
  const bodyY = helmY + hh * scale;
  r.spriteCentered(helm, cx, helmY + (hh * scale) / 2, map, scale);
  r.spriteCentered(body, cx, bodyY + (body.rows.length * scale) / 2, map, scale);
  const vis = VISOR_OVERLAY[pilot.visor % VISOR_OVERLAY.length];
  if (vis) {
    const vx = cx - ((vis.rows[0].length * scale) / 2) | 0;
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
  drawPilotPortrait(r, pilot, dx + 14, dy + 18, 1);
}

export function drawShip(r, pilot, dx, dy, thrustFrame = 0) {
  const map = (c) => mapShip(c, pilot.ship, pilot.trim);
  r.spriteRecolor(SHIP_BASE, dx, dy, map);
  const tr = SHIP_TRIMS[pilot.trim % SHIP_TRIMS.length];
  if (tr) {
    for (let y = 0; y < tr.rows.length; y++) {
      for (let x = 0; x < tr.rows[y].length; x++) {
        const c = tr.rows[y][x];
        if (c) r.px(dx + x, dy + y + (tr.oy || 0), map(c));
      }
    }
  }
  const tf = THRUST_FRAMES[thrustFrame % THRUST_FRAMES.length];
  const ty0 = dy + 4;
  const tx0 = dx - 6;
  for (let y = 0; y < tf.length; y++) {
    for (let x = 0; x < tf[y].length; x++) {
      const c = tf[y][x];
      if (c) r.px(tx0 + x, ty0 + y, c);
    }
  }
}

export const SHIP_W = SHIP_BASE.rows[0].length;
export const SHIP_H = SHIP_BASE.rows.length;