import { GW } from './renderer.js';
import { drawText, drawTextCentered, drawDisplayCentered, textWidth } from './font.js';
import { drawHudBust, drawShip } from './sprites.js';
import { Starfield } from './stars.js';
import { drawDifficultySlider } from './screens.js';
import { LOBBY_SLIDER } from './difficulty.js';

const bg = new Starfield();

function panel(r, x, y, w, h) {
  r.rect(x, y, w, h, 2);
  r.rect(x + 1, y + 1, w - 2, h - 2, 1);
  r.px(x + 3, y + 3, 8);
  r.px(x + w - 4, y + 3, 8);
  r.px(x + 3, y + h - 4, 8);
  r.px(x + w - 4, y + h - 4, 8);
}

function button(r, x, y, w, h, hot, label) {
  r.rect(x, y, w, h, 2);
  r.rect(x + 1, y + 1, w - 2, h - 2, 0);
  r.px(x + 3, y + 3, 8);
  r.px(x + w - 4, y + 3, 8);
  drawText(r, hot, x + 8, y + 8, 21);
  drawText(r, label, x + 22, y + 8, 10);
}

const ONLINE = {
  host: { x: 96, y: 78, w: 192, h: 26 },
  join: { x: 96, y: 112, w: 192, h: 26 },
  back: { x: 96, y: 154, w: 192, h: 18 },
};

function hitBox(box, x, y) {
  return x >= box.x && y >= box.y && x < box.x + box.w && y < box.y + box.h;
}

export function onlineHit(x, y) {
  if (hitBox(ONLINE.host, x, y)) return 'host';
  if (hitBox(ONLINE.join, x, y)) return 'join';
  if (hitBox(ONLINE.back, x, y)) return 'back';
  return null;
}

export function drawOnlineMenu(r, t) {
  bg.update(0.18, t);
  bg.draw(r);
  panel(r, 64, 28, 256, 156);
  drawDisplayCentered(r, 'ONLINE', 38, 11, 2);
  button(r, ONLINE.host.x, ONLINE.host.y, ONLINE.host.w, ONLINE.host.h, 'H', 'HOST A ROOM');
  button(r, ONLINE.join.x, ONLINE.join.y, ONLINE.join.w, ONLINE.join.h, 'J', 'JOIN BY CODE');
  drawTextCentered(r, 'ESC TITLE', 158, 6, 1);
}

export function drawJoinScreen(r, code, t) {
  bg.update(0.12, t);
  bg.draw(r);
  panel(r, 48, 36, 288, 132);
  drawDisplayCentered(r, 'JOIN ROOM', 46, 11, 2);
  const shown = (code || '').padEnd(4, '.').slice(0, 6);
  const blink = (t * 2) % 2 < 1.2;
  const w = textWidth(shown, 2);
  const x = (GW - w) >> 1;
  drawText(r, shown, x, 86, 21, 2);
  if (code.length < 6 && blink) r.rect(x + shown.length * 12, 98, 8, 2, 21);
  drawTextCentered(r, '4 TO 6 LETTERS', 112, 8, 1);
  drawTextCentered(r, 'ENTER LOCK IN', 132, 19, 1);
  drawTextCentered(r, 'ESC BACK', 148, 6, 1);
}

export function lobbyHit(x, y) {
  if (y >= 188 && y < 200) return 'launch';
  if (y >= 200 && x < 190) return 'copy';
  if (y >= 200 && x >= 250) return 'leave';
  return null;
}

