import { GW, GH } from './renderer.js';
import { drawText, drawTextCentered, drawDisplayCentered } from './font.js';
import {
  drawPilotPortrait,
  drawShipScaled,
  OPTION_NAMES,
} from './sprites.js';
import { Starfield } from './stars.js';
import { sfx } from './audio.js';
import { defaultPilot, loadPilot, savePilot, loadBest, saveBest } from './storage.js';
import { destinationName } from './destinations.js';

const starBg = new Starfield();

function drawPanelFrame(r, x, y, w, h) {
  r.rect(x, y, w, h, 2);
  r.rect(x + 1, y + 1, w - 2, h - 2, 1);
  /* rivets */
  r.px(x + 3, y + 3, 8);
  r.px(x + w - 4, y + 3, 8);
  r.px(x + 3, y + h - 4, 8);
  r.px(x + w - 4, y + h - 4, 8);
  /* scuff */
  r.px(x + 8, y + h - 3, 3);
  r.px(x + 9, y + h - 3, 4);
}

function drawHangarFloor(r) {
  /* pad / floor across bottom */
  for (let x = 0; x < GW; x++) {
    const c = (x + (x >> 2)) % 7 === 0 ? 3 : 2;
    r.px(x, GH - 18, c);
  }
  r.rect(0, GH - 17, GW, 17, 1);
  for (let i = 0; i < 12; i++) {
    const px = 20 + i * 30 + (i % 3);
    r.rect(px, GH - 8, 10, 2, 3);
    r.px(px + 1, GH - 10, 14);
  }
  /* ceiling beams */
  r.rect(0, 0, GW, 4, 2);
  for (let i = 0; i < 6; i++) {
    r.rect(30 + i * 60, 4, 3, 12, 3);
  }
}

