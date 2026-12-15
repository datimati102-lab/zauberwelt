/* Zauberwelt – Grundlagen: Helfer, Spielstand, Geräusche, Stimme, Effekte */
'use strict';

const APP_VERSION = '2.2 · 2026-12-15';

/* ================= Helfer ================= */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const rand = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const sample = (a, n) => shuffle(a).slice(0, Math.max(0, n));
const sleep = ms => new Promise(r => setTimeout(r, ms));
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function h(tag, cls, html) { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
function onTap(el, fn) { el.addEventListener('click', ev => { ev.preventDefault(); fn(ev); }); return el; }
function weighted(obj) {
  const entries = Object.entries(obj).filter(([, w]) => w > 0);
  let r = Math.random() * entries.reduce((s, [, w]) => s + w, 0);
  for (const [k, w] of entries) { if ((r -= w) < 0) return k; }
  return entries[entries.length - 1][0];
}
// d (1 … 5,99) auf eine ganze Zahl zwischen a und b abbilden
const lerpi = (a, b, d) => Math.round(a + (b - a) * clamp((d - 1) / 4.99, 0, 1));
const IS_ANDROID = /Android/i.test(navigator.userAgent);
const IS_IOS = !IS_ANDROID && (/iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1));

/* ================= Spielstand ================= */
const AREAS = ['zahlen', 'rechnen', 'buchstaben', 'formen', 'raum', 'passt', 'zeit', 'gedaechtnis'];
const ROUND = 7;
const DEFAULT_SKILL = { zahlen: 1.8, rechnen: 1.0, buchstaben: 1.0, formen: 1.8, raum: 1.0, passt: 1.3, zeit: 1.0, gedaechtnis: 1.0 };
// Version 2.2: Silben gehören jetzt zu den Buchstaben, Bildergeschichten zu den Jahreszeiten
const MERGED_AREAS = [['silben', 'buchstaben'], ['geschichten', 'zeit']];
function mergeArea(p, from, to) {
  const has = o => o && typeof o === 'object' && from in o;
  if (![p.skill, p.auto, p.fixed, p.stats].some(has)) return;
  const sf = has(p.stats) && p.stats[from], st = p.stats && p.stats[to];
  const nf = (sf && +sf.n) || 0, nt = (st && +st.n) || 0;
  const kf = has(p.skill) ? +p.skill[from] : NaN, kt = p.skill ? +p.skill[to] : NaN;
  // Fähigkeit: Mittel nach Anzahl gespielter Aufgaben (wer nur Silben gespielt hat, behält diesen Wert)
  if (nf > 0 && isFinite(kf)) p.skill[to] = isFinite(kt) && nt > 0 ? Math.round((kt * nt + kf * nf) / (nt + nf) * 100) / 100 : kf;
  if (sf && st && typeof st === 'object') { st.n = nt + nf; st.first = ((+st.first) || 0) + ((+sf.first) || 0); }
  for (const o of [p.skill, p.auto, p.fixed, p.stats]) if (has(o)) delete o[from];
}
const per = f => Object.fromEntries(AREAS.map(a => [a, f(a)]));
function newProfile(name = '') {
  return {
    id: 'k' + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36),
    name, buddy: '', setupDone: false, world: [], rounds: 0, nameClip: '', nameOwn: false,
    skill: { ...DEFAULT_SKILL }, auto: per(() => true), fixed: per(() => 2),
    stats: per(() => ({ n: 0, first: 0 })), cam: null, night: false, found: 0, season: '', seasonDay: '',
  };
}
function fillProfile(p) {
  const d = newProfile();
  for (const k of Object.keys(d)) {
    if (!(k in p)) { p[k] = d[k]; continue; }
    if (d[k] === null) { if (p[k] !== null && typeof p[k] !== 'number') p[k] = null; continue; }
    if (typeof p[k] !== typeof d[k] || (typeof d[k] === 'object' && (!p[k] || Array.isArray(d[k]) !== Array.isArray(p[k])))) p[k] = d[k];
  }
  for (const [from, to] of MERGED_AREAS) mergeArea(p, from, to);
  for (const a of AREAS) {
    if (typeof p.skill[a] !== 'number' || !isFinite(p.skill[a])) p.skill[a] = DEFAULT_SKILL[a];
    if (typeof p.auto[a] !== 'boolean') p.auto[a] = true;
    if (typeof p.fixed[a] !== 'number') p.fixed[a] = 2;
    if (!p.stats[a] || typeof p.stats[a].n !== 'number') p.stats[a] = { n: 0, first: 0 };
  }
  if (!Array.isArray(p.world)) p.world = [];
  return p;
}
const DB_KEY = 'zauberwelt-v2', OLD_KEY = 'zauberwelt-v1';
const store = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } },
};
// Alter Spielstand (Version 1) wird übernommen, damit keine Zauberwelt verloren geht
function migrateV1(o) {
  const p = newProfile(typeof o.name === 'string' ? o.name : '');
  p.setupDone = !!o.setupDone; p.buddy = typeof o.buddy === 'string' ? o.buddy : '';
  p.world = Array.isArray(o.world) ? o.world : []; p.rounds = +o.rounds || 0;
  const L = o.levels || {};
  const lv = (k, def) => clamp(+L[k] || def, 1, 5);
  p.skill = { zahlen: lv('zahlen', 2), rechnen: Math.max(1, lv('zahlen', 2) - 1), buchstaben: lv('buchstaben', 1), formen: lv('formen', 2), passt: Math.max(1.3, lv('formen', 2) - .5), gedaechtnis: 1 };
  if (o.auto) for (const k of ['zahlen', 'buchstaben', 'formen']) if (o.auto[k] === false) { p.auto[k] = false; p.fixed[k] = lv(k, 2); }
  if (o.stats) for (const k of ['zahlen', 'buchstaben', 'formen']) if (o.stats[k]) p.stats[k] = { n: +o.stats[k].n || 0, first: +o.stats[k].first || 0 };
  const settings = { voice: !(o.settings && o.settings.voice === false), sounds: !(o.settings && o.settings.sounds === false) };
  return { p, settings };
}
const DB = (() => {
  let db = null;
  try { db = JSON.parse(store.get(DB_KEY) || 'null'); } catch (e) { db = null; }
  if (!db || !Array.isArray(db.profiles)) {
    db = { profiles: [], current: '', settings: {} };
    try {
      const old = JSON.parse(store.get(OLD_KEY) || 'null');
      if (old && typeof old === 'object' && (old.setupDone || (old.world && old.world.length))) {
        const m = migrateV1(old);
        db.profiles.push(m.p); db.current = m.p.id; Object.assign(db.settings, m.settings);
      }
    } catch (e) { /* kein alter Stand */ }
  }
  db.settings = Object.assign({ voice: true, sounds: true, voiceMode: 'lotta' }, db.settings || {});
  db.profiles = db.profiles.filter(p => p && typeof p === 'object').map(fillProfile);
  if (!db.profiles.length) { const p = newProfile(); db.profiles.push(p); db.current = p.id; }
  if (!db.profiles.some(p => p.id === db.current)) db.current = db.profiles[0].id;
  return db;
})();
const CFG = DB.settings;
let S = DB.profiles.find(p => p.id === DB.current);
function save() {
  if (!store.set(DB_KEY, JSON.stringify(DB))) {
    // Speicher voll (z. B. durch Namensaufnahmen): Aufnahmen der anderen Kinder behalten, nur erneut versuchen
    console.warn('Spielstand konnte nicht gespeichert werden');
  }
}
function switchProfile(id) { const p = DB.profiles.find(x => x.id === id); if (p) { S = p; DB.current = id; save(); } }

