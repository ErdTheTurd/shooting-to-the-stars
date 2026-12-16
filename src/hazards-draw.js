/** Large readable hazards — drawn with hand-placed pixels + light animation */

const ASTEROID = {
  rows: [
    [0, 0, 0, 3, 3, 3, 43, 43, 3, 0, 0, 0, 0],
    [0, 0, 3, 43, 44, 44, 44, 43, 43, 3, 0, 0, 0],
    [0, 3, 43, 44, 42, 42, 44, 44, 43, 43, 3, 0, 0],
    [3, 43, 44, 42, 45, 42, 42, 44, 44, 43, 43, 3, 0],
    [3, 43, 44, 42, 42, 42, 45, 44, 43, 43, 43, 3, 0],
    [0, 3, 43, 44, 44, 42, 44, 43, 43, 3, 0, 0, 0],
    [0, 0, 3, 43, 43, 43, 43, 3, 0, 0, 0, 0, 0],
  ],
  r: 9,
};

const COMET_HEAD = {
  rows: [
    [0, 0, 0, 3, 3, 9, 3, 0, 0],
    [0, 0, 3, 9, 8, 8, 9, 3, 0],
    [0, 3, 9, 8, 7, 8, 8, 9, 3],
    [0, 3, 9, 8, 7, 7, 8, 9, 3],
    [0, 0, 3, 9, 8, 8, 9, 3, 0],
    [0, 0, 0, 3, 3, 3, 3, 0, 0],
  ],
  r: 7,
};

const STAR_CORE = {
  rows: [
    [0, 0, 0, 0, 23, 0, 0, 0, 0],
    [0, 0, 0, 23, 22, 23, 0, 0, 0],
    [0, 0, 23, 22, 10, 22, 23, 0, 0],
    [0, 23, 22, 10, 15, 10, 22, 23, 0],
    [23, 22, 10, 15, 10, 15, 10, 22, 23],
    [0, 23, 22, 10, 15, 10, 22, 23, 0],
    [0, 0, 23, 22, 10, 22, 23, 0, 0],
    [0, 0, 0, 23, 22, 23, 0, 0, 0],
    [0, 0, 0, 0, 23, 0, 0, 0, 0],
  ],
  r: 8,
};

function blit(r, spr, ox, oy) {
  for (let y = 0; y < spr.rows.length; y++) {
    for (let x = 0; x < spr.rows[y].length; x++) {
      const c = spr.rows[y][x];
      if (c) r.px(ox + x, oy + y, c);
    }
  }
}

export const HAZARD_META = {
  asteroid: ASTEROID,
  comet: COMET_HEAD,
  star: STAR_CORE,
  planet: { r: 13 },
};

export function drawHazard(r, h, t) {
  const x = h.x | 0;
  const y = h.y | 0;
  if (h.type === 'asteroid') {
    const ox = x - 6;
    const oy = y - 3;
    blit(r, ASTEROID, ox, oy);
    return;
  }
  if (h.type === 'comet') {
    const ox = x - 4;
    const oy = y - 2;
    blit(r, COMET_HEAD, ox, oy);
    const ph = h.tailPhase;
    const tail = [
      [15, 14, 13, 12, 11],
      [14, 13, 12, 11, 10],
      [13, 12, 11, 10, 9],
    ];
    for (let row = 0; row < 3; row++) {
      for (let i = 0; i < 5; i++) {
        const wob = (Math.sin(ph + i * 0.7 + row) * 1.5) | 0;
        const tx = ox - 4 - i * 4;
        const ty = oy + 2 + row + wob;
        const c = tail[row][i];
        r.px(tx, ty, c);
        if (i < 4) r.px(tx - 1, ty + 1, c - 2 > 7 ? c - 2 : 8);
      }
    }
    return;
  }
  if (h.type === 'star') {
    const pulse = 0.5 + 0.5 * Math.sin(t * 5 + h.phase);
    const ox = x - 4;
    const oy = y - 4;
    if (pulse > 0.65) {
      for (let i = -5; i <= 5; i++) {
        r.px(x + i, y, 23);
        r.px(x, y + i, 23);
      }
      r.px(x - 4, y - 4, 22);
      r.px(x + 4, y - 4, 22);
      r.px(x - 4, y + 4, 22);
      r.px(x + 4, y + 4, 22);
    } else if (pulse > 0.35) {
      r.px(x - 3, y, 22);
      r.px(x + 3, y, 22);
      r.px(x, y - 3, 22);
      r.px(x, y + 3, 22);
    }
    blit(r, STAR_CORE, ox, oy);
    return;
  }
  if (h.type === 'planet') {
    drawPlanetHazard(r, x, y, h.bandPhase || 0);
  }
}

function drawPlanetHazard(r, cx, cy, band) {
  const R = 13;
  const hues = [31, 32, 33, 34];
  for (let dy = -R; dy <= R; dy++) {
    for (let dx = -R; dx <= R; dx++) {
      const d2 = dx * dx + dy * dy;
      if (d2 > R * R) continue;
      const rim = d2 > (R - 2) * (R - 2);
      const bandIdx = ((dy + band) / 3) | 0;
      let c = hues[((bandIdx % 3) + 3) % 4];
      if (dx + dy > 5) c = hues[1];
      if (dx + dy < -4) c = hues[0];
      if ((dx + dy * 2) % 4 === 0 && !rim) c = hues[2];
      if (rim && dx > 0) c = 36;
      if (rim) c = dx > 2 ? 36 : hues[3];
      r.px(cx + dx, cy + dy, c);
    }
  }
  r.px(cx + 4, cy - 3, 10);
  r.px(cx + 5, cy - 3, 10);
}

export function hazardRadius(type) {
  if (type === 'planet') return 13;
  const m = HAZARD_META[type];
  return m?.r ?? 8;
}