import { GW, GH } from './renderer.js';
import { drawShip, drawShipFx, drawHudBust, SHIP_H } from './sprites.js';
import { legDistance, destinationShort } from './destinations.js';
import { Starfield } from './stars.js';
import { sfx } from './audio.js';
import { drawText, drawDisplayCentered } from './font.js';
import { drawHazard, hazardRadius } from './hazards-draw.js';
import { Particles } from './particles.js';
import { getDiff, loadDiffIndex } from './difficulty.js';
import { mixSeed, mulberry32 } from './rng.js';

function pilotOr(p) {
  if (p && typeof p.ship === 'number' && p.name) return p;
  return { name: 'PILOT', body: 0, helmet: 0, suit: 0, ship: 0, visor: 0, trim: 0 };
}

const SHIP_X = 62;
const SHIP_R = 12;

export class Gameplay {
  constructor(pilot, diffIndex = loadDiffIndex(), course = null) {
    this.pilot = pilot;
    this.diffIndex = diffIndex;
    this.diff = getDiff(diffIndex);
    this.particles = new Particles();
    this.course = course;
    this.shared = !!course;
    this.simTime = 0;
    this.simTimeTarget = 0;
    this.courseProgress = 0;
    this.rng = null;
    this.resetRun();
  }

  resetRun() {
    this.leg = 0;
    this.totalScore = 0;
    this.arrivalAnim = 0;
    this.startLeg();
  }

  startLeg() {
    const d = this.diff;
    this.progress = 0;
    this.courseProgress = 0;
    this.dist = legDistance(this.leg) * d.leg;
    this.speed = (1.6 + this.leg * 0.12) * d.speed;
    this.spawnT = 0.6;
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
    this.shake = 0;
    this.arrivalAnim = 0;
    this.simTime = 0;
    this.rng = null;
    if (this.course) {
      this.rng = mulberry32(mixSeed(this.course.seed >>> 0, this.leg));
      this.starfield = new Starfield(this.rng);
    } else {
      this.starfield = this.starfield || new Starfield();
    }
    this.seedInitialHazards();
  }

  seedInitialHazards() {
    const d = this.diff;
    const types = ['asteroid', 'comet', 'star', 'planet', 'asteroid', 'comet'];
    const ys = [48, 160, 90, 140, 70, 120];
    const count = Math.min(d.seed, types.length);
    for (let i = 0; i < count; i++) {
      const type = types[i % types.length];
      this.hazards.push({
        type,
        x: 180 + i * 52,
        y: ys[i],
        vx: (40 + (i * 9) % 20) * d.speed * (1 + this.leg * 0.12),
        r: hazardRadius(type),
        tailPhase: i * 1.2,
        phase: i * 0.8,
        bandPhase: i,
        variant: i,
        nearMissed: false,
      });
    }
  }

  nextLeg() {
    this.leg++;
    this.startLeg();
  }

  _control(dt, input) {
    const axis = input.axis();
    if (axis.ax || axis.ay) {
      this.shipVY += axis.ay * 95 * dt;
    } else {
      const g = input.pointer;
      this.shipVY += (g.y - this.shipY) * 10 * dt;
    }
    this.shipVY *= 0.88;
    this.shipY += this.shipVY * dt;
    this.shipY = Math.max(28, Math.min(GH - 28, this.shipY));

    const moving = Math.abs(this.shipVY) > 8 || axis.ay;
    this.thrustT += dt * (moving ? 14 : 6);
    if (moving && Math.random() < 0.2) sfx.thrust();
  }

  _stepWorld(dt, rand, collide) {
    const advance = this.speed * 60 * dt;
    if (this.shared) {
      this.courseProgress += advance;
      if (this.alive) this.progress = this.courseProgress;
    } else {
      this.progress += advance;
      this.courseProgress = this.progress;
    }
    if (this.alive) this.totalScore += (this.speed * dt * 2) | 0;

    const skyT = this.shared ? this.simTime : performance.now() * 0.001;
    this.starfield.update(this.speed, skyT, this.shared ? rand : Math.random);

    const d = this.diff;
    const legScale = 1 + this.leg * d.ramp;
    this.spawnT -= dt;
    if (this.spawnT <= 0) {
      this.spawnHazard(legScale, this.shared ? rand : Math.random);
      this.spawnT = (0.32 / legScale) / d.spawn + (this.shared ? rand : Math.random)() * (0.55 / d.spawn);
    }

    for (const h of this.hazards) {
      h.x -= h.vx * dt;
      if (h.type === 'comet') h.tailPhase += dt * 22;
      if (h.type === 'planet') h.bandPhase += dt * 0.5;
      if (h.type === 'star') h.phase += dt;
    }
    this.hazards = this.hazards.filter((h) => h.x > -40);

    if (collide && this.alive) {
      for (const h of this.hazards) {
        const dx = SHIP_X - h.x;
        const dy = this.shipY - h.y;
        const dist = Math.hypot(dx, dy);
        const hitDist = SHIP_R + h.r - 3 - d.hitPad;
        if (dist < hitDist && !this._debugInvuln) {
          this.die();
          break;
        }
        if (!h.nearMissed && h.x < SHIP_X - 6 && dist < hitDist + 18) {
          h.nearMissed = true;
          this.nearMisses++;
          this.totalScore += 50;
          this.nearMissFlash = 0.28;
          sfx.nearMiss();
          for (let i = 0; i < 6; i++) {
            this.particles.trail(SHIP_X + 8, this.shipY, 1, (Math.random() - 0.5) * 2);
          }
        }
      }
    }

    const travel = this.shared ? this.courseProgress : this.progress;
    if (!this.legDone && travel >= this.dist) {
      this.legDone = true;
      this.arrivalAnim = 0;
      sfx.legComplete();
      if (this.alive) this.particles.burst(SHIP_X + 20, this.shipY, 10, 'spark');
    }
  }