/* ================= Geräusche ================= */
const Sfx = {
  ctx: null, noise: null, out: null,
  ensure() {
    if (this.ctx) return this.ctx;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) { this.ctx = new AC(); this.out = this.ctx.createGain(); this.out.gain.value = .9; this.out.connect(this.ctx.destination); }
    } catch (e) { this.ctx = null; }
    return this.ctx;
  },
  unlock() {
    const c = this.ensure();
    // iPad: Ton auch bei eingeschaltetem Stummschalter abspielen
    try { if (navigator.audioSession && navigator.audioSession.type !== 'playback') navigator.audioSession.type = 'playback'; } catch (e) {}
    try { if (c && c.state !== 'running') c.resume(); } catch (e) {}
  },
  ok() { return this.ctx && this.ctx.state === 'running' && CFG.sounds; },
  note(f, t0, dur, type = 'triangle', vol = .16) {
    if (!this.ok()) return;
    const c = this.ctx, o = c.createOscillator(), g = c.createGain(), t = c.currentTime + t0;
    o.type = type; o.frequency.value = f;
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .015); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g); g.connect(this.out); o.start(t); o.stop(t + dur + .05);
  },
  sweep(f1, f2, dur, vol = .16, type = 'sine') {
    if (!this.ok()) return;
    const c = this.ctx, o = c.createOscillator(), g = c.createGain(), t = c.currentTime;
    o.type = type; o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(f2, t + dur * .7);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g); g.connect(this.out); o.start(t); o.stop(t + dur + .05);
  },
  noiseBuf() {
    const c = this.ctx;
    if (!this.noise) {
      this.noise = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
      const d = this.noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    return this.noise;
  },
  // Klatschen: kurzer, heller Rauschstoß
  clap() {
    if (!this.ok()) return;
    const c = this.ctx, t = c.currentTime;
    [0, .012, .024].forEach((dt, k) => {
      const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
      s.buffer = this.noiseBuf(); f.type = 'bandpass'; f.frequency.value = 1300 + k * 250; f.Q.value = 1.1;
      g.gain.setValueAtTime(.0001, t + dt); g.gain.exponentialRampToValueAtTime(k === 2 ? .55 : .3, t + dt + .003); g.gain.exponentialRampToValueAtTime(.0001, t + dt + (k === 2 ? .14 : .03));
      s.connect(f); f.connect(g); g.connect(this.out); s.start(t + dt, Math.random() * 1.5); s.stop(t + dt + .16);
    });
  },
  hiss(dur, vol = .08, freq = 1200, q = .7, t0 = 0) {
    if (!this.ok()) return;
    const c = this.ctx;
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), t = c.currentTime + t0;
    s.buffer = this.noiseBuf(); s.loop = true; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q;
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .08); g.gain.setValueAtTime(vol, t + Math.max(.1, dur - .4)); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(this.out); s.start(t); s.stop(t + dur + .05);
  },
  tap() { this.note(880, 0, .09, 'sine', .07); },
  count(n) { this.note(392 * Math.pow(2, Math.min(n, 20) / 12), 0, .14, 'sine', .1); },
  correct() { [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => this.note(f, i * .08, .28, 'triangle', .15)); },
  wrong() { this.note(330, 0, .2, 'sine', .11); this.note(247, .15, .3, 'sine', .11); },
  pop() { this.sweep(320, 980, .22, .15); },
  flip() { this.note(1320, 0, .05, 'square', .03); this.note(990, .04, .06, 'square', .025); },
  whoosh() { this.hiss(.5, .07, 900, 1.2); this.sweep(700, 220, .45, .04); },
  splash() { this.hiss(.6, .12, 1800, .6); },
  rain() { this.hiss(3.2, .05, 2600, .4); },
  pad(i) { const f = [392, 523.25, 659.25, 783.99, 880][i % 5]; this.note(f, 0, .42, 'triangle', .2); this.note(f * 2, 0, .3, 'sine', .04); },
  magic() { for (let i = 0; i < 16; i++) this.note(1100 + Math.random() * 1700, i * .045, .32, 'sine', .055); },
  chime(up = true) { const fs = up ? [523, 659, 784, 1047] : [1047, 784, 659, 523]; fs.forEach((f, i) => this.note(f, i * .12, .5, 'sine', .07)); },
  fanfare() { [[523, 0], [659, .13], [784, .26], [1047, .42], [784, .58], [1047, .7]].forEach(([f, t]) => this.note(f, t, .32, 'triangle', .14)); },
};

