let ctx = null;

function ac() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  return ctx;
}

export function resumeAudio() {
  const c = ac();
  if (c.state === 'suspended') c.resume();
}

function tone(freq, dur, type = 'square', vol = 0.08, slide = 0) {
  const c = ac();
  const t0 = c.currentTime;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t0);
  if (slide) o.frequency.linearRampToValueAtTime(freq + slide, t0 + dur);
  g.gain.setValueAtTime(vol, t0);
  g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  o.connect(g);
  g.connect(c.destination);
  o.start(t0);
  o.stop(t0 + dur + 0.02);
}

function noise(dur, vol = 0.06, hp = 800) {
  const c = ac();
  const buflen = (c.sampleRate * dur) | 0;
  const buf = c.createBuffer(1, buflen, c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < buflen; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / buflen);
  const src = c.createBufferSource();
  src.buffer = buf;
  const g = c.createGain();
  g.gain.setValueAtTime(vol, c.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + dur);
  const f = c.createBiquadFilter();
  f.type = 'highpass';
  f.frequency.value = hp;
  src.connect(f);
  f.connect(g);
  g.connect(c.destination);
  src.start();
}

export const sfx = {
  thrust() {
    tone(80 + Math.random() * 25, 0.04, 'triangle', 0.025);
  },
  nearMiss() {
    noise(0.12, 0.07, 1200);
    tone(480, 0.1, 'sawtooth', 0.05, 220);
    tone(720, 0.07, 'square', 0.035, -100);
  },
  hit() {
    noise(0.4, 0.14, 400);
    tone(90, 0.45, 'sawtooth', 0.12, -70);
    tone(55, 0.3, 'triangle', 0.08, -20);
  },
  legComplete() {
    [392, 494, 587, 784].forEach((f, i) => {
      setTimeout(() => tone(f, 0.14, 'square', 0.06), i * 85);
    });
  },
  ui() {
    tone(360, 0.035, 'square', 0.04);
  },
  select() {
    tone(280, 0.05, 'square', 0.045, 140);
  },
  start() {
    tone(196, 0.09, 'square', 0.055);
    setTimeout(() => tone(392, 0.14, 'square', 0.06), 70);
  },
};