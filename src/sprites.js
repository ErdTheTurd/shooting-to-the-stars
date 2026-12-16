/** Hand-authored pixel parts — palette indices reference suit/ship color slots */

export const SUIT_SLOTS = {
  base: 24,
  shade: 25,
  highlight: 26,
  accent: 27,
};

export const SHIP_SLOTS = {
  hull: 31,
  dark: 32,
  light: 33,
  trim: 34,
};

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

const V = 8; // visor index (cyan family)

export const BODIES = [
  {
    rows: [
      [0, 0, 24, 24, 24, 0, 0],
      [0, 24, 25, 24, 25, 24, 0],
      [24, 25, 24, 24, 24, 25, 24],
      [24, 24, 27, 24, 27, 24, 24],
      [0, 24, 24, 24, 24, 24, 0],
      [0, 0, 25, 24, 25, 0, 0],
    ],
  },
  {
    rows: [
      [0, 0, 24, 24, 0, 0],
      [0, 24, 25, 25, 24, 0],
      [24, 25, 24, 24, 25, 24],
      [24, 24, 27, 27, 24, 24],
      [24, 24, 24, 24, 24, 24],
      [0, 25, 0, 0, 25, 0],
    ],
  },
  {
    rows: [
      [0, 24, 24, 24, 24, 0],
      [24, 25, 24, 24, 25, 24],
      [24, 24, 25, 25, 24, 24],
      [24, 27, 24, 24, 27, 24],
      [0, 24, 24, 24, 24, 0],
      [0, 25, 24, 24, 25, 0],
    ],
  },
];

export const HELMETS = [
  {
    rows: [
      [0, 0, 25, 25, 25, 0, 0],
      [0, 25, V, V, V, 25, 0],
      [25, V, V, 10, V, V, 25],
      [25, V, V, V, V, V, 25],
      [0, 25, 25, 25, 25, 25, 0],
    ],
  },
  {
    rows: [
      [0, 25, 25, 25, 25, 0],
      [25, V, V, V, V, 25],
      [25, V, 10, 10, V, 25],
      [25, 25, 25, 25, 25, 25],
      [0, 0, 25, 25, 0, 0],
    ],
  },
  {
    rows: [
      [0, 0, 25, 25, 25, 25, 0],
      [0, 25, V, V, V, 25, 0],
      [25, V, 27, V, 27, V, 25],
      [0, 25, 25, 25, 25, 0],
    ],
  },
];

export const VISOR_OVERLAY = [
  null,
  { rows: [[0, 0, 27, 27, 0, 0]] },
  { rows: [[0, 10, 0, 0, 10, 0]] },
];

/** Ship facing right */
export const SHIP_BASE = {
  rows: [
    [0, 0, 0, 0, 32, 34, 0, 0, 0, 0, 0, 0],
    [0, 0, 0, 32, 33, 31, 34, 0, 0, 0, 0, 0],
    [0, 0, 32, 33, 31, 31, 31, 34, 0, 0, 0, 0],
    [0, 32, 33, 31, 31, 10, 31, 31, 34, 0, 0, 0],
    [34, 33, 31, 31, 31, 31, 31, 31, 33, 34, 0, 0],
    [0, 32, 33, 31, 31, 31, 31, 33, 32, 0, 0, 0],
    [0, 0, 32, 32, 33, 33, 32, 32, 0, 0, 0, 0],
    [0, 0, 0, 27, 27, 27, 0, 0, 0, 0, 0, 0],
  ],
};

export const SHIP_TRIMS = [
  null,
  {
    rows: [
      [0, 0, 0, 0, 0, 27, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 27, 0, 0, 0, 0, 0],
    ],
    oy: 1,
  },
  {
    rows: [
      [0, 0, 0, 0, 47, 0, 47, 0, 0, 0, 0, 0],
      [0, 0, 0, 47, 0, 0, 0, 47, 0, 0, 0, 0],
    ],
    oy: 3,
  },
];

export const THRUST_FRAMES = [
  [
    [0, 19, 0],
    [19, 18, 19],
    [0, 19, 0],
  ],
  [
    [19, 0, 19],
    [0, 18, 0],
    [19, 0, 0],
  ],
  [
    [0, 0, 19],
    [18, 18, 0],
    [0, 19, 0],
  ],
];

