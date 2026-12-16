/** Parallax star layers + hand-shaped nebula clouds */

// Each cloud: local [x,y] with shade 1=deep 2=mid 3=bright edge
function cloudPixels(seed) {
  const blobs = [
    [
      [8, 6, 3],
      [9, 6, 3],
      [10, 6, 2],
      [11, 6, 2],
      [12, 6, 1],
      [7, 7, 3],
      [8, 7, 3],
      [9, 7, 3],
      [10, 7, 2],
      [11, 7, 2],
      [12, 7, 2],
      [13, 7, 1],
      [14, 7, 1],
      [6, 8, 2],
      [7, 8, 3],
      [8, 8, 3],
      [9, 8, 3],
      [10, 8, 3],
      [11, 8, 2],
      [12, 8, 2],
      [13, 8, 1],
      [14, 8, 1],
      [15, 8, 1],
      [5, 9, 2],
      [6, 9, 3],
      [7, 9, 3],
      [8, 9, 3],
      [9, 9, 3],
      [10, 9, 2],
      [11, 9, 2],
      [12, 9, 2],
      [13, 9, 1],
      [14, 9, 1],
      [15, 9, 1],
      [16, 9, 1],
      [5, 10, 2],
      [6, 10, 2],
      [7, 10, 3],
      [8, 10, 3],
      [9, 10, 2],
      [10, 10, 2],
      [11, 10, 2],
      [12, 10, 1],
      [13, 10, 1],
      [14, 10, 1],
      [6, 11, 2],
      [7, 11, 2],
      [8, 11, 2],
      [9, 11, 2],
      [10, 11, 1],
      [11, 11, 1],
      [8, 12, 1],
      [9, 12, 1],
    ],
    [
      [4, 4, 2],
      [5, 4, 3],
      [6, 4, 3],
      [7, 4, 2],
      [3, 5, 2],
      [4, 5, 3],
      [5, 5, 3],
      [6, 5, 3],
      [7, 5, 2],
      [8, 5, 1],
      [2, 6, 1],
      [3, 6, 2],
      [4, 6, 3],
      [5, 6, 3],
      [6, 6, 3],
      [7, 6, 2],
      [8, 6, 1],
      [9, 6, 1],
      [2, 7, 1],
      [3, 7, 2],
      [4, 7, 3],
      [5, 7, 3],
      [6, 7, 2],
      [7, 7, 2],
      [8, 7, 1],
      [3, 8, 2],
      [4, 8, 2],
      [5, 8, 2],
      [6, 8, 1],
      [5, 9, 1],
    ],
    [
      [10, 3, 2],
      [11, 3, 3],
      [12, 3, 2],
      [9, 4, 2],
      [10, 4, 3],
      [11, 4, 3],
      [12, 4, 3],
      [13, 4, 2],
      [8, 5, 1],
      [9, 5, 2],
      [10, 5, 3],
      [11, 5, 3],
      [12, 5, 3],
      [13, 5, 2],
      [14, 5, 1],
      [8, 6, 2],
      [9, 6, 3],
      [10, 6, 3],
      [11, 6, 3],
      [12, 6, 2],
      [13, 6, 2],
      [9, 7, 2],
      [10, 7, 2],
      [11, 7, 2],
      [12, 7, 1],
      [10, 8, 1],
      [11, 8, 1],
    ],
  ];
  return blobs[seed % blobs.length];
}

const CLOUD_PALETTES = [
  [36, 37, 38],
  [38, 39, 41],
  [31, 32, 33],
];

export class Starfield {
  constructor() {
    this.layers = [
      { stars: [], speed: 0.15 },
      { stars: [], speed: 0.45 },
      { stars: [], speed: 0.9 },
    ];
    for (let L = 0; L < 3; L++) {
      const n = L === 0 ? 40 : L === 1 ? 55 : 35;
      for (let i = 0; i < n; i++) {
        this.layers[L].stars.push({
          x: Math.random() * 420,
          y: Math.random() * 216,
          phase: Math.random() * 6.28,
          c: [5, 6, 7, 8][L + (i % 2)],
          big: L === 2 && i % 7 === 0,
        });
      }
    }
    this.clouds = [];
    for (let i = 0; i < 9; i++) {
      this.clouds.push({
        x: i * 90 + Math.random() * 40,
        y: 25 + Math.random() * 140,
        parallax: 0.08 + (i % 3) * 0.06,
        seed: i,
        pal: CLOUD_PALETTES[i % 3],
        flip: i % 2 === 0,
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
      if (c.x < -50) {
        c.x = 400 + Math.random() * 80;
        c.y = 20 + Math.random() * 150;
      }
    }
  }

  _drawCloud(r, c) {
    const px = cloudPixels(c.seed);
    const pal = c.pal;
    const baseX = c.x | 0;
    const baseY = c.y | 0;
    for (const p of px) {
      let lx = p[0];
      const ly = p[1];
      if (c.flip) lx = 18 - lx;
      const shade = p[2];
      const col = pal[shade - 1] ?? pal[1];
      const dither = (lx + ly + c.seed) % 3 === 0;
      r.px(baseX + lx, baseY + ly, col);
      if (shade === 3 && dither) r.px(baseX + lx, baseY + ly + 1, pal[0]);
      if (shade === 1 && (lx + ly) % 2) r.px(baseX + lx + 1, baseY + ly, pal[0]);
    }
  }

  draw(r) {
    for (const c of this.clouds) this._drawCloud(r, c);
    for (let L = 0; L < 3; L++) {
      for (const s of this.layers[L].stars) {
        const tw = L > 0 && Math.sin(this.t * 2.5 + s.phase) > 0.7;
        const col = tw ? Math.min(10, s.c + 2) : s.c;
        r.px(s.x | 0, s.y | 0, col);
        if (s.big) {
          r.px((s.x + 1) | 0, s.y | 0, col);
          r.px(s.x | 0, (s.y + 1) | 0, col);
        }
      }
    }
  }

  drawPlanet(r, progress, legIndex) {
    const hues = [31, 38, 28, 39];
    const hue = hues[legIndex % 4];
    const px = 310 + (1 - progress) * 90;
    const py = 105;
    const R = 18;
    for (let dy = -R; dy <= R; dy++) {
      for (let dx = -R; dx <= R; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 > R * R) continue;
        const rim = d2 > (R - 2) * (R - 2);
        let c = hue + ((dy / 4) | 0);
        if (dx + dy > 6) c = hue + 1;
        if (dx < -4) c = hue - 1;
        if ((dx + dy * 2) % 5 === 0 && d2 < (R - 4) * (R - 4)) c = hue + 2;
        if (rim && dx > 0) c = 36;
        r.px(px + dx, py + dy, c);
      }
    }
    r.rect(px - 22, py + 17, 44, 2, 2);
  }
}