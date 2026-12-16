import { DIFF_LEVELS, DEFAULT_DIFF_INDEX, loadDiffIndex } from './difficulty.js';

const PILOT_KEY = 'sts_pilot_v1';
const BEST_KEY = 'sts_best_v1';
const BEST_MAP_KEY = 'sts_best_by_diff_v1';

export const defaultPilot = () => ({
  name: 'STELLAR',
  body: 0,
  helmet: 0,
  suit: 0,
  ship: 0,
  visor: 0,
  trim: 0,
});

export function loadPilot() {
  try {
    const raw = localStorage.getItem(PILOT_KEY);
    if (!raw) return null;
    return { ...defaultPilot(), ...JSON.parse(raw) };
  } catch {
    return null;
  }
}

export function savePilot(pilot) {
  localStorage.setItem(PILOT_KEY, JSON.stringify(pilot));
}

function emptyBestMap() {
  const m = {};
  for (const d of DIFF_LEVELS) m[d.id] = 0;
  return m;
}

export function loadBestMap() {
  try {
    const raw = localStorage.getItem(BEST_MAP_KEY);
    if (raw) {
      return { ...emptyBestMap(), ...JSON.parse(raw) };
    }
    /* migrate legacy single best into HARD */
    const legacy = parseInt(localStorage.getItem(BEST_KEY) || '0', 10);
    const m = emptyBestMap();
    if (Number.isFinite(legacy) && legacy > 0) m.HARD = legacy;
    localStorage.setItem(BEST_MAP_KEY, JSON.stringify(m));
    return m;
  } catch {
    return emptyBestMap();
  }
}

export function loadBest(diffId) {
  const id = diffId || DIFF_LEVELS[loadDiffIndex()]?.id || DIFF_LEVELS[DEFAULT_DIFF_INDEX].id;
  const m = loadBestMap();
  return m[id] || 0;
}

export function saveBest(score, diffId) {
  const id = diffId || DIFF_LEVELS[loadDiffIndex()]?.id || DIFF_LEVELS[DEFAULT_DIFF_INDEX].id;
  const m = loadBestMap();
  const prev = m[id] || 0;
  if (score > prev) {
    m[id] = score;
    localStorage.setItem(BEST_MAP_KEY, JSON.stringify(m));
  }
  return Math.max(score, prev);
}