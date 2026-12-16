export class Starfield {
  constructor() {
    this.stars = [];
    for (let i = 0; i < 90; i++) {
      this.stars.push({
        x: Math.random() * 384,
        y: Math.random() * 216,
        spd: 0.2 + Math.random() * 0.8,
        phase: Math.random() * Math.PI * 2,
        c: [7, 8, 9, 6][(Math.random() * 4) | 0],
      });
    }
    this.nebula = [];
    for (let i = 0; i < 12; i++) {
      this.nebula.push({
        x: Math.random() * 400,
        y: 20 + Math.random() * 160,
        w: 20 + Math.random() * 40,
        h: 8 + Math.random() * 16,
        c: [36, 37, 38, 31][(Math.random() * 4) | 0],
      });
    }
  }

  update(scroll, t) {
    for (const s of this.stars) {
      s.x -= s.spd * scroll;
      if (s.x < -2) {
        s.x = 384 + Math.random() * 20;
        s.y = Math.random() * 216;
      }
    }
    for (const n of this.nebula) {
      n.x -= scroll * 0.15;
      if (n.x < -n.w) n.x = 384 + Math.random() * 60;
    }
    this.t = t;
  }

  draw(r) {
    for (const n of this.nebula) {
      for (let dy = 0; dy < n.h; dy++) {
        const fade = 1 - Math.abs(dy - n.h / 2) / (n.h / 2);
        for (let dx = 0; dx < n.w; dx++) {
          const dither = (dx + dy) % 3 === 0;
          if (dither && fade > 0.3)
            r.px((n.x + dx) | 0, (n.y + dy) | 0, n.c);
        }
      }
    }
    const t = this.t || 0;
    for (const s of this.stars) {
      const tw = Math.sin(t * 3 + s.phase) > 0.6 ? 1 : 0;
      const col = tw ? Math.min(10, s.c + 2) : s.c;
      r.px(s.x | 0, s.y | 0, col);
      if (tw && s.c < 9) r.px((s.x + 1) | 0, s.y | 0, col);
    }
  }

  drawPlanet(r, progress, legIndex) {
    const hue = [31, 38, 28, 39][legIndex % 4];
    const px = 320 + (1 - progress) * 80;
    const py = 100;
    for (let y = -14; y <= 14; y++) {
      for (let x = -14; x <= 14; x++) {
        if (x * x + y * y <= 196) {
          const shade =
            x + y > 4 ? hue + 1 : x + y < -2 ? hue - 1 : hue;
          if ((x + y) % 5 === 0) r.px(px + x, py + y, hue + 2);
          else r.px(px + x, py + y, shade);
        }
      }
    }
    r.rect(px - 18, py + 15, 36, 2, 2);
  }
}