export function drawTitle(r, t, blink, fade = 1) {
  starBg.update(0.25, t);
  starBg.draw(r);
  drawHangarFloor(r);
  /* title plaque */
  drawPanelFrame(r, 48, 28, 288, 72);
  drawDisplayCentered(r, 'SHOOTING', 36, 18, 2);
  drawDisplayCentered(r, 'TO THE STARS', 54, 11, 2);
  if (blink && fade > 0.6) drawTextCentered(r, 'PRESS ENTER', 118, 19, 1);
  const best = loadBest();
  if (best > 0) drawTextCentered(r, `BEST ${best}`, 148, 8, 1);
  drawTextCentered(r, 'MOVE WITH ARROWS OR WASD', 188, 6, 1);
  drawTextCentered(r, 'DRAG TO STEER', 198, 6, 1);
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
    starBg.update(0.08, performance.now() * 0.001);
    starBg.draw(r);
    drawHangarFloor(r);

    drawDisplayCentered(r, 'PILOT BAY', 6, 11, 2);

    /* hangar bay window left — pilot standing */
    drawPanelFrame(r, 8, 26, 140, 120);
    r.rect(12, 42, 132, 98, 0);
    /* back wall dither */
    for (let yy = 44; yy < 136; yy++) {
      for (let xx = 14; xx < 140; xx++) {
        if ((xx + yy * 3) % 11 === 0) r.px(xx, yy, 2);
      }
    }
    drawText(r, 'CREW', 14, 30, 8);
    drawPilotPortrait(r, this.pilot, 78, 86, 4);
    /* floor shadow under pilot */
    r.rect(58, 132, 40, 3, 2);
    r.rect(62, 133, 32, 1, 3);

    /* ship on pad */
    drawPanelFrame(r, 160, 26, 216, 64);
    r.rect(164, 40, 208, 46, 0);
    drawText(r, 'PAD A', 166, 30, 8);
    /* pad markings */
    r.rect(180, 78, 160, 4, 3);
    r.rect(190, 76, 12, 2, 18);
    r.rect(318, 76, 12, 2, 18);
    const thrust = (performance.now() / 100) | 0;
    drawShipScaled(r, this.pilot, 188, 40, thrust % 3, 2);

    /* option list on a clipboard panel */
    drawPanelFrame(r, 160, 96, 140, 96);
    let y = 102;
    for (let i = 0; i < CREATOR_FIELDS.length; i++) {
      const f = CREATOR_FIELDS[i];
      const sel = i === this.field;
      const val = this.pilot[f.key];
      const col = sel ? 21 : 7;
      const optName = f.names[val] ?? '?';
      if (sel) r.rect(164, y - 1, 132, 9, 2);
      drawText(r, sel ? '>' : ' ', 166, y, 21);
      drawText(r, f.label, 178, y, col);
      drawText(r, optName, 230, y, sel ? 27 : 9);
      y += 10;
    }
    const nameSel = this.field === CREATOR_FIELDS.length;
    if (nameSel) r.rect(164, y, 132, 9, 2);
    drawText(r, 'NAME', 166, y + 1, nameSel ? 21 : 7);
    const nm = this.pilot.name.toUpperCase().slice(0, 10);
    drawText(
      r,
      nm + (nameSel && (Date.now() / 400) % 1 > 0.5 ? '_' : ''),
      208,
      y + 1,
      10,
    );

    /* controls plaque */
    drawPanelFrame(r, 308, 96, 68, 96);
    drawText(r, 'KEYS', 316, 102, 8);
    drawText(r, 'UP DN', 316, 116, 9);
    drawText(r, 'SELECT', 316, 126, 6);
    drawText(r, 'LT RT', 316, 140, 9);
    drawText(r, 'CHANGE', 316, 150, 6);
    drawText(r, 'ENTER', 316, 164, 19);
    drawText(r, 'LAUNCH', 316, 174, 6);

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

export function drawLegComplete(r, leg, score, anim = 1) {
  starBg.update(0.4, performance.now() * 0.001);
  starBg.draw(r);
  const lift = Math.sin(anim * Math.PI) * 8;
  drawPanelFrame(r, 60, 40 - lift, 264, 100);
  drawDisplayCentered(r, 'ARRIVAL', 52 - lift, 19, 2);
  drawTextCentered(r, destinationName(leg), 78 - lift, 23, 1);
  drawTextCentered(r, `LEG ${leg + 1} CLEAR`, 100 - lift, 9, 1);
  drawTextCentered(r, `SCORE ${score}`, 118 - lift, 27, 1);
  drawTextCentered(r, 'ENTER NEXT LEG', 160, 9, 1);
}

export function drawGameOver(r, score, leg) {
  starBg.update(0.12, performance.now() * 0.001);
  starBg.draw(r);

  /* cracked visor overlay */
  const cx = 192;
  const cy = 90;
  for (let dy = -50; dy <= 50; dy++) {
    for (let dx = -70; dx <= 70; dx++) {
      const d2 = (dx * dx) / 2 + dy * dy;
      if (d2 > 2500) continue;
      const shade = d2 > 2200 ? 3 : 1;
      if ((dx + dy * 3) % 5 !== 0) r.px(cx + dx, cy + dy, shade);
    }
  }
  /* crack lines */
  const cracks = [
    [cx - 40, cy - 10, cx + 10, cy + 30],
    [cx + 20, cy - 35, cx - 5, cy + 5],
    [cx - 10, cy + 5, cx + 45, cy - 5],
    [cx + 5, cy - 20, cx + 30, cy + 40],
  ];
  for (const [x0, y0, x1, y1] of cracks) {
    const steps = 20;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const x = (x0 + (x1 - x0) * t) | 0;
      const y = (y0 + (y1 - y0) * t + Math.sin(i) * 0.5) | 0;
      r.px(x, y, 44);
      r.px(x + 1, y, 45);
    }
  }
  /* drifting wreck bits */
  r.rect(40, 160, 8, 3, 29);
  r.rect(48, 158, 4, 5, 14);
  r.px(52, 157, 18);
  r.rect(300, 50, 6, 4, 30);
  r.rect(306, 52, 5, 2, 16);

  drawDisplayCentered(r, 'HULL BREACH', 48, 45, 2);
  drawTextCentered(r, 'GAME OVER', 72, 10, 1);
  drawTextCentered(r, `SCORE ${score}`, 100, 21, 1);
  drawTextCentered(r, `LEGS ${leg + 1}`, 116, 8, 1);
  const best = saveBest(score);
  drawTextCentered(r, `BEST ${best}`, 132, 27, 1);
  drawTextCentered(r, 'ENTER RESTART', 168, 9, 1);
  drawText(r, 'C CREATOR', 40, 190, 6);
  drawText(r, 'ESC TITLE', 280, 190, 6);
}