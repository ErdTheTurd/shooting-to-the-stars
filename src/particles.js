/** Debris, sparks, near-miss trails */

export class Particles {
  constructor() {
    this.list = [];
  }

  burst(x, y, n, kind = 'debris') {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 20 + Math.random() * 80;
      this.list.push({
        x,
        y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        life: 0.3 + Math.random() * 0.5,
        max: 0.8,
        c: kind === 'spark' ? [20, 21, 22, 23][i % 4] : [40, 41, 42, 16][i % 4],
        kind,
      });
    }
  }

  trail(x, y, dx, dy) {
    this.list.push({
      x,
      y,
      vx: dx * 10 + (Math.random() - 0.5) * 20,
      vy: dy * 10 + (Math.random() - 0.5) * 20,
      life: 0.25,
      max: 0.25,
      c: [18, 19, 22][(Math.random() * 3) | 0],
      kind: 'spark',
    });
  }

  update(dt) {
    for (const p of this.list) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.96;
      p.vy *= 0.96;
      p.life -= dt;
    }
    this.list = this.list.filter((p) => p.life > 0);
  }

  draw(r) {
    for (const p of this.list) {
      r.px(p.x | 0, p.y | 0, p.c);
      if (p.kind === 'spark' && p.life > p.max * 0.4) {
        r.px((p.x + 1) | 0, p.y | 0, p.c);
      }
    }
  }
}