export function drawLobby(r, t, session) {
  bg.update(0.16, t);
  bg.draw(r);

  panel(r, 6, 4, 372, 22);
  drawText(r, 'ROOM', 12, 10, 8);
  drawText(r, session.room || '----', 48, 10, 21);
  const link = session.status === 'live' ? 'LINK' : session.status === 'error' ? 'NO SIGNAL' : 'LINKING';
  const linkCol = session.status === 'live' ? 27 : session.status === 'error' ? 45 : 18;
  drawText(r, link, 120, 10, linkCol);
  drawText(r, session.isHost ? 'YOU HOST' : 'GUEST', 200, 10, 10);
  drawText(r, `${session.players.length} CREW`, 292, 10, 9);

  panel(r, 6, 28, 372, 118);
  const crew = session.players.slice(0, 4);
  for (let i = 0; i < 4; i++) {
    const p = crew[i];
    const col = i % 2;
    const row = (i / 2) | 0;
    const x = 14 + col * 182;
    const y = 36 + row * 52;
    r.rect(x, y, 174, 48, 0);
    if (!p) {
      drawText(r, 'OPEN BAY', x + 8, y + 20, 6);
      continue;
    }
    if (p.pilot) {
      drawHudBust(r, p.pilot, x + 4, y + 4, false);
      drawShip(r, p.pilot, x + 36, y + 28, ((t * 8 + i) | 0) % 3);
    }
    drawText(r, p.name.slice(0, 8), x + 32, y + 6, 10);
    if (p.id === session.hostId) drawText(r, 'HOST', x + 32, y + 16, 21);
    else drawText(r, 'WING', x + 32, y + 16, 8);
    if (p.id === session.selfId) drawText(r, 'YOU', x + 140, y + 6, 27);
  }
  if (session.players.length > 4) {
    drawText(r, `${session.players.length - 4} MORE`, 300, 128, 8);
  }

  drawDifficultySlider(r, session.diffIndex, LOBBY_SLIDER);

  if (session.banner) drawTextCentered(r, session.banner, 190, 45, 1);
  else if (session.copied) drawTextCentered(r, session.copyOk ? 'LINK COPIED' : 'COPY FAILED', 190, 27, 1);
  else if (session.isHost) drawTextCentered(r, 'ENTER LAUNCH', 190, 19, 1);
  else drawTextCentered(r, 'WAITING FOR HOST', 190, 8, 1);

  drawText(r, 'C COPY LINK', 12, 204, 6);
  drawText(r, 'ESC LEAVE', 300, 204, 6);
}

export function resultsHit(x, y) {
  if (y >= 186 && y < 198) return 'again';
  if (y >= 200) return 'lobby';
  return null;
}

export function drawResults(r, t, session, rows) {
  bg.update(0.22, t);
  bg.draw(r);
  const list = rows.slice(0, 6);
  const panelH = 70 + Math.max(1, list.length) * 14 + 10;
  panel(r, 24, 16, 336, panelH);
  drawDisplayCentered(r, 'DEBRIEF', 24, 19, 2);
  drawText(r, 'CALLSIGN', 40, 50, 8);
  drawText(r, 'SCORE', 168, 50, 8);
  drawText(r, 'FATE', 250, 50, 8);

  for (let i = 0; i < list.length; i++) {
    const row = list[i];
    const y = 64 + i * 14;
    if (row.self) r.rect(32, y - 2, 312, 12, 2);
    const pct = Math.min(99, ((row.progress / Math.max(1, row.dist)) * 100) | 0);
    const fate = row.arrived ? 'ARRIVED' : `PCT ${pct}`;
    const col = row.arrived ? 21 : row.self ? 10 : 9;
    drawText(r, `${i + 1} ${row.name}`.slice(0, 12), 40, y, col);
    drawText(r, String(row.score | 0), 168, y, col);
    drawText(r, fate, 250, y, row.arrived ? 27 : 8);
  }
  if (!list.length) drawTextCentered(r, 'NO CONTACTS', 100, 8, 1);

  if (session.banner) drawTextCentered(r, session.banner, 188, 45, 1);
  else if (session.isHost) drawTextCentered(r, 'ENTER RUN IT BACK', 188, 19, 1);
  else drawTextCentered(r, 'HOST RUNS IT BACK', 188, 8, 1);
  drawTextCentered(r, 'ESC LOBBY', 204, 6, 1);
}