/* ================= Stimme „Lotta“ (fertige Aufnahmen) ================= */
// Jeder gesprochene Satz liegt als kurze Aufnahme in einem Stimmpaket. Gefunden wird er über seinen Text.
const vkey = t => String(t).replace(/\s+/g, ' ').trim();
const Voice = {
  idx: null, packs: [], ready: false, loading: null, cache: new Map(), missing: new Set(), src: null,
  has(text) { return !!(this.ready && this.idx.clips[vkey(text)]); },
  async load(onProgress) {
    if (this.loading) return this.loading;
    this.loading = (async () => {
      const cache = window.caches && window.isSecureContext ? await caches.open('zw-stimme').catch(() => null) : null;
      // Verzeichnis der Sätze: aus dem Netz (dann merken), ohne Internet aus dem Speicher
      let idx = null;
      const r = await fetch('stimme-lotta.json', { cache: 'no-cache' }).catch(() => null);
      if (r && r.ok) { idx = await r.clone().json().catch(() => null); if (idx && cache) cache.put('stimme-lotta.json', r).catch(() => {}); }
      if (!idx && cache) { const c = await cache.match('stimme-lotta.json').catch(() => null); if (c) idx = await c.json().catch(() => null); }
      if (!idx || !Array.isArray(idx.packs)) throw new Error('Stimmindex fehlt');
      const total = idx.packs.reduce((s, p) => s + p.bytes, 0);
      let done = 0;
      const bufs = [];
      for (const p of idx.packs) {
        let res = cache ? await cache.match(p.file).catch(() => null) : null;
        let buf;
        if (res) { buf = await res.arrayBuffer(); done += p.bytes; onProgress && onProgress(done / total); }
        else {
          res = await fetch(p.file);
          if (!res.ok) throw new Error('Stimmpaket fehlt: ' + p.file);
          buf = await readWithProgress(res, n => onProgress && onProgress((done + n) / total));
          done += p.bytes;
          if (cache) cache.put(p.file, new Response(buf.slice(0), { headers: { 'Content-Type': 'application/octet-stream' } })).catch(() => {});
        }
        bufs.push(buf);
      }
      // alte Stimmpakete aus dem Speicher entfernen
      if (cache) cache.keys().then(ks => ks.forEach(k => { if (!k.url.endsWith('/stimme-lotta.json') && !idx.packs.some(p => k.url.endsWith('/' + p.file))) cache.delete(k); })).catch(() => {});
      this.idx = idx; this.packs = bufs; this.ready = true;
      return true;
    })();
    this.loading.catch(e => { console.warn('Stimme:', e.message); this.loading = null; });
    return this.loading;
  },
  decode(text) {
    const k = vkey(text);
    if (this.cache.has(k)) { const v = this.cache.get(k); this.cache.delete(k); this.cache.set(k, v); return v; }
    const c = this.idx && this.idx.clips[k], ctx = Sfx.ensure();
    if (!c || !ctx) return Promise.resolve(null);
    const [p, off, len] = c;
    const data = this.packs[p].slice(off, off + len);
    const pr = new Promise(res => {
      try { const q = ctx.decodeAudioData(data, res, () => res(null)); if (q && q.catch) q.catch(() => res(null)); } catch (e) { res(null); }
    });
    this.cache.set(k, pr);
    while (this.cache.size > 70) this.cache.delete(this.cache.keys().next().value);
    return pr;
  },
  prepare(parts) {
    if (!this.ready || CFG.voiceMode !== 'lotta') return;
    for (const p of [].concat(parts || [])) { const t = typeof p === 'string' ? p : p && (p.name ? (ownName() ? '' : lottaName()) : p.t); if (t && this.has(t)) this.decode(t); }
  },
  play(buf, tok) {
    return new Promise(res => {
      const ctx = Sfx.ctx;
      if (!buf || !ctx || tok !== Speech.token) return res(false);
      const s = ctx.createBufferSource(), g = ctx.createGain();
      g.gain.value = 1.15; s.buffer = buf; s.connect(g); g.connect(ctx.destination);
      let fin = false; const end = () => { if (fin) return; fin = true; clearTimeout(t); if (this.src === s) this.src = null; res(true); };
      const t = setTimeout(end, buf.duration * 1000 + 600);
      s.onended = end; this.src = s;
      try { s.start(); } catch (e) { end(); }
    });
  },
  stop() { if (this.src) { try { this.src.stop(); } catch (e) {} this.src = null; } },
};
async function readWithProgress(res, cb) {
  if (!res.body || !res.body.getReader) return res.arrayBuffer();
  const reader = res.body.getReader(), chunks = []; let n = 0;
  for (;;) { const { done, value } = await reader.read(); if (done) break; chunks.push(value); n += value.length; cb(n); }
  const out = new Uint8Array(n); let o = 0; for (const c of chunks) { out.set(c, o); o += c.length; }
  return out.buffer;
}

