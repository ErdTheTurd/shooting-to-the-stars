export const DESTINATIONS = [
  { name: 'VESTA STATION', hue: 31, leg: 1200 },
  { name: 'ORION NEBULA', hue: 38, leg: 1400 },
  { name: 'KEPLER MOON', hue: 28, leg: 1600 },
  { name: 'CYGNUS RIFT', hue: 39, leg: 1800 },
  { name: 'HALCYON WORLD', hue: 29, leg: 2000 },
  { name: 'PULSAR GATE', hue: 23, leg: 2200 },
  { name: 'DRIFTWOOD ROCK', hue: 43, leg: 2400 },
  { name: 'AURORA SPIRE', hue: 33, leg: 2600 },
];

export function legDistance(legIndex) {
  const d = DESTINATIONS[legIndex % DESTINATIONS.length];
  return d.leg + legIndex * 120;
}

export function destinationName(legIndex) {
  return DESTINATIONS[legIndex % DESTINATIONS.length].name;
}