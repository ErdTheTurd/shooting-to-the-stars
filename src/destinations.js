export const DESTINATIONS = [
  { name: 'VESTA STATION', short: 'VESTA', hue: 31, leg: 1200 },
  { name: 'ORION NEBULA', short: 'ORION', hue: 38, leg: 1400 },
  { name: 'KEPLER MOON', short: 'KEPLER', hue: 28, leg: 1600 },
  { name: 'CYGNUS RIFT', short: 'CYGNUS', hue: 39, leg: 1800 },
  { name: 'HALCYON WORLD', short: 'HALCYON', hue: 29, leg: 2000 },
  { name: 'PULSAR GATE', short: 'PULSAR', hue: 23, leg: 2200 },
  { name: 'DRIFTWOOD ROCK', short: 'DRIFTWOOD', hue: 43, leg: 2400 },
  { name: 'AURORA SPIRE', short: 'AURORA', hue: 33, leg: 2600 },
];

export function legDistance(legIndex) {
  const d = DESTINATIONS[legIndex % DESTINATIONS.length];
  return d.leg + legIndex * 120;
}

export function destinationName(legIndex) {
  return DESTINATIONS[legIndex % DESTINATIONS.length].name;
}

export function destinationShort(legIndex) {
  return DESTINATIONS[legIndex % DESTINATIONS.length].short;
}