/* ================= Gerätestimme (Ersatz) ================= */
const NOVELTY_VOICE = /\b(eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley|bahh|bells|boing|bubbles|jester|organ|trinoids|whisper|zarvox|albert|bad news|good news|cellos|wobble|superstar)\b/i;
const SysTTS = {
  supported: 'speechSynthesis' in window, voices: [], voice: null, keep: [], unlocked: false, started: 0, lastError: '',
  init() {
    if (!this.supported) return;
    const load = () => {
      try {
        const score = v => (/premium|enhanced|erweitert|neural|natural/i.test(v.name) ? 20 : 0) + (/Anna|Petra|Helena|Marlene|Vicki|Katja/.test(v.name) ? 8 : 0) + (/de[-_]DE/i.test(v.lang) ? 3 : 0) + (v.localService === false ? -40 : 0);
        this.voices = speechSynthesis.getVoices().filter(v => /^de([-_]|$)/i.test(v.lang) && !NOVELTY_VOICE.test(v.name)).sort((a, b) => score(b) - score(a));
        this.voice = this.voices[0] || null;
      } catch (e) {}
    };
    load();
    if (speechSynthesis.addEventListener) speechSynthesis.addEventListener('voiceschanged', load); else speechSynthesis.onvoiceschanged = load;
  },
  unlock() {
    if (!this.supported) return;
    try { if (speechSynthesis.paused) speechSynthesis.resume(); } catch (e) {}
    if (this.unlocked) return;
    try { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; u.lang = 'de-DE'; speechSynthesis.speak(u); this.unlocked = true; } catch (e) {}
  },
  cancel() { if (this.supported) { try { speechSynthesis.cancel(); } catch (e) {} } },
  speak(text, tok) {
    return new Promise(res => {
      if (!this.supported || tok !== Speech.token) return res(false);
      const u = new SpeechSynthesisUtterance(text);
      u.lang = this.voice ? this.voice.lang.replace('_', '-') : 'de-DE';
      if (this.voice) u.voice = this.voice;
      u.rate = .92; u.pitch = 1.1;
      let done = false;
      const fin = () => { if (done) return; done = true; clearTimeout(t); this.keep = this.keep.filter(x => x !== u); res(true); };
      const t = setTimeout(fin, 1800 + text.length * 130);
      u.onstart = () => { this.started++; this.lastError = ''; };
      u.onend = fin; u.onerror = e => { const er = (e && e.error) || ''; if (er && er !== 'interrupted' && er !== 'canceled') this.lastError = er; fin(); };
      this.keep.push(u);
      try { if (speechSynthesis.paused) speechSynthesis.resume(); speechSynthesis.speak(u); } catch (e) { fin(); }
    });
  },
};

