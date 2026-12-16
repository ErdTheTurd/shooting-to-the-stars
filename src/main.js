import { Renderer } from './renderer.js';
import { Input } from './input.js';
import { resumeAudio, sfx } from './audio.js';
import { drawTextCentered } from './font.js';
import { drawTitle, CreatorScreen, drawLegComplete, drawGameOver } from './screens.js';
import { Gameplay } from './gameplay.js';
import { loadPilot } from './storage.js';

const canvas = document.getElementById('game');
const renderer = new Renderer(canvas);
const input = new Input(canvas, renderer);
const creator = new CreatorScreen();

let screen = 'title';
let gameplay = null;
let titleBlink = true;
let titleT = 0;
let legScore = 0;

window.addEventListener('keydown', (e) => {
  resumeAudio();
  if (screen === 'creator') creator.typeChar(e.key);
});

function goPlay() {
  const pilot = loadPilot() || creator.pilot;
  if (!pilot.name?.trim()) pilot.name = 'STELLAR';
  creator.pilot = pilot;
  gameplay = new Gameplay(pilot);
  screen = 'play';
}

function loop(now) {
  const dt = Math.min(0.05, (now - (loop.last || now)) / 1000);
  loop.last = now;
  let skipCreatorInput = false;

  renderer.begin();

  if (screen === 'title') {
    titleT += dt;
    titleBlink = (titleT * 1.8) % 2 < 1.4;
    drawTitle(renderer, titleT, titleBlink);
    const hasPilot = !!loadPilot();
    if (hasPilot) {
      drawTextCentered(renderer, 'P PLAY  E EDIT PILOT', 152, 9, 1);
      if (input.pressed('KeyP')) {
        sfx.start();
        goPlay();
      }
      if (input.pressed('KeyE')) {
        screen = 'creator';
        sfx.ui();
      }
    }
    if (input.pressed('Enter') || input.pressed('Space')) {
      resumeAudio();
      if (hasPilot) goPlay();
      else {
        screen = 'creator';
        skipCreatorInput = true;
        sfx.ui();
      }
    }
    if (!hasPilot && input.pressed('Pointer')) {
      resumeAudio();
      screen = 'creator';
      skipCreatorInput = true;
      sfx.ui();
    }
  }

  if (screen === 'creator') {
    creator.draw(renderer, input);
    if (!skipCreatorInput) {
      const next = creator.handle(input, 'title');
      if (next === 'play') goPlay();
      else if (next) screen = next;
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
    drawLegComplete(renderer, gameplay.leg, legScore);
    if (input.pressed('Enter') || input.pressed('Space') || input.pressed('Pointer')) {
      sfx.start();
      gameplay.nextLeg();
      screen = 'play';
    }
  }

  if (screen === 'gameOver') {
    drawGameOver(renderer, legScore, gameplay?.leg ?? 0);
    if (input.pressed('Enter') || input.pressed('Space') || input.pressed('Pointer')) {
      sfx.start();
      goPlay();
    }
    if (input.pressed('KeyC')) {
      screen = 'creator';
      sfx.ui();
    }
    if (input.pressed('Escape')) {
      screen = 'title';
      sfx.ui();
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
  };
}