  update(dt, input) {
    this.particles.update(dt);

    if (!this.shared) {
      if (!this.alive) {
        if (this.explosion) {
          this.explosion.t -= dt;
          if (this.explosion.t <= 0) return 'dead';
        }
        return 'dead';
      }
      if (this.legDone) {
        this.arrivalAnim = Math.min(1, this.arrivalAnim + dt * 1.2);
        return 'legComplete';
      }
    }

    if (this.alive && !this.legDone) this._control(dt, input);

    if (this.shared) {
      if (!this.legDone) {
        const tick = 1 / 60;
        let n = 0;
        while (this.simTime + tick <= this.simTimeTarget + 1e-6 && n < 240) {
          const behind = this.simTimeTarget - (this.simTime + tick);
          this._stepWorld(tick, this.rng, this.alive && behind < 0.08);
          this.simTime += tick;
          n++;
          if (this.legDone) break;
        }
      } else {
        this.arrivalAnim = Math.min(1, this.arrivalAnim + dt * 1.2);
      }
      if (this.explosion) this.explosion.t -= dt;
    } else {
      this._stepWorld(dt, Math.random, true);
    }

    if (this.nearMissFlash > 0) this.nearMissFlash -= dt;
    if (this.hitFlash > 0) this.hitFlash -= dt;
    if (this.shake > 0) this.shake -= dt;

    if (this.shared && this.legDone) return 'legComplete';
    return 'play';
  }

  spawnHazard(legScale, rand = Math.random) {
    const d = this.diff;
    const types = ['asteroid', 'asteroid', 'comet', 'star', 'planet', 'asteroid'];
    const type = types[(rand() * types.length) | 0];
    this.hazards.push({
      type,
      x: GW + 24 + rand() * 50,
      y: 30 + rand() * (GH - 60),
      vx: (58 + rand() * 45) * legScale * d.speed,
      r: hazardRadius(type),
      tailPhase: rand() * 6,
      phase: rand() * 6.28,
      bandPhase: rand() * 4,
      variant: (rand() * 4) | 0,
      nearMissed: false,
    });
  }

  die() {
    this.alive = false;
    this.hitFlash = 0.55;
    this.shake = 0.55;
    sfx.hit();
    this.explosion = { t: 0.9, x: SHIP_X, y: this.shipY };
    this.particles.burst(SHIP_X, this.shipY, 22, 'debris');
    this.particles.burst(SHIP_X, this.shipY, 12, 'spark');
  }

  drawCockpitHud(r, prog, view) {
    /* instrument strip with panel texture */
    r.rect(0, 0, GW, 28, 2);
    r.rect(0, 1, GW, 26, 1);
    for (let x = 0; x < GW; x++) {
      if (x % 7 === 0) r.px(x, 1, 3);
      if ((x % 11) === 3) r.px(x, 26, 3);
      if ((x + 2) % 9 === 0) r.px(x, 14, 2);
    }
    /* rivets + screws */
    for (let x = 8; x < GW; x += 48) {
      r.px(x, 3, 8);
      r.px(x + 1, 3, 8);
      r.px(x, 24, 8);
    }
    /* portrait bezel */
    r.rect(3, 3, 24, 22, 3);
    r.rect(4, 4, 22, 20, 0);
    drawHudBust(r, this.pilot, 5, 5, false);

    drawText(r, this.pilot.name.slice(0, 8), 30, 5, 9, 1);

    const barW = 160;
    r.rect(100, 5, barW, 8, 3);
    r.rect(101, 6, ((barW - 2) * prog) | 0, 6, 26);
    /* hash marks on bar */
    for (let i = 1; i < 4; i++) r.px(100 + ((barW * i) / 4) | 0, 5, 8);
    drawText(r, destinationShort(this.leg), 102, 16, 8, 1);
    drawText(r, this.diff.id, 160, 16, 6, 1);
    if (view?.room) drawText(r, view.room, 214, 16, 21, 1);

    drawText(r, `SCR ${this.totalScore | 0}`, GW - 78, 5, 10, 1);
    drawText(r, `LEG ${this.leg + 1}`, GW - 48, 16, 7, 1);

    /* bottom keel strip */
    r.rect(0, GH - 8, GW, 8, 2);
    r.rect(0, GH - 7, GW, 6, 1);
    for (let x = 0; x < GW; x += 5) r.px(x, GH - 4, 3);
    if (view?.room) drawText(r, 'ESC LOBBY', 8, GH - 16, 6, 1);
  }