/* ================= Sprechen ================= */
// parts: Text, {t: Text, el: Element (leuchtet beim Vorlesen)} oder {name: true} (eingesprochener Name)
const Speech = {
  token: 0, nameBuf: null, nameFor: '',
  stop() {
    this.token++;
    Voice.stop(); SysTTS.cancel();
    $$('.speaking').forEach(e => e.classList.remove('speaking'));
    const b = $('#prompt-buddy'); if (b) b.classList.remove('talk');
  },
  async nameClip() {
    if (!S.nameClip) return null;
    if (this.nameFor === S.nameClip && this.nameBuf) return this.nameBuf;
    const ctx = Sfx.ensure(); if (!ctx) return null;
    try {
      const bin = atob(S.nameClip.split(',')[1] || ''), u8 = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
      const raw = await new Promise(res => { const q = ctx.decodeAudioData(u8.buffer, res, () => res(null)); if (q && q.catch) q.catch(() => res(null)); });
      this.nameBuf = raw ? this.tidy(raw) : null;
      this.nameFor = S.nameClip;
      return this.nameBuf;
    } catch (e) { return null; }
  },
  // Namensaufnahme: Stille vorne und hinten abschneiden, Lautstärke angleichen
  tidy(buf) {
    try {
      const d = buf.getChannelData(0), sr = buf.sampleRate;
      let peak = 0; for (let i = 0; i < d.length; i++) { const v = Math.abs(d[i]); if (v > peak) peak = v; }
      if (peak < .005) return buf;
      const th = Math.max(.015, peak * .08);
      let a = 0, b = d.length - 1;
      while (a < d.length && Math.abs(d[a]) < th) a++;
      while (b > a && Math.abs(d[b]) < th) b--;
      a = Math.max(0, a - Math.round(sr * .05)); b = Math.min(d.length, b + Math.round(sr * .1));
      if (b - a < sr * .12) return buf;
      const gain = Math.min(6, .85 / peak), out = Sfx.ctx.createBuffer(1, b - a, sr), o = out.getChannelData(0);
      for (let i = 0; i < o.length; i++) o[i] = d[a + i] * gain;
      return out;
    } catch (e) { return buf; }
  },
  async say(parts) {
    this.stop();
    const tok = this.token;
    const list = [].concat(parts || []).filter(p => p && (typeof p === 'string' ? p.trim() : true));
    if (!list.length) return true;
    const lotta = CFG.voiceMode === 'lotta' && Voice.ready;
    if (lotta) Voice.prepare(list);
    const bud = $('#prompt-buddy');
    for (let i = 0; i < list.length; i++) {
      if (tok !== this.token) return false;
      const p = list[i];
      if (typeof p === 'object' && p.fn) { try { p.fn(); } catch (e) {} if (!p.t && !p.pause && !p.name) continue; }
      if (p.pause) {
        // kurze Pause, z. B. für die fehlende Zahl in einer Reihe
        if (p.el) p.el.classList.add('speaking');
        await sleep(p.pause);
        if (p.el) p.el.classList.remove('speaking');
        continue;
      }
      if (p.name) {
        if (!CFG.voice) continue;
        // Reihenfolge: Lotta (wenn sie den Namen kennt), sonst die eigene Aufnahme der Eltern, sonst die Gerätestimme.
        // Im Elternbereich kann man die eigene Aufnahme vorziehen.
        const nb = ownName() ? await this.nameClip() : null, lt = !nb && lotta ? lottaName() : '';
        if (nb && tok === this.token) { await sleep(40); await Voice.play(nb, tok); await sleep(60); }
        else if (lt) { const buf = await Voice.decode(lt); if (tok === this.token) await Voice.play(buf, tok); await sleep(60); }
        else if (!nb && CFG.voiceMode === 'system' && (S.name || '').trim() && SysTTS.supported) await SysTTS.speak(S.name.trim(), tok);
        continue;
      }
      const text = typeof p === 'string' ? p : p.t, el = typeof p === 'string' ? null : p.el;
      if (el) el.classList.add('speaking');
      if (bud && document.body.contains(bud)) bud.classList.add('talk');
      if (!CFG.voice) await sleep(Math.min(1400, 250 + text.length * 25));
      else if (lotta && Voice.has(text)) { const buf = await Voice.decode(text); if (tok === this.token) await Voice.play(buf, tok); }
      else {
        if (lotta) Voice.missing.add(vkey(text));
        if (SysTTS.supported) await SysTTS.speak(text, tok); else await sleep(Math.min(1600, 300 + text.length * 30));
      }
      if (el) el.classList.remove('speaking');
      if (bud) bud.classList.remove('talk');
      if (tok !== this.token) return false;
      if (i < list.length - 1) await sleep(el || (list[i + 1] && list[i + 1].el) ? 140 : 110);
    }
    return tok === this.token;
  },
};
// Kann der Name gesagt werden? (eigene Aufnahme, Lotta kennt den Namen, oder die Gerätestimme liest ihn vor)
// Eigene Aufnahme verwenden? Nur wenn Lotta den Namen nicht sagen kann oder die Eltern es so eingestellt haben
const ownName = () => !!S.nameClip && (!!S.nameOwn || !lottaName());
const canName = () => !!S.nameClip || (CFG.voice && !!lottaName()) || (CFG.voiceMode === 'system' && !!(S.name || '').trim());
const hello = () => canName() ? ['Hallo,', { name: true }] : ['Hallo!'];
function unlockAudio() { Sfx.unlock(); if (CFG.voiceMode === 'system') SysTTS.unlock(); }

