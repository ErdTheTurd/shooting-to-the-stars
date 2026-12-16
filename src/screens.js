import { drawText, drawTextCentered } from './font.js';
import {
  drawPilotPortrait,
  drawShip,
  OPTION_NAMES,
  SHIP_H,
  SHIP_W,
} from './sprites.js';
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
  { key: 'body', label: 'BODY', max: 3, names: OPTION_NAMES.body },
  { key: 'helmet', label: 'HELMET', max: 3, names: OPTION_NAMES.helmet },
  { key: 'suit', label: 'SUIT', max: 4, names: OPTION_NAMES.suit },
  { key: 'ship', label: 'HULL', max: 4, names: OPTION_NAMES.ship },
  { key: 'visor', label: 'VISOR', max: 3, names: OPTION_NAMES.visor },
  { key: 'trim', label: 'TRIM', max: 3, names: OPTION_NAMES.trim },
];

export class CreatorScreen {
  constructor() {
    this.pilot = loadPilot() || defaultPilot();
    this.field = 0;
    this.nameEdit = false;
  }

  draw(r) {
    starBg.update(0.1, performance.now() * 0.001);
    starBg.draw(r);
    drawTextCentered(r, 'PILOT BAY', 8, 10, 2);

  const pilotPanel = { x: 10, y: 22, w: 128, h: 108 };
    r.rect(pilotPanel.x, pilotPanel.y, pilotPanel.w, pilotPanel.h, 1);
    r.rect(pilotPanel.x + 1, pilotPanel.y + 1, pilotPanel.w - 2, pilotPanel.h - 2, 2);
    drawText(r, 'PILOT', pilotPanel.x + 6, pilotPanel.y + 4, 8);
    drawPilotPortrait(
      r,
      this.pilot,
      pilotPanel.x + pilotPanel.w / 2,
      pilotPanel.y + 58,
      3,
    );

    const shipPanel = { x: 248, y: 22, w: 126, h: 72 };
    r.rect(shipPanel.x, shipPanel.y, shipPanel.w, shipPanel.h, 1);
    r.rect(shipPanel.x + 1, shipPanel.y + 1, shipPanel.w - 2, shipPanel.h - 2, 2);
    drawText(r, 'SHIP', shipPanel.x + 6, shipPanel.y + 4, 8);
    const thrust = (performance.now() / 100) | 0;
    drawShip(
      r,
      this.pilot,
      shipPanel.x + (shipPanel.w - SHIP_W) / 2 - 8,
      shipPanel.y + (shipPanel.h - SHIP_H) / 2 + 4,
      thrust % 3,
    );

    let y = 138;
    for (let i = 0; i < CREATOR_FIELDS.length; i++) {
      const f = CREATOR_FIELDS[i];
      const sel = i === this.field;
      const val = this.pilot[f.key];
      const col = sel ? 23 : 7;
      const optName = f.names[val] ?? '?';
      drawText(r, sel ? '>' : ' ', 18, y, 23);
      drawText(r, f.label, 30, y, col);
      drawText(r, optName, 108, y, sel ? 28 : 9);
      y += 11;
    }

    const nameSel = this.field === CREATOR_FIELDS.length;
    drawText(r, 'NAME', 18, y + 2, nameSel ? 23 : 7);
    const nm = this.pilot.name.toUpperCase().slice(0, 10);
    drawText(
      r,
      nm + (nameSel && (Date.now() / 400) % 1 > 0.5 ? '_' : ''),
      72,
      y + 2,
      10,
    );

    drawText(r, 'UP/DN SELECT', 148, 138, 6);
    drawText(r, 'LEFT/RIGHT CHANGE', 148, 149, 6);
    drawText(r, 'ENTER LAUNCH', 148, 162, 9);
    drawText(r, 'ESC BACK', 148, 173, 6);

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
  drawTextCentered(r, 'C CREATOR', 190, 6, 1);
  drawText(r, 'ESC TITLE', 300, 190, 6);
}