import { GW, GH } from './renderer.js';
import { drawShip, drawPilotPortrait, SHIP_H } from './sprites.js';
import { legDistance, destinationName } from './destinations.js';
import { Starfield } from './stars.js';
import { sfx } from './audio.js';
import { drawText } from './font.js';
import { drawHazard, hazardRadius } from './hazards-draw.js';

const SHIP_X = 58;
const SHIP_R = 11;

export class Gameplay {
  constructor(pilot) {
    this.pilot = pilot;
    this.resetRun();
  }

  resetRun() {
    this.leg = 0;
    this.totalScore = 0;
    this.startLeg();
  }

  startLeg() {
    this.progress = 0;
    this.dist = legDistance(this.leg);
    this.speed = 1.6 + this.leg * 0.12;
    this.spawnT = 0;
    this.hazards = [];
    this.shipY = GH / 2;
    this.shipVY = 0;
    this.alive = true;
    this.legDone = false;
    this.nearMissFlash = 0;
    this.hitFlash = 0;
    this.explosion = null;
    this.thrustT = 0;
    this.nearMisses = 0;
    this.starfield = this.starfield || new Starfield();
    this.shake = 0;
    this.seedInitialHazards();
  }

  seedInitialHazards() {
    const types = ['asteroid', 'asteroid', 'comet', 'star', 'planet'];
    for (let i = 0; i < 5; i++) {
      const type = types[i % types.length];
      this.hazards.push({
        type,
        x: 160 + i * 42 + Math.random() * 20,
        y: 36 + (i * 31) % (GH - 72),
        vx: (50 + Math.random() * 25) * (1 + this.leg * 0.2),
        r: hazardRadius(type),
        tailPhase: Math.random() * 6,
        phase: Math.random() * 6.28,
        bandPhase: Math.random() * 4,
        nearMissed: false,
      });
    }
  }

  nextLeg() {
    this.leg++;
    this.startLeg();
  }

  update(dt, input) {
    if (!this.alive) {
      if (this.explosion) {
        this.explosion.t -= dt;
        if (this.explosion.t <= 0) return 'dead';
      }
      return 'dead';
    }
    if (this.legDone) return 'legComplete';

    const axis = input.axis();
    if (axis.ax || axis.ay) {
      const sp = 95;
      this.shipVY += axis.ay * sp * dt;
    } else {
      const g = input.pointer;
      const diff = g.y - this.shipY;
      this.shipVY += diff * 10 * dt;
    }
    this.shipVY *= 0.88;
    this.shipY += this.shipVY * dt;
    this.shipY = Math.max(20, Math.min(GH - 20, this.shipY));

    const moving = Math.abs(this.shipVY) > 8 || axis.ay;
    this.thrustT += dt * (moving ? 14 : 6);
    if (moving && Math.random() < 0.25) sfx.thrust();

    this.progress += this.speed * 60 * dt;
    this.totalScore += (this.speed * dt * 2) | 0;
    this.starfield.update(this.speed, performance.now() * 0.001);

    const difficulty = 1 + this.leg * 0.35;
    this.spawnT -= dt;
    if (this.spawnT <= 0) {
      this.spawnHazard(difficulty);
      this.spawnT = 0.35 / difficulty + Math.random() * 0.45;
    }

    const t = performance.now() * 0.001;
    for (const h of this.hazards) {
      h.x -= h.vx * dt;
      if (h.type === 'comet') h.tailPhase += dt * 22;
      if (h.type === 'planet') h.bandPhase += dt * 0.5;
      if (h.type === 'star') h.phase += dt;
    }
    this.hazards = this.hazards.filter((h) => h.x > -40);

    for (const h of this.hazards) {
      const dx = SHIP_X - h.x;
      const dy = this.shipY - h.y;
      const dist = Math.hypot(dx, dy);
      const hitDist = SHIP_R + h.r - 3;
      if (dist < hitDist) {
        this.die();
        break;
      }
      if (!h.nearMissed && h.x < SHIP_X - 6 && dist < hitDist + 18) {
        h.nearMissed = true;
        this.nearMisses++;
        this.totalScore += 50;
        this.nearMissFlash = 0.25;
        sfx.nearMiss();
      }
    }

    if (this.nearMissFlash > 0) this.nearMissFlash -= dt;
    if (this.hitFlash > 0) this.hitFlash -= dt;
    if (this.shake > 0) this.shake -= dt;

    if (this.progress >= this.dist) {
      this.legDone = true;
      sfx.legComplete();
    }

    return 'play';
  }

  spawnHazard(difficulty) {
    const types = ['asteroid', 'asteroid', 'comet', 'star', 'planet', 'asteroid'];
    const type = types[(Math.random() * types.length) | 0];
    const y = 24 + Math.random() * (GH - 48);
    this.hazards.push({
      type,
      x: GW + 24 + Math.random() * 50,
      y,
      vx: (58 + Math.random() * 45) * difficulty,
      r: hazardRadius(type),
      tailPhase: Math.random() * 6,
      phase: Math.random() * 6.28,
      bandPhase: Math.random() * 4,
      nearMissed: false,
    });
  }

  die() {
    this.alive = false;
    this.hitFlash = 0.5;
    this.shake = 0.4;
    sfx.hit();
    this.explosion = { t: 0.8, x: SHIP_X, y: this.shipY };
  }

  draw(r, t) {
    this.starfield.draw(r);
    const prog = Math.min(1, this.progress / this.dist);
    this.starfield.drawPlanet(r, prog, this.leg);

    const time = t * 0.001;
    for (const h of this.hazards) drawHazard(r, h, time);

    let shakeX = 0;
    let shakeY = 0;
    if (this.shake > 0) {
      shakeX = ((Math.random() - 0.5) * 6) | 0;
      shakeY = ((Math.random() - 0.5) * 6) | 0;
    }

    const shipDy = (this.shipY | 0) - (SHIP_H >> 1) + shakeY;
    const shipDx = SHIP_X - 10 + shakeX;

    if (this.alive) {
      const frame = (this.thrustT | 0) % 3;
      drawShip(r, this.pilot, shipDx, shipDy, frame);
    } else if (this.explosion) {
      const ex = this.explosion;
      const f = 1 - ex.t / 0.8;
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2 + f * 2;
        const rad = f * 28;
        r.px(
          (ex.x + Math.cos(a) * rad) | 0,
          (ex.y + Math.sin(a) * rad) | 0,
          [14, 15, 19, 23][i % 4],
        );
      }
      r.rect(ex.x - 3, ex.y - 3, 7, 7, 15);
    }

    if (this.nearMissFlash > 0) {
      r.rect(0, 0, GW, 4, 36);
      r.rect(0, GH - 4, GW, 4, 36);
    }
    if (this.hitFlash > 0) r.rect(0, 0, GW, GH, 14);

    r.rect(2, 2, 44, 40, 1);
    r.rect(3, 3, 42, 38, 2);
    drawPilotPortrait(r, this.pilot, 24, 24, 1);
    drawText(r, this.pilot.name.slice(0, 8), 50, 8, 9, 1);

    const barW = 190;
    r.rect(96, 6, barW, 6, 1);
    r.rect(97, 7, ((barW - 2) * prog) | 0, 4, 28);
    drawText(r, destinationName(this.leg).slice(0, 14), 98, 15, 8, 1);

    drawText(r, `SCORE ${this.totalScore | 0}`, GW - 88, 6, 10, 1);
    drawText(r, `LEG ${this.leg + 1}`, GW - 48, 15, 7, 1);
  }
}