/* ================= Effekte ================= */
function burst(el, n = 14, glyphs = ['✨', '⭐', '💖', '🌟']) {
  if (!el) return;
  const r = el.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, fx = $('#fx');
  for (let i = 0; i < n; i++) {
    const p = h('span', 'spark', pick(glyphs));
    p.style.left = (cx - 14) + 'px'; p.style.top = (cy - 14) + 'px';
    fx.appendChild(p);
    const a = Math.random() * Math.PI * 2, d = 60 + Math.random() * 100;
    const an = p.animate([
      { transform: 'translate(0,0) scale(.4)', opacity: 1 },
      { transform: `translate(${Math.cos(a) * d}px, ${Math.sin(a) * d}px) scale(1.1)`, opacity: 0 },
    ], { duration: 700 + Math.random() * 400, easing: 'cubic-bezier(.2,.7,.3,1)' });
    an.onfinish = () => p.remove();
  }
}
function burstAt(x, y, n = 10, glyphs) { const p = h('div'); p.style.cssText = `position:fixed;left:${x}px;top:${y}px;width:1px;height:1px`; document.body.appendChild(p); burst(p, n, glyphs); p.remove(); }
function confetti(n = 80) {
  const fx = $('#fx'), W = innerWidth, H = innerHeight, cols = ['#f472b6', '#a78bfa', '#60a5fa', '#34d399', '#facc15', '#fb923c'];
  for (let i = 0; i < n; i++) {
    const c = h('div', 'confetti');
    c.style.background = pick(cols); c.style.left = (Math.random() * W) + 'px'; c.style.top = '-24px';
    fx.appendChild(c);
    const an = c.animate([
      { transform: 'translate(0,0) rotate(0deg)' },
      { transform: `translate(${(Math.random() - .5) * 240}px, ${H + 60}px) rotate(${Math.random() * 900 - 450}deg)` },
    ], { duration: 1900 + Math.random() * 1500, delay: Math.random() * 600, easing: 'cubic-bezier(.3,.4,.6,1)', fill: 'backwards' });
    an.onfinish = () => c.remove();
  }
}
function shake(el) {
  el.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-12px) rotate(-3deg)' }, { transform: 'translateX(12px) rotate(3deg)' }, { transform: 'translateX(-8px)' }, { transform: 'translateX(0)' }], { duration: 420 });
}
let toastT = 0;
function toast(msg, ms = 2600) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), ms); }
