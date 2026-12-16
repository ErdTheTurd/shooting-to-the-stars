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

function noise(dur, vol = 0.06) {
  const c = ac();
  const buflen = c.sampleRate * dur;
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
  f.frequency.value = 800;
  src.connect(f);
  f.connect(g);
  g.connect(c.destination);
  src.start();
}

export const sfx = {
  thrust() {
    tone(90 + Math.random() * 30, 0.05, 'triangle', 0.03);
  },
  nearMiss() {
    tone(520, 0.08, 'square', 0.06, 180);
    tone(780, 0.06, 'square', 0.04);
  },
  hit() {
    noise(0.35, 0.12);
    tone(120, 0.4, 'sawtooth', 0.1, -80);
  },
  legComplete() {
    [523, 659, 784, 1047].forEach((f, i) => {
      setTimeout(() => tone(f, 0.15, 'square', 0.07), i * 90);
    });
  },
  ui() {
    tone(440, 0.04, 'square', 0.05);
  },
  select() {
    tone(330, 0.06, 'square', 0.05, 120);
  },
  start() {
    tone(220, 0.1, 'square', 0.06);
    setTimeout(() => tone(440, 0.15, 'square', 0.07), 80);
  },
};