import { pal } from './palette.js';

export const GW = 384;
export const GH = 216;

export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { alpha: false });
    this.buffer = document.createElement('canvas');
    this.buffer.width = GW;
    this.buffer.height = GH;
    this.bctx = this.buffer.getContext('2d', { alpha: false });
    this.scale = 3;
    this._resize();
    window.addEventListener('resize', () => this._resize());
  }

  _resize() {
    const maxW = window.innerWidth;
    const maxH = window.innerHeight;
    const sx = Math.floor(maxW / GW);
    const sy = Math.floor(maxH / GH);
    this.scale = Math.max(1, Math.min(sx, sy));
    this.canvas.width = GW * this.scale;
    this.canvas.height = GH * this.scale;
    this.canvas.style.width = `${this.canvas.width}px`;
    this.canvas.style.height = `${this.canvas.height}px`;
    this.ctx.imageSmoothingEnabled = false;
  }

  begin() {
    this.bctx.fillStyle = pal(0);
    this.bctx.fillRect(0, 0, GW, GH);
  }

  end() {
    this.ctx.imageSmoothingEnabled = false;
    this.ctx.drawImage(this.buffer, 0, 0, this.canvas.width, this.canvas.height);
  }

  px(x, y, c) {
    if (x < 0 || y < 0 || x >= GW || y >= GH) return;
    this.bctx.fillStyle = typeof c === 'number' ? pal(c) : c;
    this.bctx.fillRect(x | 0, y | 0, 1, 1);
  }

  rect(x, y, w, h, c) {
    this.bctx.fillStyle = typeof c === 'number' ? pal(c) : c;
    this.bctx.fillRect(x | 0, y | 0, w | 0, h | 0);
  }

  /** Draw sprite: rows of palette indices, 0 = transparent */
  sprite(spr, dx, dy, flipX = false) {
    const { rows } = spr;
    const h = rows.length;
    const w = rows[0].length;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const sx = flipX ? w - 1 - x : x;
        const ci = rows[y][sx];
        if (ci > 0) this.px(dx + x, dy + y, ci);
      }
    }
  }

  /** Recolor sprite: map from base indices in spr to new indices via fn(baseIndex) */
  spriteRecolor(spr, dx, dy, mapFn, flipX = false, scale = 1) {
    const { rows } = spr;
    const h = rows.length;
    const w = rows[0].length;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const sx = flipX ? w - 1 - x : x;
        const ci = rows[y][sx];
        if (ci > 0) {
          const nc = mapFn(ci);
          if (nc > 0) {
            if (scale === 1) this.px(dx + x, dy + y, nc);
            else this.rect(dx + x * scale, dy + y * scale, scale, scale, nc);
          }
        }
      }
    }
  }

  /** Centered scaled sprite */
  spriteCentered(spr, cx, cy, mapFn, scale = 1, flipX = false) {
    const w = spr.rows[0].length;
    const h = spr.rows.length;
    this.spriteRecolor(spr, (cx - (w * scale) / 2) | 0, (cy - (h * scale) / 2) | 0, mapFn, flipX, scale);
  }

  screenToGame(clientX, clientY) {
    const r = this.canvas.getBoundingClientRect();
    const gx = ((clientX - r.left) / r.width) * GW;
    const gy = ((clientY - r.top) / r.height) * GH;
    return { x: gx, y: gy };
  }
}