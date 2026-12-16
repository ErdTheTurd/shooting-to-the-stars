/** Large readable hazards — lumpy asteroids, chunky comets, banded planets */

const ASTEROIDS = [
  {
    rows: [
      [0, 0, 0, 0, 3, 41, 41, 42, 3, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 3, 41, 42, 42, 42, 41, 42, 3, 0, 0, 0, 0, 0],
      [0, 0, 3, 41, 42, 43, 42, 42, 42, 41, 41, 3, 0, 0, 0, 0],
      [0, 3, 41, 42, 40, 40, 42, 43, 42, 42, 42, 41, 3, 0, 0, 0],
      [3, 41, 42, 40, 40, 42, 42, 42, 40, 42, 41, 41, 3, 0, 0, 0],
      [3, 41, 42, 42, 42, 43, 42, 42, 42, 41, 42, 3, 0, 0, 0, 0],
      [0, 3, 41, 42, 43, 42, 42, 41, 41, 3, 0, 0, 0, 0, 0, 0],
      [0, 0, 3, 41, 41, 42, 41, 3, 0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 3, 3, 41, 3, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    ],
    r: 11,
  },
  {
    rows: [
      [0, 0, 3, 41, 42, 41, 3, 0, 0, 0, 0, 0, 0, 0],
      [0, 3, 41, 42, 43, 42, 42, 41, 3, 0, 0, 0, 0, 0],
      [3, 41, 42, 40, 42, 42, 43, 42, 41, 3, 0, 0, 0, 0],
      [3, 42, 42, 42, 43, 40, 42, 42, 42, 41, 3, 0, 0, 0],
      [0, 3, 41, 42, 42, 42, 41, 41, 3, 0, 0, 0, 0, 0],
      [0, 0, 3, 41, 41, 42, 3, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 3, 3, 3, 0, 0, 0, 0, 0, 0, 0, 0],
    ],
    r: 9,
  },
];

const COMET_HEAD = {
  rows: [
    [0, 0, 0, 3, 3, 19, 3, 0, 0],
    [0, 0, 3, 19, 18, 18, 19, 3, 0],
    [0, 3, 19, 18, 23, 18, 18, 19, 3],
    [0, 3, 19, 18, 23, 23, 18, 19, 3],
    [0, 0, 3, 19, 18, 18, 19, 3, 0],
    [0, 0, 0, 3, 3, 3, 3, 0, 0],
  ],
  r: 8,
};

const STAR_CORE = {
  rows: [
    [0, 0, 0, 0, 19, 0, 0, 0, 0],
    [0, 0, 0, 19, 18, 19, 0, 0, 0],
    [0, 0, 19, 18, 23, 18, 19, 0, 0],
    [0, 19, 18, 23, 11, 23, 18, 19, 0],
    [19, 18, 23, 11, 23, 11, 23, 18, 19],
    [0, 19, 18, 23, 11, 23, 18, 19, 0],
    [0, 0, 19, 18, 23, 18, 19, 0, 0],
    [0, 0, 0, 19, 18, 19, 0, 0, 0],
    [0, 0, 0, 0, 19, 0, 0, 0, 0],
  ],
  r: 9,
};

function blit(r, spr, ox, oy) {
  for (let y = 0; y < spr.rows.length; y++) {
    for (let x = 0; x < spr.rows[y].length; x++) {
      const c = spr.rows[y][x];
      if (c) r.px(ox + x, oy + y, c);
    }
  }
}

export function hazardRadius(type) {
  if (type === 'planet') return 14;
  if (type === 'asteroid') return 10;
  if (type === 'comet') return 8;
  if (type === 'star') return 9;
  return 8;
}

export function drawHazard(r, h, t) {
  const x = h.x | 0;
  const y = h.y | 0;
  if (h.type === 'asteroid') {
    const spr = ASTEROIDS[h.variant % ASTEROIDS.length];
    blit(r, spr, x - 7, y - 4);
    return;
  }
  if (h.type === 'comet') {
    const ox = x - 4;
    const oy = y - 2;
    blit(r, COMET_HEAD, ox, oy);
    const ph = h.tailPhase;
    for (let i = 0; i < 8; i++) {
      const wob = ((Math.sin(ph + i * 0.9) * 2.2) | 0) + (i % 3) - 1;
      const tx = ox - 3 - i * 3 - (i % 2);
      const ty = oy + 2 + wob;
      const c = i < 2 ? 19 : i < 4 ? 18 : i < 6 ? 16 : 14;
      r.px(tx, ty, c);
      r.px(tx, ty + 1, c - 1 > 12 ? c - 1 : 13);
      if (i % 2 === 0) r.px(tx - 1, ty + (i % 3), 14);
    }
    return;
  }
  if (h.type === 'star') {
    const pulse = 0.5 + 0.5 * Math.sin(t * 5 + h.phase);
    if (pulse > 0.55) {
      for (let i = -6; i <= 6; i++) {
        if (i && Math.abs(i) > 2) {
          r.px(x + i, y, 19);
          r.px(x, y + i, 19);
        }
      }
      r.px(x - 5, y - 5, 18);
      r.px(x + 5, y - 5, 18);
      r.px(x - 5, y + 5, 18);
      r.px(x + 5, y + 5, 18);
    }
    blit(r, STAR_CORE, x - 4, y - 4);
    return;
  }
  if (h.type === 'planet') drawPlanetHazard(r, x, y, h.bandPhase || 0, h.variant || 0);
}

function drawPlanetHazard(r, cx, cy, band, variant) {
  const R = 14;
  const base = [29, 25, 15, 38][variant % 4];
  for (let dy = -R; dy <= R; dy++) {
    for (let dx = -R; dx <= R; dx++) {
      const d2 = dx * dx + dy * dy;
      if (d2 > R * R) continue;
      const atm = d2 > (R - 1) * (R - 1);
      if (atm) {
        r.px(cx + dx, cy + dy, 32);
        continue;
      }
      let c = base;
      const bandRow = ((dy + (band | 0)) / 3) | 0;
      if ((bandRow & 1) === 0) c = base + 1;
      if ((dx + dy * 2) % 5 === 0) c = base + 2;
      /* shade from light top-right */
      if (dx + dy > 6) c = Math.min(base + 2, c + 1);
      if (dx < -5) c = Math.max(base - 1, 12);
      /* surface blotch */
      if (dx * dx + (dy - 2) * (dy - 2) < 9 && (dx + dy) % 2 === 0) c = base - 1;
      r.px(cx + dx, cy + dy, c);
    }
  }
  /* rim highlight */
  r.px(cx + 6, cy - 5, 35);
  r.px(cx + 7, cy - 4, 34);
  r.px(cx + 5, cy - 6, 34);
}