const PILOT_KEY = 'sts_pilot_v1';
const BEST_KEY = 'sts_best_v1';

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

export function loadBest() {
  const v = parseInt(localStorage.getItem(BEST_KEY) || '0', 10);
  return Number.isFinite(v) ? v : 0;
}

export function saveBest(score) {
  const prev = loadBest();
  if (score > prev) localStorage.setItem(BEST_KEY, String(score));
  return Math.max(score, prev);
}