/**
 * Deliberate SNES deep-space palette (~40 colors).
 * Warm rust / amber / ochre against deep blue-violet void.
 * No cyan-neon-on-black default.
 */
export const PAL = [
  /* 0-7 void / violet */
  '#0b0a12',
  '#14121c',
  '#1c1a2a',
  '#2a2438',
  '#3a3050',
  '#4e4468',
  '#6a5e88',
  '#8e84a8',
  /* 8-11 mist / ivory */
  '#b0a8c0',
  '#d4ccd8',
  '#efe8e0',
  '#fff8f0',
  /* 12-19 rust / clay / ochre */
  '#2a1410',
  '#4a2018',
  '#6e3420',
  '#8e4828',
  '#b06030',
  '#d08040',
  '#e8a858',
  '#f0c878',
  /* 20-23 amber / gold */
  '#c87820',
  '#e09830',
  '#f0b848',
  '#ffe090',
  /* 24-27 forest suit — readable midtones */
  '#1c3824',
  '#3a6048',
  '#5a8870',
  '#88b898',
  /* 28-31 hull blue-violet */
  '#182438',
  '#2a4060',
  '#486888',
  '#70a0b8',
  /* 32-35 soft sky / atmosphere (dusty, not neon) */
  '#486878',
  '#6890a0',
  '#98b8c0',
  '#d0e0e4',
  /* 36-39 magenta / plum trim */
  '#281028',
  '#481848',
  '#703070',
  '#a05098',
  /* 40-43 rock / crater */
  '#242018',
  '#3c3828',
  '#5c5440',
  '#807868',
  /* 44-47 fire / damage / accents */
  '#581818',
  '#882828',
  '#c04030',
  '#e86840',
];

export function pal(i) {
  return PAL[i] ?? '#ff00ff';
}