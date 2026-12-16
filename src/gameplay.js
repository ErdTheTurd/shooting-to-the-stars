import { GW, GH } from './renderer.js';
import { HAZARD_SPRITES, drawShip } from './sprites.js';
import { legDistance, destinationName } from './destinations.js';
import { Starfield } from './stars.js';
import { sfx } from './audio.js';
import { drawText } from './font.js';
import { drawPilot } from './sprites.js';

const SHIP_X = 48;
const SHIP_R = 6;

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
    let targetY = this.shipY;
    if (axis.ax || axis.ay) {
      const sp = 95;
      this.shipVY += axis.ay * sp * dt;
    } else {
      const g = input.pointer;
      targetY = g.y;
      const diff = targetY - this.shipY;
      this.shipVY += diff * 10 * dt;
    }
    this.shipVY *= 0.88;
    this.shipY += this.shipVY * dt;
    this.shipY = Math.max(16, Math.min(GH - 16, this.shipY));

    const moving = Math.abs(this.shipVY) > 8 || axis.ay;
    this.thrustT += dt * (moving ? 14 : 6);
    if (moving && Math.random() < 0.3) sfx.thrust();

    this.progress += this.speed * 60 * dt;
    this.totalScore += (this.speed * dt * 2) | 0;
    this.starfield.update(this.speed, performance.now() * 0.001);

    const difficulty = 1 + this.leg * 0.35;
    this.spawnT -= dt;
    if (this.spawnT <= 0) {
      this.spawnHazard(difficulty);
      this.spawnT = 0.45 / difficulty + Math.random() * 0.5;
    }

    for (const h of this.hazards) {
      h.x -= h.vx * dt;
      if (h.type === 'comet') h.tailPhase += dt * 20;
    }
  this.hazards = this.hazards.filter((h) => h.x > -30);

    for (const h of this.hazards) {
      const dx = SHIP_X - h.x;
      const dy = this.shipY - h.y;
      const dist = Math.hypot(dx, dy);
      const hitDist = SHIP_R + h.r - 2;
      if (dist < hitDist) {
        this.die();
        break;
      }
      if (!h.nearMissed && h.x < SHIP_X - 4 && dist < hitDist + 14) {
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
    const types = ['asteroid', 'asteroid', 'comet', 'star', 'planet'];
    let type = types[(Math.random() * types.length) | 0];
    if (this.leg < 1 && type === 'planet') type = 'asteroid';
    const spr = HAZARD_SPRITES[type];
    const y = 20 + Math.random() * (GH - 40);
    this.hazards.push({
      type,
      x: GW + 20 + Math.random() * 40,
      y,
      vx: (55 + Math.random() * 40) * difficulty,
      r: spr.r,
      tailPhase: 0,
      rot: Math.random() * 6.28,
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

    for (const h of this.hazards) {
      const spr = HAZARD_SPRITES[h.type];
      const ox = (h.x | 0) - ((spr.rows[0].length / 2) | 0);
      const oy = (h.y | 0) - ((spr.rows.length / 2) | 0);
      r.sprite(spr, ox, oy);
      if (h.type === 'comet') {
        for (let i = 1; i < 5; i++) {
          const tx = ox - i * 3 - ((Math.sin(h.tailPhase + i) * 2) | 0);
          const ty = oy + 2 + (i % 2);
          r.px(tx, ty, 15 - i > 9 ? 9 : 8);
          r.px(tx, ty + 1, 7);
        }
      }
    }

    let shakeX = 0;
    let shakeY = 0;
    if (this.shake > 0) {
      shakeX = ((Math.random() - 0.5) * 6) | 0;
      shakeY = ((Math.random() - 0.5) * 6) | 0;
    }

    if (this.alive) {
      const frame = (this.thrustT | 0) % 3;
      drawShip(r, this.pilot, SHIP_X + shakeX - 4, (this.shipY | 0) + shakeY - 4, frame);
    } else if (this.explosion) {
      const ex = this.explosion;
      const f = 1 - ex.t / 0.8;
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2 + f * 2;
        const rad = f * 20;
        r.px(
          (ex.x + Math.cos(a) * rad) | 0,
          (ex.y + Math.sin(a) * rad) | 0,
          [14, 15, 19, 23][i % 4],
        );
      }
      r.rect(ex.x - 2, ex.y - 2, 5, 5, 15);
    }

    if (this.nearMissFlash > 0) {
      r.rect(0, 0, GW, 4, 36);
      r.rect(0, GH - 4, GW, 4, 36);
    }
    if (this.hitFlash > 0) r.rect(0, 0, GW, GH, 14);

    drawPilot(r, this.pilot, 4, 4);
    r.rect(4, 22, 40, 1, 5);
    r.rect(4, 23, 38, 8, 1);
    drawText(r, this.pilot.name.slice(0, 8), 6, 25, 9, 1);

    const barW = 200;
    r.rect(90, 6, barW, 5, 1);
    r.rect(90, 6, (barW * prog) | 0, 5, 28);
    drawText(r, destinationName(this.leg).slice(0, 14), 92, 14, 8, 1);

    drawText(r, `SCORE ${this.totalScore | 0}`, GW - 92, 6, 10, 1);
    drawText(r, `LEG ${this.leg + 1}`, GW - 52, 14, 7, 1);
  }
}