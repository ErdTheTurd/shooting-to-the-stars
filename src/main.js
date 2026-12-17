import { Renderer } from './renderer.js';
import { Input } from './input.js';
import { resumeAudio, sfx } from './audio.js';
import { drawTextCentered } from './font.js';
import { drawTitle, CreatorScreen, drawLegComplete, drawGameOver } from './screens.js';
import { Gameplay } from './gameplay.js';
import { defaultPilot, loadPilot } from './storage.js';
import {
  loadDiffIndex,
  saveDiffIndex,
  clampDiffIndex,
  pointerOnSlider,
  indexFromPointerX,
  DIFF_LEVELS,
  diffLabel,
  SLIDER,
  LOBBY_SLIDER,
} from './difficulty.js';
import { net, normalizeRoom, makeRoomCode, copyInvite, roomFromLocation, setRoomQuery } from './net.js';
import {
  drawOnlineMenu,
  drawJoinScreen,
  drawLobby,
  drawResults,
  onlineHit,
  lobbyHit,
  resultsHit,
} from './multiplayer-ui.js';

const canvas = document.getElementById('game');
const renderer = new Renderer(canvas);
const input = new Input(canvas, renderer);
const creator = new CreatorScreen();

let screen = 'title';
let gameplay = null;
let titleBlink = true;
let titleT = 0;
let legScore = 0;
let fade = 0;
let fadeDir = 0;
let pendingScreen = null;
let diffIndex = loadDiffIndex();
let sliderDragging = false;
let afterCreate = null;
let pendingRoom = '';
let joinCode = '';
let runStartAt = 0;
let finishHold = 0;
let wipeoutT = 0;
let copiedT = 0;
let copyOk = false;
let standings = [];

window.addEventListener('keydown', (e) => {
  resumeAudio();
  if (screen === 'creator') creator.typeChar(e.key);
  if (screen === 'join') typeJoin(e.key);
});

function goPlay() {
  const pilot = loadPilot() || creator.pilot;
  if (!pilot.name?.trim()) pilot.name = 'STELLAR';
  creator.pilot = pilot;
  gameplay = new Gameplay(pilot, diffIndex);
  screen = 'play';
}

function transitionTo(next) {
  if (fadeDir !== 0) return;
  fadeDir = 1;
  pendingScreen = next;
}

function cutTo(next) {
  fade = 0;
  fadeDir = 0;
  pendingScreen = null;
  screen = next;
}

function setDiff(i) {
  const next = clampDiffIndex(i);
  if (next !== diffIndex) {
    diffIndex = saveDiffIndex(next);
    sfx.select();
  }
}

function currentPilot() {
  const pilot = loadPilot() || creator.pilot || defaultPilot();
  if (!pilot.name?.trim()) pilot.name = 'STELLAR';
  return pilot;
}

function beginHost() {
  const code = makeRoomCode();
  pendingRoom = code;
  joinCode = code;
  net.join(code, currentPilot(), diffIndex);
  transitionTo('lobby');
  sfx.start();
}

function beginJoin(code) {
  const room = normalizeRoom(code);
  if (room.length < 4) {
    sfx.ui();
    return;
  }
  pendingRoom = room;
  joinCode = room;
  net.join(room, currentPilot(), diffIndex);
  transitionTo('lobby');
  sfx.start();
}

function leaveToTitle() {
  net.leave();
  pendingRoom = '';
  gameplay = null;
  setRoomQuery('');
  transitionTo('title');
  sfx.ui();
}

function applyRun(msg) {
  gameplay = new Gameplay(currentPilot(), clampDiffIndex(msg.diffIndex), {
    seed: msg.seed >>> 0,
    leg: msg.leg | 0,
  });
  runStartAt = Number(msg.startAt) || Date.now();
  finishHold = 0;
  wipeoutT = 0;
  cutTo('mpPlay');
  sfx.start();
}

function buildStandings() {
  const rows = [];
  const seen = new Set();
  if (gameplay) {
    const dist = gameplay.dist || 1;
    rows.push({
      id: net.selfId,
      name: gameplay.pilot.name,
      score: gameplay.totalScore | 0,
      progress: gameplay.progress,
      dist,
      arrived: gameplay.alive && gameplay.progress >= dist - 1,
      self: true,
    });
    seen.add(net.selfId);
  }
  for (const remote of net.sampleRemotes(performance.now())) {
    if (seen.has(remote.id)) continue;
    seen.add(remote.id);
    const dist = remote.dist || gameplay?.dist || 1;
    rows.push({
      id: remote.id,
      name: remote.name,
      score: remote.score | 0,
      progress: remote.progress || 0,
      dist,
      arrived: remote.alive && (!!remote.finished || remote.progress >= dist - 1),
      self: false,
    });
  }
  for (const p of net.players) {
    if (seen.has(p.id)) continue;
    rows.push({
      id: p.id,
      name: p.name,
      score: 0,
      progress: 0,
      dist: gameplay?.dist || 1,
      arrived: false,
      self: p.id === net.selfId,
    });
  }
  rows.sort((a, b) => {
    if (a.arrived !== b.arrived) return a.arrived ? -1 : 1;
    if (b.progress !== a.progress) return b.progress - a.progress;
    return b.score - a.score;
  });
  return rows;
}

