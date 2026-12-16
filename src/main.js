import { Renderer } from './renderer.js';
import { Input } from './input.js';
import { resumeAudio, sfx } from './audio.js';
import { drawTextCentered } from './font.js';
import { drawTitle, CreatorScreen, drawLegComplete, drawGameOver } from './screens.js';
import { Gameplay } from './gameplay.js';
import { loadPilot } from './storage.js';
import {
  loadDiffIndex,
  saveDiffIndex,
  clampDiffIndex,
  pointerOnSlider,
  indexFromPointerX,
  DIFF_LEVELS,
  diffLabel,
} from './difficulty.js';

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

window.addEventListener('keydown', (e) => {
  resumeAudio();
  if (screen === 'creator') creator.typeChar(e.key);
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

function setDiff(i) {
  const next = clampDiffIndex(i);
  if (next !== diffIndex) {
    diffIndex = saveDiffIndex(next);
    sfx.select();
  }
}

function handleTitleSlider() {
  if (input.pressed('ArrowLeft') || input.pressed('KeyA')) {
    setDiff(diffIndex - 1);
  }
  if (input.pressed('ArrowRight') || input.pressed('KeyD')) {
    setDiff(diffIndex + 1);
  }

  const g = input.pointer;
  if (input.pressed('Pointer') && pointerOnSlider(g.x, g.y)) {
    sliderDragging = true;
    setDiff(indexFromPointerX(g.x));
  }
  if (sliderDragging && input.pointer.down) {
    setDiff(indexFromPointerX(g.x));
  }
  if (!input.pointer.down) sliderDragging = false;
}

function loop(now) {
  const dt = Math.min(0.05, (now - (loop.last || now)) / 1000);
  loop.last = now;
  let skipCreatorInput = false;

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
    titleT += dt;
    titleBlink = (titleT * 1.8) % 2 < 1.4;
    handleTitleSlider();
    drawTitle(renderer, titleT, titleBlink, 1 - fade, diffIndex);
    const hasPilot = !!loadPilot();
    if (hasPilot) {
      drawTextCentered(renderer, 'P PLAY  E EDIT PILOT', 116, 9, 1);
      if (input.pressed('KeyP')) {
        sfx.start();
        transitionTo('play');
      }
      if (input.pressed('KeyE')) {
        transitionTo('creator');
        sfx.ui();
      }
    }
    /* Enter starts; pointer on slider only adjusts difficulty */
    if (input.pressed('Enter') || input.pressed('Space')) {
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
      !hasPilot &&
      input.pressed('Pointer') &&
      !pointerOnSlider(input.pointer.x, input.pointer.y)
    ) {
      resumeAudio();
      skipCreatorInput = true;
      transitionTo('creator');
      sfx.ui();
    }
  } else {
    sliderDragging = false;
  }

  if (screen === 'creator') {
    creator.draw(renderer);
    if (!skipCreatorInput && fadeDir === 0) {
      const next = creator.handle(input, 'title');
      if (next === 'play') {
        transitionTo('play');
      } else if (next) transitionTo(next);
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

requestAnimationFrame(loop);

if (import.meta.env.DEV) {
  window.__STS_DEBUG = {
    forceDie() {
      if (gameplay) {
        gameplay.die();
        screen = 'gameOver';
        legScore = gameplay.totalScore;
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
  };
}