export function mapSuit(ci, suitIdx) {
  const pal = SUIT_PALETTES[suitIdx];
  if (ci === 24) return pal[0];
  if (ci === 25) return pal[1];
  if (ci === 26) return pal[2];
  if (ci === 27) return pal[3];
  if (ci === V) return 33;
  return ci;
}

export function mapShip(ci, shipIdx, trimIdx) {
  const pal = SHIP_PALETTES[shipIdx];
  const trimColor = trimIdx === 1 ? pal[3] : trimIdx === 2 ? 47 : pal[3];
  if (ci === 31) return pal[0];
  if (ci === 32) return pal[1];
  if (ci === 33) return pal[2];
  if (ci === 34) return trimColor;
  if (ci === 27) return pal[3];
  return ci;
}

export function drawPilot(r, pilot, dx, dy) {
  const body = BODIES[pilot.body % BODIES.length];
  r.spriteRecolor(body, dx, dy + 4, (c) => mapSuit(c, pilot.suit));
  const helm = HELMETS[pilot.helmet % HELMETS.length];
  r.spriteRecolor(helm, dx, dy, (c) => mapSuit(c, pilot.suit));
  const vis = VISOR_OVERLAY[pilot.visor % VISOR_OVERLAY.length];
  if (vis) r.sprite(vis, dx, dy + 1);
}

export function drawShip(r, pilot, dx, dy, thrustFrame = 0) {
  r.spriteRecolor(SHIP_BASE, dx, dy, (c) => mapShip(c, pilot.ship, pilot.trim));
  const tr = SHIP_TRIMS[pilot.trim % SHIP_TRIMS.length];
  if (tr) r.sprite(tr, dx, dy + (tr.oy || 0));
  const tf = THRUST_FRAMES[thrustFrame % THRUST_FRAMES.length];
  for (let y = 0; y < tf.length; y++) {
    for (let x = 0; x < tf[y].length; x++) {
      const c = tf[y][x];
      if (c) r.px(dx - 3 + x, dy + 3 + y, c);
    }
  }
}

export const HAZARD_SPRITES = {
  asteroid: {
    rows: [
      [0, 0, 43, 43, 44, 0, 0],
      [0, 43, 44, 42, 44, 43, 0],
      [43, 44, 42, 42, 42, 44, 43],
      [43, 42, 42, 45, 42, 42, 44],
      [0, 43, 44, 42, 44, 43, 0],
      [0, 0, 43, 43, 43, 0, 0],
    ],
    r: 5,
  },
  planet: {
    rows: [
      [0, 0, 0, 31, 31, 31, 0, 0, 0],
      [0, 0, 31, 32, 32, 32, 31, 0, 0],
      [0, 31, 32, 33, 32, 32, 33, 31, 0],
      [31, 32, 33, 33, 34, 33, 33, 32, 31],
      [31, 32, 32, 34, 34, 34, 32, 32, 31],
      [0, 31, 32, 32, 32, 32, 32, 31, 0],
      [0, 0, 31, 31, 31, 31, 31, 0, 0],
    ],
    r: 10,
  },
  star: {
    rows: [
      [0, 0, 0, 23, 0, 0, 0],
      [0, 0, 23, 22, 23, 0, 0],
      [0, 23, 22, 10, 22, 23, 0],
      [23, 22, 10, 15, 10, 22, 23],
      [0, 23, 22, 10, 22, 23, 0],
      [0, 0, 23, 22, 23, 0, 0],
      [0, 0, 0, 23, 0, 0, 0],
    ],
    r: 6,
  },
  comet: {
    rows: [
      [0, 0, 0, 0, 9, 0],
      [0, 0, 0, 9, 8, 9],
      [0, 0, 9, 8, 7, 8],
      [0, 9, 8, 7, 6, 7],
      [9, 8, 7, 6, 5, 0],
      [8, 7, 6, 5, 0, 0],
      [7, 6, 5, 0, 0, 0],
    ],
    r: 5,
  },
};