function openOnline() {
  sfx.ui();
  if (loadPilot()) transitionTo('online');
  else {
    afterCreate = 'online';
    transitionTo('creator');
  }
}

function typeJoin(ch) {
  if (ch === 'Backspace') {
    joinCode = joinCode.slice(0, -1);
    sfx.ui();
  } else if (/^[a-zA-Z0-9]$/.test(ch) && joinCode.length < 6) {
    joinCode += ch.toUpperCase();
    sfx.ui();
  }
}

function handleSlider(box, getIndex, apply) {
  if (input.pressed('ArrowLeft') || input.pressed('KeyA')) apply(getIndex() - 1);
  if (input.pressed('ArrowRight') || input.pressed('KeyD')) apply(getIndex() + 1);

  const g = input.pointer;
  if (input.pressed('Pointer') && pointerOnSlider(g.x, g.y, box)) {
    sliderDragging = true;
    apply(indexFromPointerX(g.x, box));
  }
  if (sliderDragging && input.pointer.down) apply(indexFromPointerX(g.x, box));
  if (!input.pointer.down) sliderDragging = false;
}

function lobbyView() {
  return {
    room: net.room,
    status: net.status,
    isHost: net.isHost,
    players: net.players,
    hostId: net.hostId,
    selfId: net.selfId,
    diffIndex: net.diffIndex,
    banner: net.banner,
    copied: copiedT > 0,
    copyOk,
  };
}

function pushState() {
  if (!gameplay) return;
  const dist = gameplay.dist || 1;
  net.sendState({
    y: gameplay.shipY,
    vy: gameplay.shipVY,
    tilt: Math.max(-1, Math.min(1, gameplay.shipVY / 150)),
    alive: gameplay.alive,
    shield: gameplay.nearMissFlash > 0,
    hit: !gameplay.alive || gameplay.hitFlash > 0,
    finished: gameplay.alive && gameplay.progress >= dist - 1,
    score: gameplay.totalScore | 0,
    progress: gameplay.progress,
    dist,
    leg: gameplay.leg,
    thrust: (gameplay.thrustT | 0) % 3,
    inRun: true,
  });
}

net.onStart = (msg) => {
  if (screen === 'title' || screen === 'creator' || screen === 'online' || screen === 'join') return;
  applyRun(msg);
};

net.onLobby = () => {
  if (screen === 'mpPlay' || screen === 'mpResults') {
    gameplay = null;
    cutTo('lobby');
    sfx.ui();
  }
};

net.onClock = (p) => {
  if (!gameplay || !runStartAt) return;
  if (Date.now() < runStartAt) return;
  const desiredStart = Date.now() - (p.sim + 0.05) * 1000;
  runStartAt += (desiredStart - runStartAt) * 0.45;
};