  _remoteDx(remote, remotes, shakeX) {
    let nudge = 0;
    if (Math.abs(remote.y - this.shipY) < 16) nudge += 22;
    for (const other of remotes) {
      if (other.id === remote.id) break;
      if (Math.abs(other.y - remote.y) < 12) nudge += 18;
    }
    return SHIP_X - 10 + shakeX + Math.min(52, nudge);
  }

  _drawRemotes(r, remotes, shakeX, shakeY) {
    for (const remote of remotes) {
      if (remote.stale && remote.alive) continue;
      const pilot = pilotOr(remote.pilot);
      const dx = this._remoteDx(remote, remotes, shakeX);
      const dy = (remote.y | 0) - (SHIP_H >> 1) + shakeY;
      const tag = String(remote.name || pilot.name || 'PILOT').slice(0, 8);
      let tx = dx;
      if (tx + tag.length * 6 > GW - 4) tx = GW - 4 - tag.length * 6;
      if (tx < 2) tx = 2;
      let ty = dy - 9;
      if (ty < 30) ty = dy + SHIP_H + 2;
      r.rect(tx - 1, ty - 1, tag.length * 6, 9, 0);
      drawText(r, tag, tx, ty, remote.alive ? 21 : 6, 1);

      if (!remote.alive) {
        const ex = dx + 16;
        const ey = dy + 6;
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2;
          r.px((ex + Math.cos(a) * 7) | 0, (ey + Math.sin(a) * 4) | 0, i % 2 ? 45 : 46);
        }
        r.rect(ex - 2, ey - 1, 5, 3, 45);
        continue;
      }
      if (remote.hit && ((performance.now() / 70) | 0) % 2 === 0) continue;
      const tilt = Math.max(-1.15, Math.min(1.15, remote.tilt || remote.vy / 150));
      drawShipFx(r, pilot, dx, dy, remote.thrust | 0, {
        ghost: true,
        bank: tilt,
        shield: !!remote.shield,
      });
    }
  }

  draw(r, t, view = null) {
    let shakeX = 0;
    let shakeY = 0;
    if (this.shake > 0) {
      shakeX = ((Math.random() - 0.5) * 8) | 0;
      shakeY = ((Math.random() - 0.5) * 8) | 0;
    }

    /* offset draw via manual offsets on entities */
    this.starfield.draw(r);
    const travelled = this.shared ? this.courseProgress : this.progress;
    const prog = Math.min(1, travelled / this.dist);
    this.starfield.drawPlanet(r, prog, this.leg);

    const time = t * 0.001;
    for (const h of this.hazards) {
      const hx = { ...h, x: h.x + shakeX, y: h.y + shakeY };
      drawHazard(r, hx, time);
    }

    this.particles.draw(r);

    if (view?.remotes?.length) this._drawRemotes(r, view.remotes, shakeX, shakeY);

    const shipDy = (this.shipY | 0) - (SHIP_H >> 1) + shakeY;
    const shipDx = SHIP_X - 10 + shakeX;

    if (this.alive) {
      const frame = (this.thrustT | 0) % 3;
      if (this.shared) {
        const tilt = Math.max(-1.15, Math.min(1.15, this.shipVY / 150));
        drawShipFx(r, this.pilot, shipDx, shipDy, frame, {
          bank: tilt,
          shield: this.nearMissFlash > 0,
        });
      } else {
        drawShip(r, this.pilot, shipDx, shipDy, frame);
      }
    } else if (this.explosion && this.explosion.t > 0) {
      const ex = this.explosion;
      const f = 1 - ex.t / 0.9;
      for (let i = 0; i < 18; i++) {
        const a = (i / 18) * Math.PI * 2 + f * 2;
        const rad = f * 30;
        r.px(
          (ex.x + Math.cos(a) * rad) | 0,
          (ex.y + Math.sin(a) * rad) | 0,
          [45, 46, 18, 23][i % 4],
        );
      }
      r.rect(ex.x - 3, ex.y - 3, 7, 7, 46);
    }

    if (this.nearMissFlash > 0) {
      r.rect(0, 26, GW, 3, 18);
      r.rect(0, GH - 11, GW, 3, 18);
    }
    if (this.hitFlash > 0) {
      /* flash as flat dither, not glow */
      for (let y = 0; y < GH; y += 2) {
        for (let x = y % 4; x < GW; x += 4) {
          r.px(x, y, 45);
        }
      }
    }

    if (view?.countdown > 0.05) {
      const n = Math.ceil(view.countdown);
      drawDisplayCentered(r, n > 0 ? String(n) : 'GO', 78, 21, 2);
    } else if (view?.banner) {
      drawText(r, view.banner, 140, 34, 45, 1);
    }

    this.drawCockpitHud(r, prog, view);
  }
}
