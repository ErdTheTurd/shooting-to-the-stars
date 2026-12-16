/** Parallax stars, hand-shaped nebulae, distant galaxies, dust */

const NEBULA_SHAPES = [
  /* irregular cloud A */
  [
    [6, 4, 1], [7, 4, 2], [8, 4, 2], [9, 4, 1],
    [5, 5, 1], [6, 5, 2], [7, 5, 3], [8, 5, 3], [9, 5, 2], [10, 5, 1],
    [4, 6, 1], [5, 6, 2], [6, 6, 3], [7, 6, 3], [8, 6, 3], [9, 6, 2], [10, 6, 2], [11, 6, 1], [12, 6, 1],
    [4, 7, 1], [5, 7, 2], [6, 7, 3], [7, 7, 3], [8, 7, 2], [9, 7, 2], [10, 7, 1], [11, 7, 1], [13, 7, 1],
    [5, 8, 1], [6, 8, 2], [7, 8, 2], [8, 8, 2], [9, 8, 1], [10, 8, 1], [12, 8, 1],
    [6, 9, 1], [7, 9, 2], [8, 9, 1], [9, 9, 1],
    [7, 10, 1], [8, 10, 1],
  ],
  /* cloud B longer */
  [
    [3, 5, 1], [4, 5, 2], [5, 5, 2],
    [2, 6, 1], [3, 6, 2], [4, 6, 3], [5, 6, 3], [6, 6, 2], [7, 6, 1],
    [2, 7, 1], [3, 7, 2], [4, 7, 3], [5, 7, 3], [6, 7, 3], [7, 7, 2], [8, 7, 1], [9, 7, 1],
    [3, 8, 1], [4, 8, 2], [5, 8, 2], [6, 8, 2], [7, 8, 1], [8, 8, 1],
    [4, 9, 1], [5, 9, 1], [6, 9, 1],
  ],
  /* cloud C tall */
  [
    [8, 2, 1], [9, 2, 2], [10, 2, 1],
    [7, 3, 1], [8, 3, 2], [9, 3, 3], [10, 3, 2], [11, 3, 1],
    [7, 4, 2], [8, 4, 3], [9, 4, 3], [10, 4, 2], [11, 4, 1],
    [6, 5, 1], [7, 5, 2], [8, 5, 3], [9, 5, 2], [10, 5, 1],
    [6, 6, 1], [7, 6, 2], [8, 6, 2], [9, 6, 1],
    [7, 7, 1], [8, 7, 1],
  ],
];

const CLOUD_PAL = [
  [4, 5, 6],
  [13, 14, 15],
  [29, 30, 31],
  [36, 37, 38],
];

export class Starfield {
  constructor() {
    this.layers = [
      { stars: [], speed: 0.12 },
      { stars: [], speed: 0.4 },
      { stars: [], speed: 0.85 },
    ];
    for (let L = 0; L < 3; L++) {
      const n = L === 0 ? 36 : L === 1 ? 50 : 28;
      for (let i = 0; i < n; i++) {
        this.layers[L].stars.push({
          x: Math.random() * 420,
          y: Math.random() * 216,
          phase: Math.random() * 6.28,
          c: L === 0 ? [5, 6, 7][i % 3] : L === 1 ? [7, 8, 9][i % 3] : [8, 9, 10][i % 3],
          big: L === 2 && i % 6 === 0,
        });
      }
    }
    this.clouds = [];
    for (let i = 0; i < 10; i++) {
      this.clouds.push({
        x: i * 70 + (i * 17) % 40,
        y: 18 + (i * 37) % 150,
        parallax: 0.07 + (i % 3) * 0.05,
        seed: i % 3,
        pal: CLOUD_PAL[i % 4],
        flip: i % 2 === 0,
        oy: (i % 5) - 2,
      });
    }
    this.galaxies = [
      { x: 80, y: 40, phase: 0 },
      { x: 300, y: 160, phase: 1 },
      { x: 200, y: 90, phase: 2 },
    ];
    this.dust = [];
    for (let i = 0; i < 40; i++) {
      this.dust.push({
        x: Math.random() * 400,
        y: Math.random() * 216,
        c: [3, 4, 13, 14][i % 4],
      });
    }
    this.t = 0;
  }

  update(scroll, t) {
    this.t = t;
    for (let L = 0; L < 3; L++) {
      const spd = scroll * this.layers[L].speed;
      for (const s of this.layers[L].stars) {
        s.x -= spd;
        if (s.x < -4) {
          s.x = 388 + Math.random() * 30;
          s.y = Math.random() * 216;
        }
      }
    }
    for (const c of this.clouds) {
      c.x -= scroll * c.parallax;
      if (c.x < -40) {
        c.x = 400 + Math.random() * 60;
        c.y = 16 + Math.random() * 160;
      }
    }
    for (const g of this.galaxies) {
      g.x -= scroll * 0.04;
      if (g.x < -20) g.x = 400;
    }
    for (const d of this.dust) {
      d.x -= scroll * 0.2;
      if (d.x < -2) {
        d.x = 390;
        d.y = Math.random() * 216;
      }
    }
  }

  _drawGalaxy(r, g) {
    const gx = g.x | 0;
    const gy = g.y | 0;
    const cols = [5, 6, 14];
    /* tiny spiral-ish cross of hand pixels */
    const pts = [
      [0, 0, 2], [1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1],
      [2, 1, 1], [-2, -1, 1], [3, 0, 0], [-3, 0, 0], [1, -2, 0], [-1, 2, 0],
      [2, -1, 0], [-2, 1, 0],
    ];
    for (const p of pts) {
      r.px(gx + p[0], gy + p[1], cols[p[2]]);
    }
  }

  _drawCloud(r, c) {
    const shape = NEBULA_SHAPES[c.seed];
    const pal = c.pal;
    const baseX = c.x | 0;
    const baseY = (c.y + c.oy) | 0;
    for (const p of shape) {
      let lx = p[0];
      const ly = p[1];
      if (c.flip) lx = 14 - lx;
      const shade = p[2];
      const col = pal[shade - 1] ?? pal[0];
      r.px(baseX + lx, baseY + ly, col);
      /* hand dither on edges */
      if (shade === 1 && (lx + ly + c.seed) % 3 === 0) {
        r.px(baseX + lx + 1, baseY + ly, pal[0]);
      }
      if (shade === 3 && (lx * 2 + ly) % 4 === 0) {
        r.px(baseX + lx, baseY + ly - 1, pal[1]);
      }
    }
  }

  draw(r) {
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