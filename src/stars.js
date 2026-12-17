/** Large hand-shaped nebulae, dust bands, galaxies, parallax stars */

/** denser irregular clouds — shade 1 deep / 2 mid / 3 bright */
function buildCloud(seed) {
  const pts = [];
  const blobs = [
    { cx: 18, cy: 12, rx: 22, ry: 10 },
    { cx: 32, cy: 14, rx: 14, ry: 8 },
    { cx: 10, cy: 16, rx: 12, ry: 7 },
  ];
  if (seed === 1) {
    blobs[0] = { cx: 20, cy: 10, rx: 26, ry: 8 };
    blobs[1] = { cx: 40, cy: 12, rx: 16, ry: 9 };
    blobs[2] = { cx: 8, cy: 14, rx: 10, ry: 6 };
  } else if (seed === 2) {
    blobs[0] = { cx: 16, cy: 16, rx: 14, ry: 14 };
    blobs[1] = { cx: 28, cy: 12, rx: 18, ry: 10 };
    blobs[2] = { cx: 22, cy: 22, rx: 12, ry: 8 };
  }
  for (const b of blobs) {
    for (let y = -b.ry; y <= b.ry; y++) {
      for (let x = -b.rx; x <= b.rx; x++) {
        const nx = x / b.rx;
        const ny = y / b.ry;
        const d = nx * nx + ny * ny;
        if (d > 1) continue;
        /* irregular edge: skip some perimeter */
        if (d > 0.72 && ((x * 3 + y * 5 + seed * 7) & 3) === 0) continue;
        if (d > 0.88) continue;
        let shade = 1;
        if (d < 0.55) shade = 2;
        if (d < 0.25) shade = 3;
        /* hand dither holes */
        if (shade === 2 && ((x + y + seed) & 3) === 0) shade = 1;
        if (shade === 3 && ((x * 2 + y) % 5) === 0) shade = 2;
        pts.push([b.cx + x, b.cy + y, shade]);
      }
    }
  }
  return pts;
}

const CLOUD_CACHE = [buildCloud(0), buildCloud(1), buildCloud(2)];

const CLOUD_PAL = [
  [5, 6, 7],
  [14, 15, 16],
  [30, 31, 33],
  [37, 38, 39],
];

export class Starfield {
  constructor(rand = null) {
    const rnd = typeof rand === 'function' ? rand : Math.random;
    this.layers = [
      { stars: [], speed: 0.1 },
      { stars: [], speed: 0.35 },
      { stars: [], speed: 0.8 },
    ];
    for (let L = 0; L < 3; L++) {
      const n = L === 0 ? 40 : L === 1 ? 55 : 32;
      for (let i = 0; i < n; i++) {
        this.layers[L].stars.push({
          x: rnd() * 420,
          y: rnd() * 216,
          phase: rnd() * 6.28,
          c: L === 0 ? [5, 6, 7][i % 3] : L === 1 ? [7, 8, 9][i % 3] : [8, 9, 10][i % 3],
          big: L === 2 && i % 5 === 0,
        });
      }
    }
    this.clouds = [];
    for (let i = 0; i < 6; i++) {
      this.clouds.push({
        x: 20 + i * 95,
        y: 30 + (i % 3) * 45,
        parallax: 0.12 + (i % 3) * 0.08,
        seed: i % 3,
        pal: CLOUD_PAL[i % 4],
        flip: i % 2 === 0,
        scale: 1 + (i % 2),
      });
    }
    this.galaxies = [
      { x: 70, y: 50 },
      { x: 280, y: 150 },
      { x: 190, y: 80 },
      { x: 340, y: 40 },
    ];
    this.dustBands = [
      { y: 55, c: 4, phase: 0 },
      { y: 130, c: 13, phase: 1 },
      { y: 175, c: 5, phase: 2 },
    ];
    this.dust = [];
    for (let i = 0; i < 60; i++) {
      this.dust.push({
        x: rnd() * 400,
        y: rnd() * 216,
        c: [3, 4, 13, 14, 5][i % 5],
      });
    }
    this.t = 0;
  }

