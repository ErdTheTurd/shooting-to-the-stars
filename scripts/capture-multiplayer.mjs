import { chromium } from 'playwright';
import { mkdir } from 'fs/promises';
import path from 'path';

const OUT = '/opt/cursor/artifacts';
const BASE = process.env.BASE_URL || 'http://127.0.0.1:5173';

const PILOT_A = {
  name: 'STELLAR',
  body: 0,
  helmet: 0,
  suit: 0,
  ship: 0,
  visor: 0,
  trim: 1,
};
const PILOT_B = {
  name: 'NOVA',
  body: 1,
  helmet: 2,
  suit: 2,
  ship: 1,
  visor: 1,
  trim: 2,
};

function attach(page, label, lines) {
  page.on('console', (msg) => lines.push(`${label} console ${msg.type()}: ${msg.text()}`));
  page.on('pageerror', (err) => lines.push(`${label} pageerror: ${err.message}`));
}

async function waitFor(fn, ms, label) {
  const t0 = Date.now();
  let last;
  while (Date.now() - t0 < ms) {
    last = await fn();
    if (last) return last;
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error(`${label} timed out, last=${JSON.stringify(last)}`);
}

async function shot(page, name) {
  const file = path.join(OUT, name);
  await page.screenshot({ path: file });
  console.log('saved', file);
}

async function main() {
  await mkdir(OUT, { recursive: true });
  const lines = [];
  const browser = await chromium.launch();
  const hostCtx = await browser.newContext({ viewport: { width: 1152, height: 648 } });
  const joinCtx = await browser.newContext({ viewport: { width: 1152, height: 648 } });
  const host = await hostCtx.newPage();
  const guest = await joinCtx.newPage();
  attach(host, 'host', lines);
  attach(guest, 'guest', lines);

  await host.addInitScript((pilot) => {
    localStorage.setItem('sts_pilot_v1', JSON.stringify(pilot));
  }, PILOT_A);
  await guest.addInitScript((pilot) => {
    localStorage.setItem('sts_pilot_v1', JSON.stringify(pilot));
  }, PILOT_B);

  await host.goto(BASE);
  await host.waitForSelector('#game');
  await host.waitForTimeout(300);

  const sigA = await host.evaluate(() => window.__STS_DEBUG.courseSignature(0x51a7, 1, 200));
  await guest.goto(BASE);
  await guest.waitForSelector('#game');
  const sigB = await guest.evaluate(() => window.__STS_DEBUG.courseSignature(0x51a7, 1, 200));
  const same = JSON.stringify(sigA) === JSON.stringify(sigB);
  console.log('course match', same, 'progress', sigA.progress, sigB.progress);
  if (!same) {
    console.log('hazards A', sigA.hazards.slice(0, 180));
    console.log('hazards B', sigB.hazards.slice(0, 180));
    console.log('clouds A', sigA.clouds);
    console.log('clouds B', sigB.clouds);
    throw new Error('deterministic course mismatch');
  }

  await host.keyboard.press('KeyM');
  await host.waitForTimeout(500);
  await host.keyboard.press('KeyH');
  const room = await waitFor(async () => {
    const state = await host.evaluate(() => ({
      screen: window.__STS_DEBUG.screen(),
      room: window.__STS_DEBUG.room(),
      status: window.__STS_DEBUG.status(),
      players: window.__STS_DEBUG.players(),
    }));
    if (state.screen === 'lobby' && state.status === 'live' && state.room) return state;
    return null;
  }, 15000, 'host lobby');
  console.log('host lobby', room);

  await guest.goto(`${BASE}/?room=${room.room}`);
  const both = await waitFor(async () => {
    const a = await host.evaluate(() => ({
      players: window.__STS_DEBUG.players(),
      status: window.__STS_DEBUG.status(),
      host: window.__STS_DEBUG.isHost(),
    }));
    const b = await guest.evaluate(() => ({
      screen: window.__STS_DEBUG.screen(),
      players: window.__STS_DEBUG.players(),
      status: window.__STS_DEBUG.status(),
      host: window.__STS_DEBUG.isHost(),
      room: window.__STS_DEBUG.room(),
    }));
    if (
      a.status === 'live' &&
      b.status === 'live' &&
      b.screen === 'lobby' &&
      a.players.length >= 2 &&
      b.players.length >= 2 &&
      a.host &&
      !b.host
    ) {
      return { a, b };
    }
    return null;
  }, 15000, 'presence');
  console.log('presence', JSON.stringify(both));
  await host.waitForTimeout(400);
  await shot(host, 'multiplayer-lobby.png');
  await shot(guest, 'multiplayer-lobby-guest.png');

  await host.keyboard.press('Enter');
  await waitFor(async () => {
    const screen = await guest.evaluate(() => window.__STS_DEBUG.screen());
    return screen === 'mpPlay' ? screen : null;
  }, 8000, 'guest run');
  await host.waitForTimeout(1600);
  await host.keyboard.down('ArrowUp');
  await guest.keyboard.down('ArrowDown');
  await host.waitForTimeout(900);
  await host.keyboard.up('ArrowUp');
  await guest.keyboard.up('ArrowDown');
  await host.waitForTimeout(400);

  const flight = await host.evaluate(() => ({
    screen: window.__STS_DEBUG.screen(),
    run: window.__STS_DEBUG.run(),
    remotes: window.__STS_DEBUG.remotes(),
  }));
  const guestFlight = await guest.evaluate(() => ({
    screen: window.__STS_DEBUG.screen(),
    run: window.__STS_DEBUG.run(),
    remotes: window.__STS_DEBUG.remotes(),
  }));
  console.log('flight host', JSON.stringify(flight));
  console.log('flight guest', JSON.stringify(guestFlight));
  if (flight.screen !== 'mpPlay' || guestFlight.screen !== 'mpPlay') {
    throw new Error('run did not start on both clients');
  }
  if (!flight.run || flight.run.seed !== guestFlight.run?.seed) {
    throw new Error('seed was not shared');
  }
  if (!flight.remotes.length || !guestFlight.remotes.length) {
    throw new Error('remote ships missing');
  }
  await shot(host, 'multiplayer-run.png');
  await shot(guest, 'multiplayer-run-guest.png');

  await host.evaluate(() => window.__STS_DEBUG.forceDie());
  await guest.evaluate(() => window.__STS_DEBUG.forceDie());
  await waitFor(async () => {
    const screen = await host.evaluate(() => window.__STS_DEBUG.screen());
    const guestScreen = await guest.evaluate(() => window.__STS_DEBUG.screen());
    return screen === 'mpResults' && guestScreen === 'mpResults' ? screen : null;
  }, 8000, 'results');
  await host.waitForTimeout(300);
  await shot(host, 'multiplayer-results.png');

  const solo = await hostCtx.newPage();
  attach(solo, 'solo', lines);
  await solo.goto(BASE);
  await solo.evaluate((pilot) => {
    localStorage.setItem('sts_pilot_v1', JSON.stringify(pilot));
  }, PILOT_A);
  await solo.reload();
  await solo.waitForSelector('#game');
  await solo.keyboard.press('KeyP');
  const soloScreen = await waitFor(async () => {
    const screen = await solo.evaluate(() => window.__STS_DEBUG.screen());
    return screen === 'play' ? screen : null;
  }, 4000, 'solo play');
  console.log('solo', soloScreen);

  await browser.close();
  const bad = lines.filter((l) => /error|Error|failed/i.test(l) && !/Download the React DevTools/i.test(l));
  if (bad.length) console.log('logs\n' + bad.join('\n'));
  else console.log('no error logs');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
