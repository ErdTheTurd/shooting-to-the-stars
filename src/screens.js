import { GW, GH } from './renderer.js';
import { drawText, drawTextCentered, drawDisplayCentered } from './font.js';
import {
  drawPilotFull,
  drawShipScaled,
  OPTION_NAMES,
} from './sprites.js';
import { Starfield } from './stars.js';
import { sfx } from './audio.js';
import { defaultPilot, loadPilot, savePilot, loadBest, saveBest } from './storage.js';
import { destinationName } from './destinations.js';
import {
  DIFF_LEVELS,
  SLIDER,
  knobsX,
  diffLabel,
  loadDiffIndex,
} from './difficulty.js';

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

export function drawDifficultySlider(r, diffIndex) {
  const p = SLIDER;
  drawPanelFrame(r, p.panelX, p.panelY, p.panelW, p.panelH);
  drawText(r, 'DIFFICULTY', p.panelX + 8, p.panelY + 4, 8);
  const label = DIFF_LEVELS[diffIndex].id;
  drawText(r, label, p.panelX + p.panelW - 8 - label.length * 6, p.panelY + 4, 21);

  /* track */
  r.rect(p.trackX, p.trackY, p.trackW, p.trackH, 3);
  r.rect(p.trackX + 1, p.trackY + 1, p.trackW - 2, p.trackH - 2, 2);
  /* notches */
  const n = DIFF_LEVELS.length - 1;
  for (let i = 0; i <= n; i++) {
    const nx = (p.trackX + (i / n) * (p.trackW - 2)) | 0;
    r.rect(nx, p.trackY - 2, 2, p.trackH + 4, 8);
  }
  /* knob */
  const kx = knobsX(diffIndex);
  const ky = p.trackY - 3;
  r.rect(kx, ky, p.knobW, p.knobH, 12);
  r.rect(kx + 1, ky + 1, p.knobW - 2, p.knobH - 2, 18);
  r.px(kx + 2, ky + 2, 19);
  r.px(kx + p.knobW - 3, ky + 2, 19);
}

export function drawTitle(r, t, blink, fade = 1, diffIndex = loadDiffIndex()) {
  starBg.update(0.25, t);
  starBg.draw(r);
  drawHangarFloor(r);
  /* title plaque */
  drawPanelFrame(r, 48, 22, 288, 64);
  drawDisplayCentered(r, 'SHOOTING', 28, 18, 2);
  drawDisplayCentered(r, 'TO THE STARS', 46, 11, 2);
  if (blink && fade > 0.6) drawTextCentered(r, 'PRESS ENTER', 96, 19, 1);
  const best = loadBest(diffLabel(diffIndex));
  if (best > 0) drawTextCentered(r, `BEST ${best}`, 110, 8, 1);

  drawDifficultySlider(r, diffIndex);
  drawTextCentered(r, 'LEFT RIGHT OR DRAG SLIDER', 172, 6, 1);
  drawTextCentered(r, 'ARROWS WASD OR DRAG SHIP', 188, 6, 1);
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

    /* hangar bay — pilot standing native ~48x64 */
    drawPanelFrame(r, 8, 24, 120, 140);
    r.rect(12, 38, 112, 120, 0);
    for (let yy = 40; yy < 154; yy++) {
      for (let xx = 14; xx < 120; xx++) {
        if ((xx + yy * 3) % 11 === 0) r.px(xx, yy, 2);
      }
    }
    drawText(r, 'CREW', 14, 28, 8);
    const t = performance.now() * 0.001;
    drawPilotFull(r, this.pilot, 40, 48, t);
    r.rect(52, 152, 40, 3, 2);
    r.rect(56, 153, 32, 1, 3);

    /* ship on pad — 2x of ~38px hull */
    drawPanelFrame(r, 136, 24, 240, 72);
    r.rect(140, 38, 232, 52, 0);
    drawText(r, 'PAD A', 144, 28, 8);
    r.rect(160, 82, 180, 4, 3);
    r.rect(170, 80, 14, 2, 18);
    r.rect(310, 80, 14, 2, 18);
    const thrust = (performance.now() / 100) | 0;
    drawShipScaled(r, this.pilot, 190, 42, thrust % 3, 2);

    /* option list on a clipboard panel */
    drawPanelFrame(r, 136, 102, 140, 90);
    let y = 108;
    for (let i = 0; i < CREATOR_FIELDS.length; i++) {
      const f = CREATOR_FIELDS[i];
      const sel = i === this.field;
      const val = this.pilot[f.key];
      const col = sel ? 21 : 7;
      const optName = f.names[val] ?? '?';
      if (sel) r.rect(140, y - 1, 132, 9, 2);
      drawText(r, sel ? '>' : ' ', 142, y, 21);
      drawText(r, f.label, 154, y, col);
      drawText(r, optName, 206, y, sel ? 27 : 9);
      y += 10;
    }
    const nameSel = this.field === CREATOR_FIELDS.length;
    if (nameSel) r.rect(140, y, 132, 9, 2);
    drawText(r, 'NAME', 142, y + 1, nameSel ? 21 : 7);
    const nm = this.pilot.name.toUpperCase().slice(0, 10);
    drawText(
      r,
      nm + (nameSel && (Date.now() / 400) % 1 > 0.5 ? '_' : ''),
      184,
      y + 1,
      10,
    );

    /* controls plaque */
    drawPanelFrame(r, 286, 102, 90, 90);
    drawText(r, 'KEYS', 294, 108, 8);
    drawText(r, 'UP DN', 294, 122, 9);
    drawText(r, 'SELECT', 294, 132, 6);
    drawText(r, 'LT RT', 294, 146, 9);
    drawText(r, 'CHANGE', 294, 156, 6);
    drawText(r, 'ENTER', 294, 168, 19);
    drawText(r, 'LAUNCH', 294, 178, 6);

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

export function drawGameOver(r, score, leg, diffId = diffLabel()) {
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
  drawTextCentered(r, diffId, 128, 7, 1);
  const best = saveBest(score, diffId);
  drawTextCentered(r, `BEST ${best}`, 142, 27, 1);
  drawTextCentered(r, 'ENTER RESTART', 168, 9, 1);
  drawText(r, 'C CREATOR', 40, 190, 6);
  drawText(r, 'ESC TITLE', 280, 190, 6);
}