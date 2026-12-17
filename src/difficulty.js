/**
 * Difficulty steps. HARD ≈ previous default tuning.
 * spawn: higher = more hazards   speed: hazard + scroll speed
 * leg: leg length factor         hitPad: extra hitbox forgiveness (px)
 * seed: initial hazards on leg   ramp: per-leg difficulty growth
 */
export const DIFF_LEVELS = [
  { id: 'CADET', spawn: 0.4, speed: 0.5, leg: 0.5, hitPad: 9, seed: 2, ramp: 0.12 },
  { id: 'EASY', spawn: 0.6, speed: 0.68, leg: 0.68, hitPad: 6, seed: 3, ramp: 0.2 },
  { id: 'NORMAL', spawn: 0.82, speed: 0.85, leg: 0.85, hitPad: 3, seed: 4, ramp: 0.28 },
  { id: 'HARD', spawn: 1.0, speed: 1.0, leg: 1.0, hitPad: 0, seed: 5, ramp: 0.35 },
  { id: 'ACE', spawn: 1.28, speed: 1.22, leg: 1.18, hitPad: -2, seed: 6, ramp: 0.48 },
];

export const DEFAULT_DIFF_INDEX = 1; /* EASY */

const DIFF_KEY = 'sts_diff_v1';

export function clampDiffIndex(i) {
  return Math.max(0, Math.min(DIFF_LEVELS.length - 1, i | 0));
}

export function loadDiffIndex() {
  try {
    const v = parseInt(localStorage.getItem(DIFF_KEY) ?? String(DEFAULT_DIFF_INDEX), 10);
    if (!Number.isFinite(v)) return DEFAULT_DIFF_INDEX;
    return clampDiffIndex(v);
  } catch {
    return DEFAULT_DIFF_INDEX;
  }
}

export function saveDiffIndex(i) {
  const idx = clampDiffIndex(i);
  localStorage.setItem(DIFF_KEY, String(idx));
  return idx;
}

export function getDiff(index = loadDiffIndex()) {
  return DIFF_LEVELS[clampDiffIndex(index)];
}

export function diffLabel(index = loadDiffIndex()) {
  return getDiff(index).id;
}

/** Pixel slider geometry (title screen) */
export const SLIDER = {
  panelX: 48,
  panelY: 128,
  panelW: 288,
  panelH: 36,
  trackX: 72,
  trackY: 148,
  trackW: 240,
  trackH: 6,
  knobW: 10,
  knobH: 12,
};

/** Same control, seated in the multiplayer lobby. */
export const LOBBY_SLIDER = {
  panelX: 48,
  panelY: 150,
  panelW: 288,
  panelH: 36,
  trackX: 68,
  trackY: 170,
  trackW: 248,
  trackH: 6,
  knobW: 10,
  knobH: 12,
};

export function knobsX(index, box = SLIDER) {
  const n = DIFF_LEVELS.length - 1;
  const t = clampDiffIndex(index) / n;
  return (box.trackX + t * (box.trackW - box.knobW)) | 0;
}

export function indexFromPointerX(gx, box = SLIDER) {
  const n = DIFF_LEVELS.length - 1;
  const rel = (gx - box.trackX) / box.trackW;
  return clampDiffIndex(Math.round(rel * n));
}

export function pointerOnSlider(gx, gy, box = SLIDER) {
  const p = box;
  return (
    gx >= p.panelX &&
    gx <= p.panelX + p.panelW &&
    gy >= p.panelY &&
    gy <= p.panelY + p.panelH
  );
}