/**
 * Native SNES-scale sprites — hand-placed pixels, no tiny-then-scale pilots.
 * Suit 24-27, hull 28-31, outline 12, canopy glass 33-35, skin 16-18, scuff 41-42
 */

export const SUIT_PALETTES = [
  [24, 25, 26, 27],
  [28, 29, 30, 31],
  [12, 13, 14, 15],
  [36, 37, 38, 39],
];

export const SHIP_PALETTES = [
  [29, 30, 31, 33],
  [15, 16, 17, 19],
  [25, 26, 27, 18],
  [37, 38, 39, 19],
];

export const OPTION_NAMES = {
  body: ['SLIM', 'BROAD', 'STOCKY'],
  helmet: ['DOME', 'BOX', 'COMMS'],
  suit: ['FOREST', 'COBALT', 'RUST', 'PLUM'],
  ship: ['COBALT', 'RUST', 'JADE', 'PLUM'],
  visor: ['CLEAR', 'AMBER', 'TINTED'],
  trim: ['PLAIN', 'RAILS', 'STRIPE'],
};

export function mapSuit(ci, suitIdx) {
  const p = SUIT_PALETTES[suitIdx];
  if (ci === 3 || ci === 12) return 12;
  if (ci === 24) return p[0];
  if (ci === 25) return p[1];
  if (ci === 26) return p[2];
  if (ci === 27) return p[3];
  return ci;
}

export function mapShip(ci, shipIdx, trimIdx) {
  const p = SHIP_PALETTES[shipIdx];
  if (ci === 3 || ci === 12) return 12;
  if (ci === 28) return p[0];
  if (ci === 29) return p[1];
  if (ci === 30) return p[2];
  if (ci === 31) return p[3];
  if (ci === 18) return trimIdx === 2 ? 19 : p[3];
  if (ci === 19) return 19;
  if (ci === 27) return p[3];
  return ci;
}

function put(r, x, y, c, map) {
  if (!c) return;
  r.px(x, y, map ? map(c) : c);
}

function blit(r, rows, ox, oy, map) {
  for (let y = 0; y < rows.length; y++) {
    const row = rows[y];
    for (let x = 0; x < row.length; x++) put(r, ox + x, oy + y, row[x], map);
  }
}

