export class Input {
  constructor(canvas, renderer) {
    this.keys = new Set();
    this.pointer = { down: false, x: 112, y: 108 };
    this.justPressed = new Set();
    this.justReleased = new Set();
    this._renderer = renderer;

    window.addEventListener('keydown', (e) => {
      if (!this.keys.has(e.code)) this.justPressed.add(e.code);
      this.keys.add(e.code);
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) e.preventDefault();
    });
    window.addEventListener('keyup', (e) => {
      this.keys.delete(e.code);
      this.justReleased.add(e.code);
    });

    const upd = (e, down) => {
      const p = e.touches?.[0] ?? e;
      const g = renderer.screenToGame(p.clientX, p.clientY);
      this.pointer.x = g.x;
      this.pointer.y = g.y;
      if (down && !this.pointer.down) this.justPressed.add('Pointer');
      if (!down && this.pointer.down) this.justReleased.add('Pointer');
      this.pointer.down = down;
    };
    canvas.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      canvas.setPointerCapture(e.pointerId);
      upd(e, true);
    });
    canvas.addEventListener('pointermove', (e) => upd(e, this.pointer.down));
    canvas.addEventListener('pointerup', (e) => upd(e, false));
    canvas.addEventListener('pointercancel', (e) => upd(e, false));
  }

  flush() {
    this.justPressed.clear();
    this.justReleased.clear();
  }

  pressed(code) {
    return this.justPressed.has(code);
  }

  held(code) {
    return this.keys.has(code);
  }

  axis() {
    let ax = 0;
    let ay = 0;
    if (this.held('ArrowLeft') || this.held('KeyA')) ax -= 1;
    if (this.held('ArrowRight') || this.held('KeyD')) ax += 1;
    if (this.held('ArrowUp') || this.held('KeyW')) ay -= 1;
    if (this.held('ArrowDown') || this.held('KeyS')) ay += 1;
    return { ax, ay };
  }
}