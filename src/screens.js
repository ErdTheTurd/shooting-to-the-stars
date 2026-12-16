import { GW, GH } from './renderer.js';
import { drawText, drawTextCentered } from './font.js';
import { drawPilot, drawShip } from './sprites.js';
import { Starfield } from './stars.js';
import { sfx } from './audio.js';
import { defaultPilot, loadPilot, savePilot, loadBest, saveBest } from './storage.js';
import { destinationName } from './destinations.js';

const starBg = new Starfield();

export function drawTitle(r, t, blink) {
  starBg.update(0.3, t);
  starBg.draw(r);
  drawTextCentered(r, 'SHOOTING', 36, 36, 2);
  drawTextCentered(r, 'TO THE', 52, 10, 2);
  drawTextCentered(r, 'STARS', 68, 23, 2);
  if (blink) drawTextCentered(r, 'PRESS ENTER OR TAP', 140, 9, 1);
  const best = loadBest();
  if (best > 0) drawTextCentered(r, `BEST ${best}`, 168, 7, 1);
  drawTextCentered(r, 'ARROWS WASD OR DRAG SHIP', 188, 6, 1);
}

export const CREATOR_FIELDS = [
  { key: 'body', label: 'BODY', max: 3 },
  { key: 'helmet', label: 'HELMET', max: 3 },
  { key: 'suit', label: 'SUIT', max: 4 },
  { key: 'ship', label: 'HULL', max: 4 },
  { key: 'visor', label: 'VISOR', max: 3 },
  { key: 'trim', label: 'TRIM', max: 3 },
];

export class CreatorScreen {
  constructor() {
    this.pilot = loadPilot() || defaultPilot();
    this.field = 0;
    this.nameEdit = false;
  }

  draw(r, input) {
    starBg.update(0.1, performance.now() * 0.001);
    starBg.draw(r);
    r.rect(8, 8, 120, 100, 1);
    drawPilot(r, this.pilot, 48, 20);
    drawText(r, 'PILOT', 48, 12, 8);

    r.rect(260, 40, 110, 50, 1);
    drawShip(r, this.pilot, 278, 52, (performance.now() / 120) | 0);
    drawText(r, 'SHIP', 298, 44, 8);

    drawTextCentered(r, 'PILOT BAY', 14, 10, 2);

    let y = 118;
    for (let i = 0; i < CREATOR_FIELDS.length; i++) {
      const f = CREATOR_FIELDS[i];
      const sel = i === this.field;
      const val = this.pilot[f.key];
      const col = sel ? 23 : 7;
      drawText(r, sel ? '>' : ' ', 24, y, 23);
      drawText(r, f.label, 36, y, col);
      drawText(r, `${val + 1}/${f.max}`, 120, y, col);
      y += 12;
    }

    drawText(r, 'NAME', 24, y + 4, this.nameEdit ? 23 : 7);
    const nm = this.pilot.name.toUpperCase().slice(0, 10);
    drawText(r, nm + (this.nameEdit && (Date.now() / 400) % 1 > 0.5 ? '_' : ''), 80, y + 4, 10);

    drawTextCentered(r, 'UP DN SEL  LT RT CHG', 196, 6, 1);
    drawTextCentered(r, 'ENTER LAUNCH  ESC BACK', 206, 6, 1);

    if (this.field === CREATOR_FIELDS.length) this.nameEdit = true;
  }

  handle(input, prevScreen) {
    if (input.pressed('ArrowUp') || input.pressed('KeyW')) {
      this.field = Math.max(0, this.field - 1);
      this.nameEdit = this.field === CREATOR_FIELDS.length;
      sfx.ui();
    }
    if (input.pressed('ArrowDown') || input.pressed('KeyS')) {
      this.field = Math.min(CREATOR_FIELDS.length, this.field + 1);
      this.nameEdit = this.field === CREATOR_FIELDS.length;
      sfx.ui();
    }
    if (this.field < CREATOR_FIELDS.length) {
      const f = CREATOR_FIELDS[this.field];
      if (input.pressed('ArrowLeft') || input.pressed('KeyA')) {
        this.pilot[f.key] = (this.pilot[f.key] - 1 + f.max) % f.max;
        sfx.select();
      }
      if (input.pressed('ArrowRight') || input.pressed('KeyD')) {
        this.pilot[f.key] = (this.pilot[f.key] + 1) % f.max;
        sfx.select();
      }
    } else if (this.nameEdit) {
      // name typing handled in main via keydown for letters
    }
    if (input.pressed('Enter') || input.pressed('Space')) {
      if (!this.pilot.name.trim()) this.pilot.name = 'STELLAR';
      savePilot(this.pilot);
      sfx.start();
      return 'play';
    }
    if (input.pressed('Escape')) {
      return prevScreen || 'title';
    }
    return null;
  }

  typeChar(ch) {
    if (this.field !== CREATOR_FIELDS.length) return;
    if (ch === 'Backspace') {
      this.pilot.name = this.pilot.name.slice(0, -1);
      sfx.ui();
    } else if (/^[a-zA-Z0-9 ]$/.test(ch) && this.pilot.name.length < 10) {
      this.pilot.name += ch.toUpperCase();
      sfx.ui();
    }
  }
}

export function drawLegComplete(r, leg, score) {
  starBg.update(0.5, performance.now() * 0.001);
  starBg.draw(r);
  drawTextCentered(r, 'DESTINATION', 50, 8, 2);
  drawTextCentered(r, destinationName(leg), 70, 23, 2);
  drawTextCentered(r, 'REACHED', 90, 10, 2);
  drawTextCentered(r, `LEG ${leg + 1} CLEAR`, 120, 9, 1);
  drawTextCentered(r, `SCORE ${score}`, 140, 28, 1);
  drawTextCentered(r, 'ENTER NEXT LEG', 170, 9, 1);
}

export function drawGameOver(r, score, leg) {
  starBg.update(0.15, performance.now() * 0.001);
  starBg.draw(r);
  drawTextCentered(r, 'HULL BREACH', 56, 14, 2);
  drawTextCentered(r, 'GAME OVER', 80, 10, 2);
  drawTextCentered(r, `SCORE ${score}`, 110, 23, 1);
  drawTextCentered(r, `LEGS ${leg + 1}`, 130, 7, 1);
  const best = saveBest(score);
  drawTextCentered(r, `BEST ${best}`, 150, 28, 1);
  drawTextCentered(r, 'ENTER RESTART', 175, 9, 1);
  drawTextCentered(r, 'C CREATOR  ESC TITLE', 188, 6, 1);
}