  update(scroll, t, rand = Math.random) {
    this.t = t;
    for (let L = 0; L < 3; L++) {
      const spd = scroll * this.layers[L].speed;
      for (const s of this.layers[L].stars) {
        s.x -= spd;
        if (s.x < -4) {
          s.x = 388 + rand() * 30;
          s.y = 20 + rand() * 170;
        }
      }
    }
    for (const c of this.clouds) {
      c.x -= scroll * c.parallax;
      if (c.x < -80) {
        c.x = 420 + rand() * 40;
        c.y = 28 + rand() * 140;
      }
    }
    for (const g of this.galaxies) {
      g.x -= scroll * 0.05;
      if (g.x < -16) g.x = 400;
    }
    for (const d of this.dust) {
      d.x -= scroll * 0.22;
      if (d.x < -2) {
        d.x = 390;
        d.y = rand() * 216;
      }
    }
  }

  _drawGalaxy(r, g) {
    const gx = g.x | 0;
    const gy = g.y | 0;
    const pts = [
      [0, 0, 7], [1, 0, 6], [-1, 0, 6], [0, 1, 6], [0, -1, 6],
      [2, 1, 5], [-2, -1, 5], [3, 0, 4], [-3, 0, 4], [1, -2, 5], [-1, 2, 5],
      [2, -1, 4], [-2, 1, 4], [4, 1, 4], [-4, -1, 4], [0, 2, 5], [0, -2, 5],
    ];
    for (const p of pts) r.px(gx + p[0], gy + p[1], p[2]);
  }

  _drawCloud(r, c) {
    const shape = CLOUD_CACHE[c.seed];
    const pal = c.pal;
    const baseX = c.x | 0;
    const baseY = c.y | 0;
    const sc = c.scale || 1;
    for (const p of shape) {
      let lx = p[0];
      const ly = p[1];
      if (c.flip) lx = 48 - lx;
      const col = pal[p[2] - 1] ?? pal[0];
      if (sc === 1) {
        r.px(baseX + lx, baseY + ly, col);
      } else {
        r.px(baseX + lx * 2, baseY + ly, col);
        r.px(baseX + lx * 2 + 1, baseY + ly, col);
        if ((lx + ly) % 2 === 0) r.px(baseX + lx * 2, baseY + ly + 1, pal[0]);
      }
    }
  }

  _drawDustBand(r, band, scrollPhase) {
    const y = band.y;
    for (let x = 0; x < 384; x++) {
      const wave = ((Math.sin((x + scrollPhase * 40) * 0.04 + band.phase) * 3) | 0);
      if ((x + band.phase * 3) % 3 === 0) r.px(x, y + wave, band.c);
      if ((x * 2 + band.phase) % 5 === 0) r.px(x, y + wave + 1, band.c);
    }
  }

  draw(r) {
    for (const band of this.dustBands) this._drawDustBand(r, band, this.t);
    for (const d of this.dust) {
      if ((d.x + d.y) % 2 === 0) r.px(d.x | 0, d.y | 0, d.c);
    }
    for (const c of this.clouds) this._drawCloud(r, c);
    for (const g of this.galaxies) this._drawGalaxy(r, g);
    for (let L = 0; L < 3; L++) {
      for (const s of this.layers[L].stars) {
        const tw = L > 0 && Math.sin(this.t * 2.2 + s.phase) > 0.72;
        const col = tw ? Math.min(11, s.c + 1) : s.c;
        r.px(s.x | 0, s.y | 0, col);
        if (s.big) {
          r.px((s.x + 1) | 0, s.y | 0, col);
          r.px(s.x | 0, (s.y + 1) | 0, col);
        }
      }
    }
  }

  drawPlanet(r, progress, legIndex) {
    const hues = [29, 25, 15, 38];
    const hue = hues[legIndex % 4];
    const px = 308 + (1 - progress) * 90;
    const py = 108;
    const R = 20;
    for (let dy = -R; dy <= R; dy++) {
      for (let dx = -R; dx <= R; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 > R * R) continue;
        if (d2 > (R - 1) * (R - 1)) {
          r.px(px + dx, py + dy, 32);
          continue;
        }
        let c = hue + ((dy / 5) | 0);
        if (dx + dy > 8) c = hue + 2;
        if (dx < -6) c = hue - 1;
        if ((dx + dy * 2) % 6 === 0) c = hue + 1;
        r.px(px + dx, py + dy, c);
      }
    }
    r.rect(px - 24, py + 18, 48, 2, 2);
  }
}