/** ~38x16 fighter: canopy, fins, nozzles, panels, rivets, scuffs */
export const SHIP_BASE = {
  rows: [
    /* 0 */ [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 12, 18, 18, 12, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    /* 1 */ [0, 0, 0, 0, 0, 0, 0, 0, 0, 12, 29, 30, 30, 18, 12, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    /* 2 */ [0, 0, 0, 0, 0, 12, 18, 12, 12, 29, 30, 28, 28, 30, 18, 12, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    /* 3 */ [0, 0, 0, 12, 18, 30, 28, 28, 28, 28, 28, 35, 35, 28, 30, 18, 12, 12, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    /* 4 */ [0, 12, 18, 30, 28, 28, 28, 28, 28, 28, 28, 11, 35, 28, 28, 30, 18, 18, 12, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    /* 5 */ [12, 18, 30, 28, 28, 42, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 30, 18, 18, 12, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    /* 6 */ [12, 29, 30, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 42, 28, 28, 30, 29, 18, 12, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    /* 7 */ [0, 12, 29, 30, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 30, 29, 12, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    /* 8 */ [0, 0, 12, 29, 29, 30, 30, 28, 28, 30, 30, 29, 29, 12, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    /* 9 */ [0, 0, 0, 12, 12, 29, 27, 27, 27, 29, 12, 12, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    /*10 upper fin tip already in rows 0-2; lower fin: */
    [0, 0, 0, 0, 0, 12, 18, 12, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    [0, 0, 0, 0, 0, 0, 12, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  ],
};

/* Real ~36px silhouette — every column has hull content */
SHIP_BASE.rows = [
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 12, 18, 18, 12, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 12, 12, 29, 30, 30, 18, 12, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 12, 18, 12, 12, 29, 30, 28, 28, 30, 30, 18, 12, 12, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 12, 18, 30, 28, 28, 28, 28, 28, 28, 35, 35, 28, 30, 18, 18, 12, 12, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, 0, 12, 18, 30, 28, 28, 28, 28, 28, 28, 28, 11, 35, 28, 28, 28, 30, 18, 18, 18, 12, 12, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, 12, 18, 30, 28, 28, 42, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 30, 18, 18, 18, 18, 12, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  [12, 18, 30, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 42, 28, 28, 28, 28, 28, 30, 29, 18, 18, 12, 12, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  [12, 29, 30, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 30, 29, 29, 12, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, 12, 29, 30, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 30, 29, 12, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, 0, 12, 29, 29, 30, 30, 28, 28, 28, 28, 30, 30, 29, 29, 12, 12, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, 12, 12, 29, 27, 27, 27, 27, 29, 12, 12, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 12, 18, 12, 0, 0, 12, 18, 12, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 12, 0, 0, 0, 0, 12, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
];
SHIP_BASE.rows = SHIP_BASE.rows.map((row) => row.slice(0, 36));

export const SHIP_TRIMS = [
  null,
  {
    oy: 3,
    rows: [
      [0, 0, 0, 0, 0, 18, 0, 0, 0, 18, 0, 0, 0, 0, 0, 18, 0, 0, 0, 18, 0, 0, 18, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 18, 0, 0, 0, 0, 0, 18, 0, 0, 0, 0, 0, 18, 0, 0, 0, 18, 0, 0, 18, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    ],
  },
  {
    oy: 5,
    rows: [
      [0, 0, 0, 0, 0, 0, 19, 0, 0, 0, 19, 0, 0, 0, 0, 19, 0, 0, 0, 19, 0, 0, 0, 19, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 19, 0, 0, 0, 0, 0, 19, 0, 0, 0, 0, 19, 0, 0, 0, 19, 0, 0, 0, 19, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 19, 0, 0, 0, 0, 0, 0, 0, 19, 0, 0, 0, 0, 19, 0, 0, 0, 19, 0, 0, 0, 19, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    ],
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

export const SHIP_W = SHIP_BASE.rows[0].length;
export const SHIP_H = SHIP_BASE.rows.length;

/**
 * Ship draw with optional SNES-style ghost dither, bank, and shield ticks.
 * Solo flight keeps the plain drawShip path.
 */
export function drawShipFx(r, pilot, dx, dy, thrustFrame = 0, opts = {}) {
  const ghost = !!opts.ghost;
  const bank = opts.bank || 0;
  const shield = !!opts.shield;
  if (!ghost && !bank && !shield) {
    drawShip(r, pilot, dx, dy, thrustFrame);
    return;
  }
  const orig = r.px;
  const midY = dy + (SHIP_H >> 1);
  try {
    r.px = (x, y, c) => {
      if (ghost && (x + y * 2) % 3 === 0) return;
      const shear = bank ? Math.round((y - midY) * bank * 0.28) : 0;
      orig.call(r, x + shear, y, c);
    };
    drawShip(r, pilot, dx, dy, thrustFrame);
  } finally {
    r.px = orig;
  }
  if (shield) {
    const x0 = dx - 1;
    const y0 = dy - 1;
    const x1 = dx + SHIP_W;
    const y1 = dy + SHIP_H;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const edge = x === x0 || x === x1 || y === y0 || y === y1;
        if (edge && ((x + y) & 1) === 0) r.px(x, y, 34);
      }
    }
  }
  if (ghost) {
    r.px(dx + SHIP_W - 2, dy + 4, 21);
    r.px(dx + SHIP_W - 1, dy + 5, 23);
  }
}

export function drawShip(r, pilot, dx, dy, thrustFrame = 0) {
  const map = (c) => mapShip(c, pilot.ship, pilot.trim);
  blit(r, SHIP_BASE.rows, dx, dy, map);
  /* panel line + rivets */
  put(r, dx + 8, dy + 5, 12, map);
  put(r, dx + 14, dy + 6, 31, map);
  put(r, dx + 10, dy + 4, 11, map);
  const tr = SHIP_TRIMS[pilot.trim % SHIP_TRIMS.length];
  if (tr) blit(r, tr.rows, dx, dy + (tr.oy || 0), map);
  const tf = THRUST_FRAMES[thrustFrame % 3];
  for (let y = 0; y < tf.length; y++) {
    for (let x = 0; x < tf[y].length; x++) {
      if (tf[y][x]) r.px(dx - 5 + x, dy + 4 + y, tf[y][x]);
    }
  }
}

export function drawShipScaled(r, pilot, dx, dy, thrustFrame, scale = 1) {
  if (scale === 1) {
    drawShip(r, pilot, dx, dy, thrustFrame);
    return;
  }
  const map = (c) => mapShip(c, pilot.ship, pilot.trim);
  r.spriteRecolor(SHIP_BASE, dx, dy, map, false, scale);
  const tr = SHIP_TRIMS[pilot.trim % SHIP_TRIMS.length];
  if (tr) {
    for (let y = 0; y < tr.rows.length; y++) {
      for (let x = 0; x < tr.rows[y].length; x++) {
        const c = tr.rows[y][x];
        if (c) r.rect(dx + x * scale, dy + (y + (tr.oy || 0)) * scale, scale, scale, map(c));
      }
    }
  }
  const tf = THRUST_FRAMES[thrustFrame % 3];
  for (let y = 0; y < tf.length; y++) {
    for (let x = 0; x < tf[y].length; x++) {
      if (tf[y][x]) r.rect(dx - 5 * scale + x * scale, dy + 4 * scale + y * scale, scale, scale, tf[y][x]);
    }
  }
}

/* ---- Pilot: native ~48x64 composed ---- */

function suitMap(pilot) {
  return (c) => mapSuit(c, pilot.suit);
}

function visorColors(pilot) {
  if (pilot.visor === 1) return { glass: 18, hi: 19, face: 16 };
  if (pilot.visor === 2) return { glass: 30, hi: 11, face: 13 };
  return { glass: 34, hi: 35, face: 17 };
}

/** Hand-drawn HUD bust ~22x20 — helmeted head + shoulders only */
export function drawHudBust(r, pilot, ox, oy, blink = false) {
  const m = suitMap(pilot);
  const v = visorColors(pilot);
  /* roundish helmet outline */
  const mask = [
    '....######....',
    '...########...',
    '..##########..',
    '.############.',
    '.############.',
    '.############.',
    '.############.',
    '.############.',
    '..##########..',
    '...########...',
    '....######....',
  ];
  const boxExtra = pilot.helmet === 1;
  for (let y = 0; y < mask.length; y++) {
    for (let x = 0; x < 14; x++) {
      if (mask[y][x] !== '#') continue;
      let xx = ox + 3 + x;
      if (boxExtra && (x === 0 || x === 13)) {
        put(r, xx - 1, oy + y, 12, m);
        put(r, xx + 1, oy + y, 12, m);
      }
      const edge =
        x === 0 ||
        x === 13 ||
        y === 0 ||
        y === mask.length - 1 ||
        mask[y][x - 1] !== '#' ||
        mask[y][x + 1] !== '#';
      put(r, xx, oy + y, edge ? 12 : y < 2 ? 26 : 25, m);
    }
  }
  if (pilot.helmet === 2) {
    put(r, ox + 9, oy - 2, 27, m);
    put(r, ox + 10, oy - 2, 12, m);
    put(r, ox + 9, oy - 1, 27, m);
    put(r, ox + 10, oy - 1, 19, m);
  }
  /* visor band */
  for (let y = 3; y <= 7; y++) {
    for (let x = 5; x <= 14; x++) put(r, ox + x, oy + y, v.glass, m);
  }
  put(r, ox + 6, oy + 3, v.hi, m);
  put(r, ox + 7, oy + 3, v.hi, m);
  put(r, ox + 6, oy + 4, v.hi, m);
  if (!blink) {
    put(r, ox + 8, oy + 5, v.face, m);
    put(r, ox + 9, oy + 5, 13, m);
    put(r, ox + 12, oy + 5, v.face, m);
    put(r, ox + 13, oy + 5, 13, m);
    put(r, ox + 10, oy + 6, 13, m);
  } else {
    put(r, ox + 8, oy + 5, 12, m);
    put(r, ox + 12, oy + 5, 12, m);
  }
  /* collar + shoulders */
  for (let x = 2; x < 18; x++) {
    put(r, ox + x, oy + 12, 12, m);
    put(r, ox + x, oy + 13, 27, m);
    put(r, ox + x, oy + 14, 25, m);
    put(r, ox + x, oy + 15, 24, m);
  }
  put(r, ox + 1, oy + 14, 12, m);
  put(r, ox + 18, oy + 14, 12, m);
  put(r, ox + 15, oy + 14, 42, m);
}

/**
 * Full Pilot Bay figure ~48x64 native.
 * body: 0 slim, 1 broad, 2 stocky
 */
export function drawPilotFull(r, pilot, left, top, t = 0) {
  const m = suitMap(pilot);
  const v = visorColors(pilot);
  const bob = Math.sin(t * 2.2) > 0 ? 0 : 1;
  const blink = Math.floor(t * 1.4) % 17 === 0;
  const y0 = top + bob;
  const body = pilot.body % 3;
  const shoulderW = body === 1 ? 22 : body === 2 ? 20 : 18;
  const torsoW = body === 1 ? 18 : body === 2 ? 20 : 16;
  const cx = left + 24;

  /* boots */
  const bootY = y0 + 54;
  for (let i = 0; i < 2; i++) {
    const bx = cx - 10 + i * 12;
    for (let x = 0; x < 8; x++) {
      put(r, bx + x, bootY, 12, m);
      put(r, bx + x, bootY + 1, 24, m);
      put(r, bx + x, bootY + 2, 25, m);
      put(r, bx + x, bootY + 3, 24, m);
      put(r, bx + x, bootY + 4, 12, m);
    }
    put(r, bx + 1, bootY + 2, 42, m);
  }

  /* legs */
  for (let ly = 0; ly < 14; ly++) {
    for (let i = 0; i < 2; i++) {
      const lx = cx - 8 + i * 10;
      put(r, lx, y0 + 40 + ly, 12, m);
      put(r, lx + 1, y0 + 40 + ly, 25, m);
      put(r, lx + 2, y0 + 40 + ly, 26, m);
      put(r, lx + 3, y0 + 40 + ly, 25, m);
      put(r, lx + 4, y0 + 40 + ly, 12, m);
      if (ly === 6) put(r, lx + 2, y0 + 40 + ly, 12, m); /* seam */
    }
  }

  /* belt */
  for (let x = -torsoW / 2; x <= torsoW / 2; x++) {
    put(r, cx + x, y0 + 38, 12, m);
    put(r, cx + x, y0 + 39, 27, m);
  }
  put(r, cx, y0 + 39, 19, m);

  /* torso */
  const tw = torsoW | 0;
  for (let ty = 0; ty < 18; ty++) {
    for (let x = -tw / 2; x <= tw / 2; x++) {
      const edge = Math.abs(x) >= tw / 2 - 0.5;
      let c = edge ? 12 : ty < 3 ? 26 : 25;
      if (ty === 8 && Math.abs(x) < 3) c = 27; /* chest patch */
      if (ty === 12 && x === 0) c = 12; /* seam */
      if (ty === 5 && x === 4) c = 42; /* scuff */
      put(r, cx + x, y0 + 20 + ty, c, m);
    }
  }

  /* arms */
  const armX0 = cx - shoulderW / 2 - 2;
  const armX1 = cx + shoulderW / 2 - 2;
  for (let ay = 0; ay < 16; ay++) {
    for (let a = 0; a < 2; a++) {
      const ax = a === 0 ? armX0 : armX1;
      put(r, ax, y0 + 22 + ay, 12, m);
      put(r, ax + 1, y0 + 22 + ay, 25, m);
      put(r, ax + 2, y0 + 22 + ay, 26, m);
      put(r, ax + 3, y0 + 22 + ay, 12, m);
      if (ay === 8) put(r, ax + 1, y0 + 22 + ay, 12, m);
    }
  }
  /* gloves */
  for (let a = 0; a < 2; a++) {
    const ax = a === 0 ? armX0 : armX1;
    for (let gx = 0; gx < 4; gx++) {
      put(r, ax + gx, y0 + 38, 24, m);
      put(r, ax + gx, y0 + 39, 12, m);
    }
  }

  /* shoulders */
  for (let x = -shoulderW / 2; x <= shoulderW / 2; x++) {
    put(r, cx + x, y0 + 18, 12, m);
    put(r, cx + x, y0 + 19, 26, m);
    put(r, cx + x, y0 + 20, 25, m);
  }

  /* helmet */
  const hw = pilot.helmet === 1 ? 20 : 18;
  const hh = pilot.helmet === 1 ? 16 : 15;
  const hx0 = cx - (hw / 2) | 0;
  for (let hy = 0; hy < hh; hy++) {
    for (let hx = 0; hx < hw; hx++) {
      const edge = hx === 0 || hx === hw - 1 || hy === 0 || hy === hh - 1;
      put(r, hx0 + hx, y0 + 2 + hy, edge ? 12 : hy < 3 ? 26 : 25, m);
    }
  }
  if (pilot.helmet === 2) {
    put(r, cx, y0 - 1, 27, m);
    put(r, cx, y0, 27, m);
    put(r, cx, y0 + 1, 12, m);
    put(r, cx + 1, y0, 19, m);
  }
  /* visor window */
  const vw = hw - 6;
  const vx0 = cx - (vw / 2) | 0;
  for (let vy = 0; vy < 7; vy++) {
    for (let vx = 0; vx < vw; vx++) {
      put(r, vx0 + vx, y0 + 5 + vy, v.glass, m);
    }
  }
  /* reflection */
  put(r, vx0 + 1, y0 + 6, v.hi, m);
  put(r, vx0 + 2, y0 + 6, v.hi, m);
  put(r, vx0 + 1, y0 + 7, v.hi, m);
  if (!blink) {
    put(r, cx - 3, y0 + 7, v.face, m);
    put(r, cx - 2, y0 + 7, 13, m);
    put(r, cx + 2, y0 + 7, v.face, m);
    put(r, cx + 3, y0 + 7, 13, m);
    put(r, cx, y0 + 9, 13, m);
  } else {
    put(r, cx - 3, y0 + 7, 12, m);
    put(r, cx + 2, y0 + 7, 12, m);
  }
  /* neck */
  put(r, cx - 2, y0 + 16, 24, m);
  put(r, cx - 1, y0 + 16, 25, m);
  put(r, cx, y0 + 16, 25, m);
  put(r, cx + 1, y0 + 16, 25, m);
  put(r, cx + 2, y0 + 16, 24, m);
}

/** @deprecated path for old call sites — HUD uses bust */
export function drawPilotPortrait(r, pilot, cx, cy, _scale = 1) {
  drawHudBust(r, pilot, (cx - 10) | 0, (cy - 9) | 0, false);
}

export function drawPilot(r, pilot, dx, dy) {
  drawHudBust(r, pilot, dx, dy, false);
}