function loop(now) {
  const dt = Math.min(0.05, (now - (loop.last || now)) / 1000);
  loop.last = now;
  let skipCreatorInput = false;
  titleT += dt;
  if (copiedT > 0) copiedT -= dt;
  net.tick(dt);

  if (fadeDir !== 0) {
    fade += fadeDir * dt * 4;
    if (fadeDir > 0 && fade >= 1) {
      fade = 1;
      fadeDir = -1;
      if (pendingScreen === 'play') goPlay();
      else if (pendingScreen) screen = pendingScreen;
      pendingScreen = null;
    }
    if (fadeDir < 0 && fade <= 0) {
      fade = 0;
      fadeDir = 0;
    }
  }

  renderer.begin();

  if (screen === 'title') {
    titleBlink = (titleT * 1.8) % 2 < 1.4;
    if (fadeDir === 0) handleSlider(SLIDER, () => diffIndex, setDiff);
    drawTitle(renderer, titleT, titleBlink, 1 - fade, diffIndex);
    const hasPilot = !!loadPilot();
    if (hasPilot) drawTextCentered(renderer, 'P PLAY   E EDIT   M ONLINE', 116, 9, 1);
    else drawTextCentered(renderer, 'M ONLINE ROOM', 116, 9, 1);
    const hintClick =
      input.pressed('Pointer') &&
      input.pointer.y >= 180 &&
      input.pointer.y < 196 &&
      !pointerOnSlider(input.pointer.x, input.pointer.y);
    if (fadeDir === 0 && (input.pressed('KeyM') || hintClick)) openOnline();
    if (hasPilot && fadeDir === 0) {
      if (input.pressed('KeyP')) {
        sfx.start();
        transitionTo('play');
      }
      if (input.pressed('KeyE')) {
        transitionTo('creator');
        sfx.ui();
      }
    }
    if (fadeDir === 0 && (input.pressed('Enter') || input.pressed('Space'))) {
      resumeAudio();
      if (hasPilot) {
        sfx.start();
        transitionTo('play');
      } else {
        skipCreatorInput = true;
        transitionTo('creator');
        sfx.ui();
      }
    }
    if (
      fadeDir === 0 &&
      !hasPilot &&
      input.pressed('Pointer') &&
      !pointerOnSlider(input.pointer.x, input.pointer.y) &&
      input.pointer.y < 180
    ) {
      resumeAudio();
      skipCreatorInput = true;
      transitionTo('creator');
      sfx.ui();
    }
  } else if (screen !== 'lobby') {
    sliderDragging = false;
  }

  if (screen === 'creator') {
    creator.draw(renderer);
    if (!skipCreatorInput && fadeDir === 0) {
      const next = creator.handle(input, 'title');
      if (next === 'play') {
        const dest = afterCreate;
        afterCreate = null;
        if (dest === 'online') transitionTo('online');
        else if (dest === 'join') beginJoin(pendingRoom);
        else transitionTo('play');
      } else if (next) {
        afterCreate = null;
        transitionTo(next);
      }
    }
  }

  if (screen === 'online' && fadeDir === 0) {
    drawOnlineMenu(renderer, titleT);
    const hit = input.pressed('Pointer') ? onlineHit(input.pointer.x, input.pointer.y) : null;
    if (input.pressed('KeyH') || hit === 'host') beginHost();
    else if (input.pressed('KeyJ') || hit === 'join') {
      joinCode = '';
      transitionTo('join');
      sfx.ui();
    } else if (input.pressed('Escape') || hit === 'back') {
      transitionTo('title');
      sfx.ui();
    }
  } else if (screen === 'online') {
    drawOnlineMenu(renderer, titleT);
  }

  if (screen === 'join') {
    drawJoinScreen(renderer, joinCode, titleT);
    if (fadeDir === 0) {
      if (input.pressed('Enter')) beginJoin(joinCode);
      if (input.pressed('Escape')) {
        transitionTo('online');
        sfx.ui();
      }
    }
  }

  if (screen === 'lobby') {
    drawLobby(renderer, titleT, lobbyView());
    if (fadeDir === 0) {
      if (net.isHost) {
        handleSlider(LOBBY_SLIDER, () => net.diffIndex, (i) => {
          const prev = net.diffIndex;
          const next = net.setDiff(i);
          if (next !== prev) sfx.select();
        });
      } else sliderDragging = false;
      const hit = input.pressed('Pointer') ? lobbyHit(input.pointer.x, input.pointer.y) : null;
      if (
        net.isHost &&
        net.status === 'live' &&
        (input.pressed('Enter') || input.pressed('Space') || hit === 'launch')
      ) {
        const msg = net.startRun();
        if (msg) applyRun(msg);
      }
      if (input.pressed('KeyC') || hit === 'copy') {
        copyInvite(net.room).then((ok) => {
          copyOk = ok;
          copiedT = 1.6;
        });
      }
      if (input.pressed('Escape') || hit === 'leave') leaveToTitle();
    }
  }

  if (screen === 'play' && gameplay) {
    const st = gameplay.update(dt, input);
    gameplay.draw(renderer, now);
    if (st === 'legComplete') {
      screen = 'legComplete';
      legScore = gameplay.totalScore;
    } else if (st === 'dead') {
      screen = 'gameOver';
      legScore = gameplay.totalScore;
    }
  }

  if (screen === 'mpPlay' && gameplay) {
    if (Date.now() < runStartAt) gameplay.simTimeTarget = 0;
    else gameplay.simTimeTarget = Math.max(0, (Date.now() - runStartAt) / 1000);
    const st = gameplay.update(dt, input);
    pushState();
    net.tickHostClock(gameplay.simTime);
    net.maybeAnnounceRun();
    const remotes = net.sampleRemotes(performance.now());
    const countdown = Math.max(0, (runStartAt - Date.now()) / 1000);
    gameplay.draw(renderer, now, {
      remotes,
      room: net.room,
      countdown,
      banner: countdown <= 0 ? net.banner : '',
    });
    const others = net.players.filter((p) => p.id !== net.selfId);
    const unknown = others.length > 0 && remotes.length < others.length && gameplay.simTime < 2;
    const anyAlive =
      gameplay.alive || remotes.some((remote) => remote.alive || remote.stale) || unknown;
    if (!anyAlive && gameplay.simTime > 0.45) wipeoutT += dt;
    else wipeoutT = 0;
    if (st === 'legComplete') finishHold += dt;
    else finishHold = 0;
    if (finishHold > 0.55 || wipeoutT > 0.7) {
      standings = buildStandings();
      screen = 'mpResults';
    }
    if (input.pressed('Escape')) {
      net.markPit();
      cutTo('lobby');
      sfx.ui();
    }
  }

  if (screen === 'mpResults') {
    drawResults(renderer, titleT, lobbyView(), standings);
    const hit = input.pressed('Pointer') ? resultsHit(input.pointer.x, input.pointer.y) : null;
    if (
      net.isHost &&
      net.status === 'live' &&
      (input.pressed('Enter') || input.pressed('Space') || hit === 'again')
    ) {
      const msg = net.startRun();
      if (msg) applyRun(msg);
    }
    if (input.pressed('Escape') || hit === 'lobby') {
      net.clearRun();
      gameplay = null;
      cutTo('lobby');
      sfx.ui();
    }
  }

  if (screen === 'legComplete' && gameplay) {
    drawLegComplete(renderer, gameplay.leg, legScore, gameplay.arrivalAnim || 1);
    if (input.pressed('Enter') || input.pressed('Space') || input.pressed('Pointer')) {
      sfx.start();
      gameplay.nextLeg();
      screen = 'play';
    }
  }

  if (screen === 'gameOver') {
    const dId = gameplay?.diff?.id || diffLabel(diffIndex);
    drawGameOver(renderer, legScore, gameplay?.leg ?? 0, dId);
    if (input.pressed('Enter') || input.pressed('Space') || input.pressed('Pointer')) {
      sfx.start();
      goPlay();
    }
    if (input.pressed('KeyC')) {
      transitionTo('creator');
      sfx.ui();
    }
    if (input.pressed('Escape')) {
      transitionTo('title');
      sfx.ui();
    }
  }

  if (fade > 0) {
    const steps = Math.ceil(fade * 6);
    for (let y = 0; y < 216; y += 2) {
      for (let x = (y + steps) % 4; x < 384; x += 4) {
        if ((x + y) % Math.max(1, 5 - steps) === 0) renderer.px(x, y, 0);
      }
    }
  }

  renderer.end();
  input.flush();
  requestAnimationFrame(loop);
}

