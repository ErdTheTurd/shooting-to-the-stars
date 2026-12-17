import { createClient } from '@supabase/supabase-js';
import { clampDiffIndex } from './difficulty.js';
import { defaultPilot } from './storage.js';

/** Publishable key only. Never put a secret or service_role key here. */
export const SUPABASE_URL = 'https://vlubgmlvelzqghlotiex.supabase.co';
export const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_nRs2SxPif7sDkQE3kk0tcA_OW2QTHQG';

const CHANNEL_PREFIX = 'shooting-to-the-stars:';
const ROOM_RE = /^[A-Z0-9]{4,6}$/;
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const STATE_HZ_MS = 55;
const STALE_MS = 1200;

let client = null;

function getClient() {
  if (!client) {
    client = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
    });
  }
  return client;
}

function cryptoId(len) {
  const bytes = new Uint8Array(len);
  crypto.getRandomValues(bytes);
  let s = '';
  for (let i = 0; i < len; i++) s += ALPHABET[bytes[i] % ALPHABET.length];
  return s;
}

export function localPlayerId() {
  try {
    const prev = sessionStorage.getItem('sts_mp_id');
    if (prev && /^[A-Z0-9]{8}$/.test(prev)) return prev;
    const id = cryptoId(8);
    sessionStorage.setItem('sts_mp_id', id);
    return id;
  } catch {
    return cryptoId(8);
  }
}

export function normalizeRoom(raw) {
  return String(raw || '')
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 6);
}

export function channelTopic(room) {
  const code = normalizeRoom(room);
  if (!ROOM_RE.test(code)) return null;
  return `${CHANNEL_PREFIX}${code}`;
}

export function makeRoomCode() {
  const roll = new Uint8Array(1);
  crypto.getRandomValues(roll);
  return cryptoId(4 + (roll[0] % 3));
}

export function roomFromLocation() {
  try {
    const code = normalizeRoom(new URLSearchParams(window.location.search).get('room'));
    return ROOM_RE.test(code) ? code : '';
  } catch {
    return '';
  }
}

export function setRoomQuery(room) {
  try {
    const url = new URL(window.location.href);
    if (room) url.searchParams.set('room', room);
    else url.searchParams.delete('room');
    history.replaceState(null, '', `${url.pathname}${url.search}${url.hash}`);
  } catch {
    /* restricted location */
  }
}

export function inviteUrl(room) {
  const url = new URL(window.location.href);
  url.searchParams.set('room', room);
  url.hash = '';
  return url.toString();
}

export async function copyInvite(room) {
  if (!ROOM_RE.test(room || '')) return false;
  const text = inviteUrl(room);
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      return ok;
    } catch {
      return false;
    }
  }
}

export function clampPilot(p) {
  const d = defaultPilot();
  const src = p && typeof p === 'object' ? p : d;
  const n = (v, max) => {
    const i = v | 0;
    return i < 0 ? 0 : i % max;
  };
  const name = String(src.name || d.name)
    .toUpperCase()
    .replace(/[^A-Z0-9 ]/g, '')
    .slice(0, 10);
  return {
    name: name || 'STELLAR',
    body: n(src.body, 3),
    helmet: n(src.helmet, 3),
    suit: n(src.suit, 4),
    ship: n(src.ship, 4),
    visor: n(src.visor, 3),
    trim: n(src.trim, 3),
  };
}

function envelope(msg) {
  if (!msg || typeof msg !== 'object') return null;
  const inner = msg.payload;
  if (inner && typeof inner === 'object') return inner;
  return msg;
}

/**
 * One public Realtime channel per room: Broadcast for messages, Presence for
 * who is here. No database tables and no database writes.
 */
export class RoomSession {
  constructor() {
    this.selfId = localPlayerId();
    this.room = '';
    this.channel = null;
    this.status = 'idle';
    this.players = [];
    this.hostId = null;
    this.joinedAt = 0;
    this.diffIndex = 1;
    this.pilot = clampPilot(null);
    this.run = null;
    this.remotes = new Map();
    this.banner = '';
    this.bannerT = 0;
    this.onStart = null;
    this.onLobby = null;
    this.onClock = null;
    this._gen = 0;
    this._applied = '';
    this._sendAt = 0;
    this._syncAt = 0;
    this._announceAt = 0;
  }

  get isHost() {
    return !!this.hostId && this.hostId === this.selfId && this.status === 'live';
  }

  tick(dt) {
    if (this.bannerT > 0) {
      this.bannerT -= dt;
      if (this.bannerT <= 0) {
        this.bannerT = 0;
        this.banner = '';
      }
    }
  }

  async join(room, pilot, diffIndex) {
    const code = normalizeRoom(room);
    const topic = channelTopic(code);
    if (!topic) {
      this.status = 'error';
      this.banner = 'BAD CODE';
      this.bannerT = 2;
      return false;
    }
    const gen = ++this._gen;
    await this._destroyChannel();
    if (gen !== this._gen) return false;

    this.room = code;
    this.pilot = clampPilot(pilot);
    this.diffIndex = clampDiffIndex(diffIndex);
    this.joinedAt = Date.now();
    this.status = 'joining';
    this.players = [];
    this.hostId = null;
    this.run = null;
    this._applied = '';
    this.remotes.clear();
    this.banner = '';
    setRoomQuery(code);

    let channel;
    try {
      channel = getClient().channel(topic, {
        config: {
          presence: { key: this.selfId },
          broadcast: { self: false, ack: false },
        },
      });
    } catch {
      this.status = 'error';
      this.banner = 'NO SIGNAL';
      this.bannerT = 2;
      return false;
    }
    this.channel = channel;

    channel
      .on('presence', { event: 'sync' }, () => {
        if (gen !== this._gen) return;
        this._syncPresence();
      })
      .on('broadcast', { event: 'diff' }, (msg) => {
        if (gen !== this._gen) return;
        this._onDiff(envelope(msg));
      })
      .on('broadcast', { event: 'start' }, (msg) => {
        if (gen !== this._gen) return;
        this._onStart(envelope(msg));
      })
      .on('broadcast', { event: 'sync' }, (msg) => {
        if (gen !== this._gen) return;
        this._onClock(envelope(msg));
      })
      .on('broadcast', { event: 'state' }, (msg) => {
        if (gen !== this._gen) return;
        this._onState(envelope(msg));
      })
      .on('broadcast', { event: 'lobby' }, (msg) => {
        if (gen !== this._gen) return;
        this._onLobby(envelope(msg));
      })
      .subscribe((status) => {
        if (gen !== this._gen || this.channel !== channel) return;
        if (status === 'SUBSCRIBED') {
          this.status = 'live';
          this.banner = '';
          this._track();
          return;
        }
        if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT' || status === 'CLOSED') {
          this.status = 'error';
          this.banner = 'NO SIGNAL';
          this.bannerT = 3;
        }
      });
    return true;
  }

  async leave() {
    this._gen++;
    await this._destroyChannel();
    this.status = 'idle';
    this.players = [];
    this.hostId = null;
    this.run = null;
    this._applied = '';
    this.remotes.clear();
    this.room = '';
    this.banner = '';
    this.bannerT = 0;
  }

  async _destroyChannel() {
    const ch = this.channel;
    this.channel = null;
    if (!ch) return;
    try {
      await ch.untrack();
    } catch {
      /* already closed */
    }
    try {
      await getClient().removeChannel(ch);
    } catch {
      /* already closed */
    }
  }

  _track() {
    if (!this.channel || this.status !== 'live') return;
    const tracked = this.channel.track({
      id: this.selfId,
      name: this.pilot.name,
      pilot: this.pilot,
      joinedAt: this.joinedAt,
      diffIndex: this.diffIndex,
    });
    if (tracked && typeof tracked.then === 'function') tracked.catch(() => {});
  }

  _send(event, payload) {
    if (!this.channel || this.status !== 'live') return;
    const expected = `${CHANNEL_PREFIX}${this.room}`;
    const topic = this.channel.topic || '';
    if (topic !== expected && topic !== `realtime:${expected}`) return;
    try {
      const sent = this.channel.send({ type: 'broadcast', event, payload });
      if (sent && typeof sent.then === 'function') sent.catch(() => {});
    } catch {
      /* realtime down; solo flight still runs */
    }
  }

  _syncPresence() {
    if (!this.channel) return;
    const state = this.channel.presenceState() || {};
    const list = [];
    for (const key of Object.keys(state)) {
      const metas = state[key];
      const meta = Array.isArray(metas) ? metas[0] : metas;
      if (!meta) continue;
      const pilot = clampPilot(meta.pilot || { name: meta.name });
      list.push({
        id: String(meta.id || key),
        name: pilot.name,
        pilot,
        joinedAt: Number(meta.joinedAt) || 0,
        diffIndex: clampDiffIndex(meta.diffIndex ?? this.diffIndex),
      });
    }
    list.sort((a, b) => a.joinedAt - b.joinedAt || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
    const prevHost = this.hostId;
    this.players = list;
    this.hostId = list.length ? list[0].id : null;
    if (!this.isHost) {
      const host = list[0];
      if (host && Number.isFinite(host.diffIndex)) this.diffIndex = host.diffIndex;
    } else if (prevHost && prevHost !== this.selfId) {
      this._track();
    }
    const hostLeft = prevHost && this.hostId && prevHost !== this.hostId && !list.some((p) => p.id === prevHost);
    if (hostLeft) {
      this.banner = this.isHost ? 'YOU ARE HOST' : 'NEW HOST';
      this.bannerT = 2.4;
    }
    for (const id of [...this.remotes.keys()]) {
      if (!list.some((p) => p.id === id) && id !== this.selfId) this.remotes.delete(id);
    }
  }

  setDiff(i) {
    const next = clampDiffIndex(i);
    if (!this.isHost || this.status !== 'live') return this.diffIndex;
    if (next === this.diffIndex) return next;
    this.diffIndex = next;
    this._track();
    this._send('diff', { from: this.selfId, diffIndex: next });
    return next;
  }

  _onDiff(p) {
    if (!p || this.run) return;
    if (this.hostId && p.from !== this.hostId) return;
    this.diffIndex = clampDiffIndex(p.diffIndex);
  }

  startRun() {
    if (!this.isHost || this.status !== 'live') return null;
    const buf = new Uint32Array(1);
    crypto.getRandomValues(buf);
    const msg = {
      from: this.selfId,
      seed: buf[0] || 1,
      diffIndex: this.diffIndex | 0,
      startAt: Date.now() + 1000,
      leg: 0,
    };
    this.run = msg;
    this._applied = `${msg.seed}:${msg.startAt}:${msg.leg}`;
    this._announceAt = performance.now();
    this._syncAt = 0;
    this._send('start', msg);
    return msg;
  }

  maybeAnnounceRun() {
    if (!this.isHost || !this.run || this.status !== 'live') return;
    const now = performance.now();
    if (now - this._announceAt < 2000) return;
    this._announceAt = now;
    this._send('start', this.run);
  }

  _onStart(p) {
    if (!p || p.from === this.selfId) return;
    if (this.hostId && p.from !== this.hostId) return;
    const key = `${p.seed}:${p.startAt}:${p.leg | 0}`;
    if (this._applied === key) return;
    this._applied = key;
    this.run = {
      from: p.from,
      seed: p.seed >>> 0,
      diffIndex: clampDiffIndex(p.diffIndex),
      startAt: Number(p.startAt) || Date.now(),
      leg: p.leg | 0,
    };
    this.diffIndex = this.run.diffIndex;
    this.onStart?.(this.run);
  }

  tickHostClock(sim) {
    if (!this.isHost || !this.run || sim < 0.2) return;
    const now = performance.now();
    if (now - this._syncAt < 1000) return;
    this._syncAt = now;
    this._send('sync', { from: this.selfId, sim });
  }

  _onClock(p) {
    if (!p || this.isHost) return;
    if (this.hostId && p.from !== this.hostId) return;
    if (!(p.sim > 0.2)) return;
    this.onClock?.(p);
  }

  clearRun() {
    const had = this.run;
    this.run = null;
    if (had && this.isHost) this._send('lobby', { from: this.selfId });
  }

  _onLobby(p) {
    if (!p) return;
    if (this.hostId && p.from !== this.hostId) return;
    this.run = null;
    this.onLobby?.();
  }

  sendState(sample) {
    const now = performance.now();
    if (now - this._sendAt < STATE_HZ_MS) return;
    this._sendAt = now;
    this._send('state', {
      from: this.selfId,
      pilot: this.pilot,
      ...sample,
    });
  }

  markPit() {
    this._sendAt = 0;
    this._send('state', {
      from: this.selfId,
      pilot: this.pilot,
      inRun: false,
      alive: false,
      y: 108,
      vy: 0,
      tilt: 0,
      shield: false,
      hit: false,
      finished: false,
      score: 0,
      progress: 0,
    });
  }

  _onState(p) {
    if (!p || p.from === this.selfId || typeof p.y !== 'number') return;
    let remote = this.remotes.get(p.from);
    if (!remote) {
      remote = { samples: [], latest: null };
      this.remotes.set(p.from, remote);
    }
    const t = performance.now();
    if (p.inRun === false) {
      remote.latest = { ...(remote.latest || {}), ...p, inRun: false, t };
      remote.samples.length = 0;
      return;
    }
    const sample = {
      t,
      y: p.y,
      vy: p.vy || 0,
      tilt: typeof p.tilt === 'number' ? p.tilt : (p.vy || 0) / 150,
    };
    remote.samples.push(sample);
    if (remote.samples.length > 8) remote.samples.shift();
    remote.latest = { ...p, pilot: clampPilot(p.pilot), t };
  }

  _presence(id) {
    return this.players.find((p) => p.id === id) || null;
  }

  _lerpRemote(remote, now) {
    const renderT = now - 90;
    const s = remote.samples;
    const latest = remote.latest;
    if (!s.length) {
      return { y: latest.y, vy: latest.vy || 0, tilt: latest.tilt || 0 };
    }
    if (s.length === 1 || renderT <= s[0].t) {
      return { y: s[0].y, vy: s[0].vy, tilt: s[0].tilt };
    }
    const last = s[s.length - 1];
    if (renderT >= last.t) {
      const dt = Math.min(0.12, (renderT - last.t) / 1000);
      return { y: last.y + last.vy * dt, vy: last.vy, tilt: last.tilt };
    }
    let a = s[0];
    let b = last;
    for (let i = 0; i < s.length - 1; i++) {
      if (s[i].t <= renderT && s[i + 1].t >= renderT) {
        a = s[i];
        b = s[i + 1];
        break;
      }
    }
    const u = (renderT - a.t) / Math.max(1, b.t - a.t);
    return {
      y: a.y + (b.y - a.y) * u,
      vy: a.vy + (b.vy - a.vy) * u,
      tilt: a.tilt + (b.tilt - a.tilt) * u,
    };
  }

  sampleRemotes(now) {
    const out = [];
    for (const [id, remote] of this.remotes) {
      const latest = remote.latest;
      if (!latest || latest.inRun === false) continue;
      const who = this._presence(id);
      const pose = this._lerpRemote(remote, now);
      const age = now - latest.t;
      out.push({
        id,
        name: who?.name || latest.pilot?.name || 'PILOT',
        pilot: latest.pilot || who?.pilot || clampPilot(null),
        y: pose.y,
        vy: pose.vy,
        tilt: pose.tilt,
        alive: latest.alive !== false,
        shield: !!latest.shield,
        hit: !!latest.hit,
        finished: !!latest.finished,
        score: latest.score | 0,
        progress: latest.progress || 0,
        dist: latest.dist || 0,
        thrust: latest.thrust | 0,
        stale: age > STALE_MS,
        slot: 0,
      });
    }
    out.sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
    out.forEach((remote, i) => {
      remote.slot = i;
    });
    return out;
  }
}

export const net = new RoomSession();

window.addEventListener('pagehide', () => {
  net.leave();
});