const linkedRoom = roomFromLocation();
if (linkedRoom) {
  pendingRoom = linkedRoom;
  joinCode = linkedRoom;
  if (loadPilot()) beginJoin(linkedRoom);
  else {
    afterCreate = 'join';
    screen = 'creator';
  }
}

requestAnimationFrame(loop);

if (import.meta.env.DEV) {
  window.__STS_DEBUG = {
    forceDie() {
      if (gameplay) {
        gameplay.die();
        if (screen === 'play') {
          screen = 'gameOver';
          legScore = gameplay.totalScore;
        }
      }
    },
    invuln(on = true) {
      if (gameplay) gameplay._debugInvuln = on;
    },
    setDiff(i) {
      setDiff(i);
    },
    getDiff() {
      return DIFF_LEVELS[diffIndex];
    },
    screen: () => screen,
    room: () => net.room,
    status: () => net.status,
    isHost: () => net.isHost,
    players: () =>
      net.players.map((p) => ({
        id: p.id,
        name: p.name,
        host: p.id === net.hostId,
        ship: p.pilot?.ship ?? 0,
      })),
    remotes: () =>
      net.sampleRemotes(performance.now()).map((r) => ({
        name: r.name,
        y: r.y,
        alive: r.alive,
        stale: r.stale,
      })),
    run: () => (net.run ? { seed: net.run.seed, diffIndex: net.run.diffIndex } : null),
    courseSignature(seed, diff = 1, ticks = 180) {
      const pilot = loadPilot() || defaultPilot();
      const g = new Gameplay(pilot, diff, { seed: seed >>> 0, leg: 0 });
      const fake = {
        axis: () => ({ ax: 0, ay: 0 }),
        pointer: { x: 192, y: 108, down: false },
      };
      const tick = 1 / 60;
      for (let i = 0; i < ticks; i++) {
        g.simTimeTarget = (i + 1) * tick;
        g.update(tick, fake);
      }
      return {
        hazards: g.hazards.map((h) => `${h.type}:${h.x | 0}:${h.y | 0}:${h.variant}`).join('|'),
        clouds: g.starfield.clouds.map((c) => `${c.x | 0},${c.y | 0},${c.seed}`).join('|'),
        progress: g.courseProgress | 0,
      };
    },
  };
}
