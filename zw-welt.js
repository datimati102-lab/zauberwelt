/* Zauberwelt – die Welt: Landschaft zum Wischen, lebendige Bewohner, Tag und Nacht, Regen, Suchspiel */
'use strict';

/* ================= Landschaft (Vektorgrafik) ================= */
function seeded(seed) { let s = seed >>> 0; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; }
const FAR_W = 3400;   // die fernen Berge wandern langsamer (Tiefenwirkung)
const PARALLAX = .35;

function farSVG() {
  const r = seeded(3);
  let ridge = 'M0,1000 L0,640', hills = 'M0,1000 L0,700';
  for (let x = 0; x <= FAR_W + 200; x += 170 + r() * 160) ridge += ` L${x.toFixed(0)},${(430 + r() * 170).toFixed(0)} L${(x + 90 + r() * 60).toFixed(0)},${(580 + r() * 80).toFixed(0)}`;
  ridge += ` L${FAR_W + 400},640 L${FAR_W + 400},1000 Z`;
  for (let x = 0; x <= FAR_W + 300; x += 300 + r() * 200) hills += ` Q${(x + 150).toFixed(0)},${(600 + r() * 70).toFixed(0)} ${(x + 300).toFixed(0)},${(690 + r() * 40).toFixed(0)}`;
  hills += ` L${FAR_W + 600},1000 Z`;
  return `<svg viewBox="0 0 ${FAR_W} 1000" preserveAspectRatio="none" aria-hidden="true">
    <path class="f-ridge" d="${ridge}" fill="#c9bdf7" opacity=".75"/>
    <path class="f-hills" d="${hills}" fill="#a8dcb4" opacity=".9"/>
  </svg>`;
}

function sceneSVG() {
  const r = seeded(11);
  // Wald: hintere Tannen
  let back = '', backSnow = '';
  const cap = (cx, top, hw, hh) => `<path d="M${(cx - hw).toFixed(0)},${(top + hh).toFixed(0)} L${cx.toFixed(0)},${top.toFixed(0)} L${(cx + hw).toFixed(0)},${(top + hh).toFixed(0)} Q${(cx + hw * .45).toFixed(0)},${(top + hh * .8).toFixed(0)} ${(cx + hw * .2).toFixed(0)},${(top + hh * 1.12).toFixed(0)} Q${cx.toFixed(0)},${(top + hh * .82).toFixed(0)} ${(cx - hw * .3).toFixed(0)},${(top + hh * 1.1).toFixed(0)} Q${(cx - hw * .6).toFixed(0)},${(top + hh * .85).toFixed(0)} ${(cx - hw).toFixed(0)},${(top + hh).toFixed(0)} Z"/>`;
  for (let x = -60; x < 1720; x += 60 + r() * 55) {
    const hg = 230 + r() * 170, w = hg * .42, b = 800 - r() * 35;
    back += `<polygon points="${x.toFixed(0)},${b.toFixed(0)} ${(x + w / 2).toFixed(0)},${(b - hg).toFixed(0)} ${(x + w).toFixed(0)},${b.toFixed(0)}" fill="${r() < .5 ? '#2f6b4a' : '#285e41'}"/>`;
    backSnow += cap(x + w / 2, b - hg, w * .14, hg * .27);
  }
  // Wald: vordere Tannen mit Stamm (Platz lassen für Teich und Baum)
  let front = '', frontSnow = '', nt = 0;
  for (let x = -30; x < 1640; x += 120 + r() * 110) {
    if ((x > 820 && x < 1290) || (x > 190 && x < 450)) continue;
    const hg = 170 + r() * 120, w = hg * .55, cx = x + w / 2, b = 830 + r() * 10, alt = nt++ % 2 === 1;
    front += `<rect x="${(cx - 9).toFixed(0)}" y="${(b - 34).toFixed(0)}" width="18" height="44" rx="4" fill="#7c4a26"/>`;
    for (let k = 0; k < 3; k++) {
      const tb = b - 26 - k * hg * .24, th = hg * (.5 - k * .08), tw = w * (1 - k * .22);
      front += `<polygon${alt ? ` class="fa${k}"` : ''} points="${(cx - tw / 2).toFixed(0)},${tb.toFixed(0)} ${cx.toFixed(0)},${(tb - th).toFixed(0)} ${(cx + tw / 2).toFixed(0)},${tb.toFixed(0)}" fill="${['#3f9a5c', '#4caf68', '#5cc27a'][k]}"/>`;
      frontSnow += cap(cx, tb - th, tw * (k === 2 ? .2 : .14), th * (k === 2 ? .42 : .3));
    }
  }
  // Gras-Büschel und Blumen als Schmuck
  let tufts = '', flowers = '';
  for (let i = 0; i < 46; i++) {
    const x = 20 + r() * 3250, y = x < 1600 ? 850 + r() * 140 : 885 + r() * 105;
    if (x > 880 && x < 1250 && y < 870) continue;
    tufts += `<path d="M${x.toFixed(0)},${y.toFixed(0)} l-8,-22 M${x.toFixed(0)},${y.toFixed(0)} l2,-28 M${x.toFixed(0)},${y.toFixed(0)} l10,-20" class="${x < 1600 ? 'tf' : 'tv'}" stroke="${x < 1600 ? '#2f7d45' : '#3fae5a'}" stroke-width="5" stroke-linecap="round"/>`;
  }
  const fc = ['#f9a8d4', '#fde047', '#ffffff', '#c4b5fd', '#fca5a5'];
  for (let i = 0; i < 70; i++) {
    const x = 1620 + r() * 1560, y = 890 + r() * 100, c = fc[Math.floor(r() * fc.length)];
    flowers += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${(5 + r() * 4).toFixed(1)}" fill="${c}"/><circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="2.4" fill="#f59e0b"/>`;
  }
  // Regenbogen (erscheint, sobald er freigespielt ist)
  const rc = ['#ff6b6b', '#ffa94d', '#ffd43b', '#69db7c', '#4dabf7', '#748ffc', '#da77f2'];
  const rainbow = rc.map((c, i) => { const rr = 700 - i * 13; return `<path pathLength="1" d="M ${2400 - rr} 840 A ${rr} ${rr} 0 0 1 ${2400 + rr} 840" stroke="${c}"/>`; }).join('');
  // Meer: Seegras und Wellen
  let weeds = '';
  for (let i = 0; i < 9; i++) {
    const x = 4110 + i * 80 + r() * 40, hg = 60 + r() * 70;
    weeds += `<path class="w-weed" style="animation-delay:${(-r() * 4).toFixed(1)}s" d="M${x.toFixed(0)},995 q-16,-${(hg / 2).toFixed(0)} 0,-${hg.toFixed(0)} q16,-${(hg / 2).toFixed(0)} 0,-${hg.toFixed(0)}" stroke="${r() < .5 ? '#2fa36b' : '#1f8a58'}" stroke-width="12" fill="none" stroke-linecap="round"/>`;
  }
  let waves = '';
  for (let x = 3780; x < 4800; x += 64) waves += `M${x},640 q16,-12 32,0 `;
  let waves2 = '';
  for (let x = 3820; x < 4800; x += 90) waves2 += `M${x},${700 + (x % 3) * 40} q14,-9 28,0 `;
  // Teich-Schilf
  let reeds = '';
  for (const x of [890, 905, 1222, 1238, 1250]) reeds += `<path class="reed" d="M${x},800 q4,-60 -6,-110" stroke="#4d7c0f" stroke-width="6" fill="none" stroke-linecap="round"/><ellipse cx="${x - 5}" cy="700" rx="7" ry="20" fill="#78350f"/>`;

  const lr = seeded(21), lc = ['#ea580c', '#dc2626', '#f59e0b', '#b45309', '#facc15', '#c2410c'];
  let leaves = '';
  for (let i = 0; i < 90; i++) {
    const x = 20 + lr() * 3150, y = x < 1500 ? 848 + lr() * 145 : 888 + lr() * 105;
    if (x > 860 && x < 1270 && y < 880) continue;
    leaves += `<ellipse cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" rx="${(8 + lr() * 5).toFixed(0)}" ry="5" transform="rotate(${(lr() * 180).toFixed(0)} ${x.toFixed(0)} ${y.toFixed(0)})" fill="${lc[Math.floor(lr() * lc.length)]}"/>`;
  }
  return `<svg viewBox="0 0 ${WW} ${WH}" preserveAspectRatio="none" aria-hidden="true">
  <defs>
    <linearGradient id="g-wald" x1="0" y1="0" x2="0" y2="1"><stop class="c-wald1" offset="0" stop-color="#5fb36b"/><stop class="c-wald2" offset="1" stop-color="#2f7d45"/></linearGradient>
    <linearGradient id="g-tal" x1="0" y1="0" x2="0" y2="1"><stop class="c-tal1" offset="0" stop-color="#a6eb95"/><stop class="c-tal2" offset="1" stop-color="#55c46a"/></linearGradient>
    <linearGradient id="g-tal2" x1="0" y1="0" x2="0" y2="1"><stop class="c-tal21" offset="0" stop-color="#bff3a6"/><stop class="c-tal22" offset="1" stop-color="#78d684"/></linearGradient>
    <linearGradient id="g-sand" x1="0" y1="0" x2="0" y2="1"><stop class="c-sand1" offset="0" stop-color="#fff3c4"/><stop class="c-sand2" offset="1" stop-color="#f1cf7c"/></linearGradient>
    <linearGradient id="g-sea" x1="0" y1="0" x2="0" y2="1"><stop class="c-sea1" offset="0" stop-color="#6fd6f7"/><stop class="c-sea2" offset=".5" stop-color="#3ba6e6"/><stop class="c-sea3" offset="1" stop-color="#1d63c4"/></linearGradient>
    <linearGradient id="g-pond" x1="0" y1="0" x2="0" y2="1"><stop class="c-pond1" offset="0" stop-color="#b6ecff"/><stop class="c-pond2" offset="1" stop-color="#4aa3e0"/></linearGradient>
  </defs>
  <g class="w-rainbow" fill="none" stroke-width="14" opacity=".9">${rainbow}</g>
  <g>${back}</g><g class="snow">${backSnow}</g>
  <path d="M-20,805 C300,780 600,820 900,800 S1400,790 1720,812 L1720,1000 L-20,1000 Z" fill="url(#g-wald)"/>
  <g>${front}</g><g class="snow">${frontSnow}</g>
  <ellipse class="pond" cx="1065" cy="792" rx="190" ry="34" fill="url(#g-pond)" stroke="#9bdcf5" stroke-width="5"/>
  <ellipse cx="1010" cy="784" rx="60" ry="6" fill="#fff" opacity=".6"/>
  <g class="lily"><ellipse cx="1160" cy="800" rx="26" ry="8" fill="#4ade80"/><ellipse cx="960" cy="804" rx="20" ry="6" fill="#4ade80"/></g>
  ${reeds}
  <path d="M1500,805 C1800,765 2050,565 2400,505 C2750,565 3000,765 3320,795 L3320,1000 L1500,1000 Z" fill="url(#g-tal)"/>
  <path class="hpath" d="M2400,512 C2370,600 2480,660 2425,745 S2290,890 2345,1000" stroke="#f8ecd0" stroke-width="44" fill="none" stroke-linecap="round" opacity=".85"/>
  <path d="M1470,880 C1900,850 2300,905 2700,872 S3120,862 3380,882 L3380,1000 L1470,1000 Z" fill="url(#g-tal2)"/>
  <g class="tufts">${tufts}</g><g class="flowers">${flowers}</g><g class="leaves">${leaves}</g>
  <path d="M3150,812 C3350,782 3560,770 3700,700 C3760,665 3790,640 3820,628 L4200,1000 L3150,1000 Z" fill="url(#g-sand)"/>
  <path d="M3735,622 L${WW + 20},622 L${WW + 20},1000 L4080,1000 C3960,880 3850,700 3735,622 Z" fill="url(#g-sea)" opacity=".96"/>
  <path d="M3735,622 C3850,700 3960,880 4080,1000" stroke="#bfeaff" stroke-width="8" fill="none" opacity=".55"/>
  <ellipse cx="3760" cy="626" rx="46" ry="7" fill="#fff" opacity=".75"/>
  <path d="M4040,988 C4200,962 4200,992 4500,970 S${WW},978 ${WW + 20},976 L${WW + 20},1000 L4040,1000 Z" fill="#ead08a"/>
  ${weeds}
  <path class="w-waves" d="${waves}" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" opacity=".75"/>
  <path class="w-waves b" d="${waves2}" stroke="#e0f2fe" stroke-width="5" fill="none" stroke-linecap="round" opacity=".5"/>
  <rect class="w-shade" x="-20" y="0" width="${WW + 40}" height="${WH}" fill="#1e1b4b"/>
</svg>`;
}
const CLOUD_SVG = '<svg viewBox="0 0 200 110" aria-hidden="true"><g fill="#fff"><ellipse cx="62" cy="70" rx="50" ry="34"/><ellipse cx="105" cy="50" rx="52" ry="44"/><ellipse cx="150" cy="72" rx="44" ry="30"/><rect x="40" y="70" width="132" height="34" rx="17"/></g><g fill="#e0e7ff" opacity=".7"><rect x="46" y="92" width="122" height="12" rx="6"/></g></svg>';
function celestialSVG() {
  let rays = '';
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; rays += `<line x1="${(75 + Math.cos(a) * 50).toFixed(1)}" y1="${(75 + Math.sin(a) * 50).toFixed(1)}" x2="${(75 + Math.cos(a) * 68).toFixed(1)}" y2="${(75 + Math.sin(a) * 68).toFixed(1)}"/>`; }
  return `<svg viewBox="0 0 150 150" aria-hidden="true">
    <g class="sun"><g class="sunrays" stroke="#fbbf24" stroke-width="9" stroke-linecap="round">${rays}</g>
      <circle cx="75" cy="75" r="40" fill="#fde047" stroke="#fbbf24" stroke-width="4"/>
      <circle cx="62" cy="70" r="4.5" fill="#7c2d12"/><circle cx="88" cy="70" r="4.5" fill="#7c2d12"/>
      <path d="M61 86 q14 12 28 0" stroke="#7c2d12" stroke-width="4" fill="none" stroke-linecap="round"/>
      <circle cx="54" cy="82" r="6" fill="#fb923c" opacity=".5"/><circle cx="96" cy="82" r="6" fill="#fb923c" opacity=".5"/></g>
    <g class="moon"><path d="M98 28 A50 50 0 1 0 108 118 A40 40 0 1 1 98 28 Z" fill="#fef3c7" stroke="#fde68a" stroke-width="4"/>
      <path d="M58 70 q6 5 12 0" stroke="#92400e" stroke-width="4" fill="none" stroke-linecap="round"/>
      <path d="M56 92 q10 8 20 0" stroke="#92400e" stroke-width="4" fill="none" stroke-linecap="round"/></g>
  </svg>`;
}

/* ================= Welt ================= */
const BEH_SPEED = { walk: 60, hop: 85, crawl: 18, fly: 120, flutter: 75, float: 22, swim: 50, jump: 90, surface: 24 };
const NIGHT_AWAKE = new Set(['igel', 'fuchs', 'eule', 'fee', 'glitzer', 'drache', 'ballon']);
const NIGHT_AWAY = new Set(['vogel', 'papagei', 'schmetterling', 'biene']);
const DEPTH_HABS = new Set(['wald', 'tal', 'strand']);
// Winter: diese Tiere halten Winterschlaf, diese sind fortgeflogen
const WINTER_SLEEP = new Set(['igel', 'frosch', 'schildkroete', 'schnecke', 'marienkaefer']);
const WINTER_AWAY = new Set(['schmetterling', 'biene']);
const dayKey = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

const World = {
  el: null, main: null, far: null, items: null, tmp: null, built: false,
  s: .5, W: 0, H: 0, cam: 1600, vel: 0, camAnim: null, drag: null, noClick: false,
  creatures: [], clouds: [], flies: [], running: false, raf: 0, last: 0, region: '',
  hunt: null, saveT: 0, shootT: 0, zzzT: 0, decoT: 0, season: '', decos: [],

  build() {
    if (this.built) return;
    this.built = true;
    const w = this.el = $('#world');
    w.innerHTML = `<div class="w-sky"></div><div class="w-sky sk sk-fruehling"></div><div class="w-sky sk sk-herbst"></div><div class="w-sky sk sk-winter"></div>
      <div class="w-nightsky"></div><div class="w-stars"></div>
      <div class="w-layer far">${farSVG()}</div>
      <div class="w-layer main"><div class="w-scene">${sceneSVG()}</div><svg class="w-tmp" viewBox="0 0 ${WW} ${WH}" preserveAspectRatio="none" aria-hidden="true"></svg><div class="w-items"></div></div>
      <div class="w-fx"></div>
      <button class="w-celestial" aria-label="Tag und Nacht">${celestialSVG()}</button>
      <div class="w-seasons">${SEASONS.map(x => `<button class="w-sbtn s-${x.id}" type="button" data-s="${x.id}" aria-label="${x.n}">${x.e}</button>`).join('')}</div>
      <button class="w-arrow l" aria-label="Nach links">‹</button><button class="w-arrow r" aria-label="Nach rechts">›</button>
      <div class="w-hunt hidden"><span class="he"></span><span class="ht"></span></div>
      <div class="w-empty hidden">Spiel eine Runde, dann wächst hier etwas Schönes!</div>`;
    this.main = $('.w-layer.main', w); this.far = $('.w-layer.far', w); this.items = $('.w-items', w); this.tmp = $('.w-tmp', w); this.fx = $('.w-fx', w);
    $$('.w-sbtn', w).forEach(b => onTap(b, () => this.setSeason(b.dataset.s, true)));
    // Schmuck der Jahreszeiten
    this.decos = WORLD_DECOS.map(d => {
      const el = h('div', 'wc wd' + (d.anim ? ' ' + d.anim : ''), `<span class="wb"><span class="wf">${Fig.html(figFor(d))}</span></span>`);
      el.dataset.s = d.s;
      const o = { d, el, parts: Fig.parts(el) };
      onTap(el, () => this.tapDeco(o));
      this.items.appendChild(el);
      return o;
    });
    const stars = $('.w-stars', w), r = seeded(5);
    for (let i = 0; i < 46; i++) { const s = h('i', 'w-star'); s.style.left = (r() * 100).toFixed(1) + '%'; s.style.top = (r() * 100).toFixed(1) + '%'; s.style.animationDelay = (-r() * 3).toFixed(1) + 's'; stars.appendChild(s); }
    // Wolken
    const cr = seeded(9);
    for (let i = 0; i < 7; i++) {
      const c = { x: 250 + i * 700 + cr() * 300, y: 60 + cr() * 210, w: 190 + cr() * 150, sp: 6 + cr() * 8, el: h('div', 'w-cloud', CLOUD_SVG), rain: false };
      onTap(c.el, () => this.rain(c));
      this.items.appendChild(c.el); this.clouds.push(c);
    }
    // Glühwürmchen im Wald (nur nachts zu sehen)
    for (let i = 0; i < 16; i++) {
      const f = { x: 120 + r() * 1450, y: 520 + r() * 380, ph: r() * 6, el: h('i', 'w-firefly') };
      f.x0 = f.x; f.y0 = f.y; this.items.appendChild(f.el); this.flies.push(f);
    }
    onTap($('.w-celestial', w), () => this.setNight(!S.night, true));
    onTap($('.w-arrow.l', w), () => this.panBy(-1));
    onTap($('.w-arrow.r', w), () => this.panBy(1));
    const regs = $('#w-regions');
    regs.innerHTML = '';
    REGIONS.forEach(rg => {
      const b = h('button', 'w-reg', rg.e); b.type = 'button'; b.dataset.r = rg.id; b.setAttribute('aria-label', rg.id);
      onTap(b, () => { Sfx.whoosh(); this.panTo(rg.x + rg.w / 2 - this.vu() / 2, 900); });
      regs.appendChild(b);
    });
    this.bindDrag();
    onTap(w, ev => this.tapEmpty(ev));
    addEventListener('resize', () => { if (this.running) this.layout(); });
    document.addEventListener('visibilitychange', () => { if (document.hidden) this.pause(); else if (this.running) this.resume(); });
  },

  /* ---------- Größe und Kamera ---------- */
  vu() { return this.W / this.s; },
  maxCam() { return Math.max(0, WW - this.vu()); },
  layout() {
    const w = this.el; if (!w) return;
    this.W = w.clientWidth; this.H = w.clientHeight;
    if (!this.W || !this.H) return;
    this.s = Math.max(this.H / WH, this.W / WW);
    const s = this.s;
    w.style.setProperty('--ws', s + 'px');
    const sc = $('.w-scene svg', w); sc.setAttribute('width', (WW * s).toFixed(0)); sc.setAttribute('height', (WH * s).toFixed(0));
    this.tmp.setAttribute('width', (WW * s).toFixed(0)); this.tmp.setAttribute('height', (WH * s).toFixed(0));
    const fs = $('svg', this.far); fs.setAttribute('width', (FAR_W * s).toFixed(0)); fs.setAttribute('height', (WH * s).toFixed(0));
    this.creatures.forEach(c => { c.el.style.fontSize = (c.size * s).toFixed(1) + 'px'; this.draw(c); });
    this.clouds.forEach(c => { c.el.style.width = (c.w * s).toFixed(0) + 'px'; this.drawCloud(c); });
    this.flies.forEach(f => this.drawFly(f));
    this.decos.forEach(o => this.drawDeco(o));
    this.setCam(this.cam);
  },
  setCam(x) {
    this.cam = clamp(x, 0, this.maxCam());
    const px = this.cam * this.s;
    this.main.style.transform = `translate3d(${(-px).toFixed(1)}px,0,0)`;
    this.far.style.transform = `translate3d(${(-px * PARALLAX).toFixed(1)}px,0,0)`;
    $('.w-arrow.l', this.el).classList.toggle('off', this.cam <= 1);
    $('.w-arrow.r', this.el).classList.toggle('off', this.cam >= this.maxCam() - 1);
    const mid = this.cam + this.vu() / 2, reg = (REGIONS.find(r => mid >= r.x && mid < r.x + r.w) || REGIONS[1]).id;
    if (reg !== this.region) { this.region = reg; $$('#w-regions .w-reg').forEach(b => b.classList.toggle('on', b.dataset.r === reg)); }
  },
  panTo(x, ms = 700) {
    const to = clamp(x, 0, this.maxCam());
    this.vel = 0;
    if (Math.abs(to - this.cam) < 2) { this.camAnim = null; this.setCam(to); return Promise.resolve(); }
    return new Promise(res => { this.camAnim = { from: this.cam, to, t0: performance.now(), ms, res }; this.kick(); });
  },
  panBy(dir) { Sfx.whoosh(); this.panTo(this.cam + dir * this.vu() * .65, 650); this.saveCam(); },
  centerOn(x, ms) { return this.panTo(x - this.vu() / 2, ms); },
  saveCam() { clearTimeout(this.saveT); this.saveT = setTimeout(() => { S.cam = Math.round(this.cam); save(); }, 800); },
  bindDrag() {
    const w = this.el;
    w.addEventListener('pointerdown', e => {
      if (e.button > 0 || e.target.closest('.w-arrow, .w-celestial, .w-seasons')) return;
      this.drag = { id: e.pointerId, x0: e.clientX, cam0: this.cam, moved: false, lx: e.clientX, lt: performance.now(), v: 0 };
      this.camAnim = null; this.vel = 0;
    });
    const move = e => {
      const d = this.drag; if (!d || e.pointerId !== d.id) return;
      const dx = e.clientX - d.x0;
      if (!d.moved && Math.abs(dx) > 9) { d.moved = true; d.x0 = e.clientX; d.cam0 = this.cam; }
      if (!d.moved) return;
      const now = performance.now(), dt = Math.max(1, now - d.lt);
      d.v = d.v * .6 + (-(e.clientX - d.lx) / this.s / dt * 1000) * .4;
      d.lx = e.clientX; d.lt = now;
      this.setCam(d.cam0 - (e.clientX - d.x0) / this.s);
    };
    const up = e => {
      const d = this.drag; if (!d || e.pointerId !== d.id) return;
      this.drag = null;
      if (d.moved) {
        this.noClick = true; setTimeout(() => { this.noClick = false; }, 60);
        this.vel = performance.now() - d.lt < 90 ? clamp(d.v, -4500, 4500) : 0;
        this.kick(); this.saveCam();
      }
    };
    addEventListener('pointermove', move, { passive: true });
    addEventListener('pointerup', up); addEventListener('pointercancel', up);
    // nach dem Wischen kein versehentliches Antippen
    w.addEventListener('click', e => { if (this.noClick) { e.stopPropagation(); e.preventDefault(); } }, true);
  },
  updateCam(dt, now) {
    const a = this.camAnim;
    if (a) {
      const t = Math.min(1, (now - a.t0) / a.ms);
      this.setCam(lerp(a.from, a.to, ease(t)));
      if (t >= 1) { this.camAnim = null; a.res(); }
    } else if (!this.drag && Math.abs(this.vel) > 4) {
      this.setCam(this.cam + this.vel * dt);
      this.vel *= Math.exp(-dt * 3.8);
      if (this.cam <= 0 || this.cam >= this.maxCam()) this.vel = 0;
    }
  },
};

/* ---------- Bewohner ---------- */
Object.assign(World, {
  // Blumen aus der Zeit nach der vollen Welt (Version 1 hatte eine kleinere Karte)
  bonusSpot() {
    const forest = Math.random() < .4;
    return { x: forest ? rand(120, 1500) : rand(1680, 3120), y: rand(885, 975) };
  },
  normBonus(o) {
    if (o.v === 2 && typeof o.x === 'number') return false;
    const p = this.bonusSpot(); o.x = p.x; o.y = p.y; o.size = o.size || rand(52, 66); o.anim = 'sway'; o.v = 2;
    delete o.s; delete o.a;
    return true;
  },
  render(hideId) {
    this.build();
    let changed = false;
    S.world.forEach(w => { if (w && typeof w === 'object' && this.normBonus(w)) changed = true; });
    if (changed) save();
    this.creatures.forEach(c => c.el.remove());
    this.creatures = [];
    for (const w of S.world) {
      const d = worldDef(w);
      if (!d || d.special) continue;
      const c = this.makeCreature(d, d.id === hideId);
      this.items.appendChild(c.el); this.creatures.push(c);
    }
    const rb = $('.w-rainbow', this.el);
    rb.classList.remove('draw');
    rb.classList.toggle('on', S.world.includes('regenbogen') && hideId !== 'regenbogen');
    $('.w-empty', this.el).classList.toggle('hidden', S.world.length > 0);
    this.el.classList.toggle('night', !!S.night);
    this.applySeason();
    this.applyNight();
  },
  makeCreature(d, hidden) {
    const el = h('div', 'wc' + (d.anim ? ' ' + d.anim : '') + (d.sparkle ? ' glow' : '') + (hidden ? ' pending' : ''));
    const fid = figFor(d), F = FIG[fid];
    el.innerHTML = `<span class="wb"><span class="wf">${Fig.html(fid)}</span></span>`;
    el.dataset.id = d.id;
    const beh = d.beh || 'static';
    const parts = Fig.parts(el);
    const c = {
      fig: F, parts, noflip: !F.flip, gp: Math.random(), amp: 0, lx: 0, ly: 0, bt: Math.random() * 4, pt: 0, ph0: Math.random() * 20,
      d, el, wb: el.firstChild, wf: el.firstChild.firstChild, beh, size: d.size || 60, speed: d.speed || BEH_SPEED[beh] || 0,
      x: 0, y: 0, tx: 0, ty: 0, vx: 0, vy: 0, t: 1 + Math.random() * 3, ph: Math.random() * 6.28, face: -1, state: 'idle',
      off: 0, rot: 0, z: -1, frozen: !!hidden, boost: 0, sleep: false, away: false, hab: d.hab ? HAB[d.hab] : null,
      depth: d.hab && DEPTH_HABS.has(d.hab), zFix: beh === 'perch' ? 2000 : 0,
    };
    if (c.hab) { c.x = rand(c.hab.x0, c.hab.x1); c.y = rand(c.hab.y0, c.hab.y1); } else { c.x = d.x; c.y = d.y; }
    c.tx = c.x; c.ty = c.y; c.lx = c.x; c.ly = c.y;
    if (!c.noflip && Math.random() < .5) this.setFace(c, 1);
    c.wb.style.animationDelay = (-Math.random() * 6).toFixed(2) + 's';
    c.el.style.fontSize = (c.size * this.s).toFixed(1) + 'px';
    onTap(el, () => this.tapCreature(c));
    this.draw(c);
    return c;
  },
  setFace(c, f) {
    if (c.noflip || f === c.face) return;
    c.face = f; c.wf.style.transform = f > 0 ? 'scaleX(-1)' : '';
  },
  draw(c) {
    const s = this.s;
    const dep = c.depth ? .8 + .2 * clamp((c.y - c.hab.y0) / Math.max(1, c.hab.y1 - c.hab.y0), 0, 1) : 1;
    let t = `translate3d(${(c.x * s).toFixed(1)}px,${((c.y + c.off) * s).toFixed(1)}px,0) translate(-50%,-100%)`;
    if (c.rot) t += ` rotate(${c.rot.toFixed(1)}deg)`;
    if (dep !== 1) t += ` scale(${dep.toFixed(3)})`;
    c.el.style.transform = t;
    const z = c.zFix || Math.round(c.y) + 10;
    if (z !== c.z) { c.z = z; c.el.style.zIndex = z; }
  },
  visible(x, m = 300) { return x > this.cam - m && x < this.cam + this.vu() + m; },

  update(c, dt) {
    if (c.boost > 0) c.boost -= dt;
    switch (c.beh) {
      case 'walk': case 'hop': case 'crawl': return this.ground(c, dt);
      case 'fly': case 'flutter': return this.air(c, dt);
      case 'float': return this.floaty(c, dt);
      case 'swim': return this.swim(c, dt);
      case 'jump': return c.state === 'jump' ? this.leap(c, dt) : this.swim(c, dt);
      case 'surface': return this.surface(c, dt);
      case 'perch': return false;
      default: return false;
    }
  },
  ground(c, dt) {
    const hb = c.hab;
    if (c.sleep) { if (c.off || c.rot) { c.off *= .8; c.rot *= .8; if (Math.abs(c.off) < .3) { c.off = 0; c.rot = 0; } return true; } return false; }
    if (c.state === 'idle') {
      c.t -= dt;
      if (Math.abs(c.off) > .3) { c.off *= .75; c.rot *= .75; } else if (c.off) { c.off = 0; c.rot = 0; } else if (c.t > 0) return false;
      if (c.t <= 0) {
        c.state = 'move';
        c.tx = clamp(c.x + (Math.random() - .5) * (c.beh === 'crawl' ? 300 : 900), hb.x0, hb.x1);
        c.ty = rand(hb.y0, hb.y1);
      }
      return true;
    }
    const dx = c.tx - c.x, dy = c.ty - c.y, dist = Math.hypot(dx, dy);
    if (dist < 3) { c.state = 'idle'; c.t = c.beh === 'crawl' ? 2 + Math.random() * 5 : .8 + Math.random() * 3.5; return true; }
    c.ph += dt * (c.beh === 'hop' ? 7.5 : c.beh === 'crawl' ? 5 : 9) * (c.boost > 0 ? 1.6 : 1);
    const hopK = c.beh === 'hop' ? .25 + 1.5 * Math.abs(Math.sin(c.ph)) : 1;
    const st = Math.min(dist, c.speed * (c.boost > 0 ? 2.2 : 1) * hopK * dt);
    c.x += dx / dist * st; c.y += dy / dist * st;
    if (Math.abs(dx) > 2) this.setFace(c, dx > 0 ? 1 : -1);
    if (c.beh === 'hop') { c.off = -Math.abs(Math.sin(c.ph)) * c.size * .32; c.rot = 0; }
    else if (c.parts.length) { c.off = 0; c.rot = 0; }
    else { c.off = -Math.abs(Math.sin(c.ph)) * c.size * (c.beh === 'crawl' ? .02 : .05); c.rot = c.beh === 'walk' ? Math.sin(c.ph) * 2.5 : 0; }
    return true;
  },
  air(c, dt) {
    if (c.away) return false;
    const hb = c.hab, flutter = c.beh === 'flutter';
    c.t -= dt;
    if (c.t <= 0 || Math.hypot(c.tx - c.x, c.ty - c.y) < 30) {
      c.t = flutter ? .5 + Math.random() * 1.1 : 3 + Math.random() * 4;
      const r = flutter ? 230 : 900;
      c.tx = clamp(c.x + (Math.random() - .5) * 2 * r, hb.x0, hb.x1);
      c.ty = clamp(c.y + (Math.random() - .5) * r * .7, hb.y0, hb.y1);
    }
    const dx = c.tx - c.x, dy = c.ty - c.y, dist = Math.hypot(dx, dy) || 1;
    const sp = c.speed * (c.boost > 0 ? 2.2 : 1), k = Math.min(1, dt * (flutter ? 4 : 1.5));
    c.vx += (dx / dist * sp - c.vx) * k; c.vy += (dy / dist * sp - c.vy) * k;
    c.x = clamp(c.x + c.vx * dt, hb.x0 - 50, hb.x1 + 50); c.y = clamp(c.y + c.vy * dt, hb.y0 - 40, hb.y1 + 40);
    c.ph += dt * (flutter ? 15 : 7);
    c.off = Math.sin(c.ph) * c.size * (flutter ? .14 : .06);
    if (Math.abs(c.vx) > 10) this.setFace(c, c.vx > 0 ? 1 : -1);
    return true;
  },
  floaty(c, dt) {
    const hb = c.hab;
    if (!c.vx) c.vx = (Math.random() < .5 ? -1 : 1) * c.speed;
    c.x += c.vx * (c.boost > 0 ? 3 : 1) * dt;
    if (c.x < hb.x0 || c.x > hb.x1) { c.vx = -c.vx; c.x = clamp(c.x, hb.x0, hb.x1); }
    c.ph += dt;
    c.off = Math.sin(c.ph * 1.3) * 18; c.rot = Math.sin(c.ph * .9) * 5;
    return true;
  },
  swim(c, dt) {
    const hb = c.hab;
    c.t -= dt;
    if (c.t <= 0 || Math.hypot(c.tx - c.x, c.ty - c.y) < 25) {
      c.t = 4 + Math.random() * 5;
      c.tx = clamp(c.x + (Math.random() - .5) * 1100, hb.x0, hb.x1); c.ty = rand(hb.y0, hb.y1);
      if (c.beh === 'jump' && Math.random() < .55 && c.y < 860) {
        // Delfin: Anlauf nehmen und springen
        const dir = c.x > (hb.x0 + hb.x1) / 2 ? -1 : 1;
        return this.startLeap(c, dir);
      }
    }
    const dx = c.tx - c.x, dy = c.ty - c.y, dist = Math.hypot(dx, dy) || 1;
    const sp = c.speed * (c.boost > 0 ? 2.2 : 1), k = Math.min(1, dt * 1.1);
    c.vx += (dx / dist * sp - c.vx) * k; c.vy += (dy / dist * sp * .6 - c.vy) * k;
    c.x = clamp(c.x + c.vx * dt, hb.x0, hb.x1); c.y = clamp(c.y + c.vy * dt, hb.y0, hb.y1);
    c.ph += dt * 2.2;
    c.off = Math.sin(c.ph) * 6;
    c.rot = c.noflip ? Math.sin(c.ph * .7) * 4 : clamp(c.vy / Math.max(1, sp) * 18, -14, 14) * (c.face > 0 ? 1 : -1);
    if (Math.abs(c.vx) > 8) this.setFace(c, c.vx > 0 ? 1 : -1);
    return true;
  },
  startLeap(c, dir) {
    c.state = 'jump'; c.jt = 0; c.jy = c.y; c.splashed = false; c.zFix = 1500;
    this.setFace(c, dir);
    return true;
  },
  leap(c, dt) {
    const T = 1.9;
    c.jt += dt;
    const q = Math.min(1, c.jt / T);
    c.x = clamp(c.x + c.face * c.speed * 1.5 * dt, c.hab.x0 - 100, c.hab.x1 + 100);
    c.y = q < .5 ? lerp(c.jy, 480, Math.sin(q * Math.PI)) : lerp(800, 480, Math.sin(q * Math.PI));
    c.off = 0;
    c.rot = (.5 - q) * 80 * (c.face < 0 ? 1 : -1);
    if (!c.splashed && q > .25 && q < .5) { c.splashed = true; this.splash(c.x, 625, false); }
    if (q >= 1) {
      c.state = 'move'; c.zFix = 0; c.rot = 0; c.t = 2 + Math.random() * 3;
      c.tx = clamp(c.x + c.face * 300, c.hab.x0, c.hab.x1); c.ty = rand(c.hab.y0 + 60, c.hab.y1); c.vx = c.face * c.speed; c.vy = 40;
      this.splash(c.x, 625, true);
    }
    return true;
  },
  surface(c, dt) {
    const hb = c.hab;
    c.t -= dt;
    if (c.t <= 0) { c.tx = rand(hb.x0, hb.x1); c.t = 6 + Math.random() * 7; }
    const dx = c.tx - c.x;
    if (Math.abs(dx) > 3) { c.x += Math.sign(dx) * Math.min(Math.abs(dx), c.speed * (c.boost > 0 ? 2.5 : 1) * dt); this.setFace(c, dx > 0 ? 1 : -1); }
    c.ph += dt * 1.8;
    c.off = Math.sin(c.ph) * 3; c.rot = Math.sin(c.ph * .8) * 3;
    return true;
  },

  /* ---------- Spritzer, Zzz, Glühwürmchen, Wolken ---------- */
  splash(x, y, loud) {
    if (!this.visible(x, 100)) return;
    if (loud) Sfx.splash();
    for (let i = 0; i < 6; i++) {
      const d = h('span', 'w-spout', fxDrop());
      d.style.width = (22 * this.s).toFixed(0) + 'px'; d.style.height = (29 * this.s).toFixed(0) + 'px';
      d.style.transform = `translate3d(${(x * this.s).toFixed(0)}px,${(y * this.s).toFixed(0)}px,0)`;
      this.items.appendChild(d);
      const a = (Math.random() - .5) * 1.6, dist = (60 + Math.random() * 90) * this.s;
      const an = d.animate([
        { transform: `translate3d(${(x * this.s).toFixed(0)}px,${(y * this.s).toFixed(0)}px,0) scale(.6)`, opacity: 1 },
        { transform: `translate3d(${(x * this.s + Math.sin(a) * dist).toFixed(0)}px,${(y * this.s - Math.cos(a) * dist).toFixed(0)}px,0) scale(1)`, opacity: .9, offset: .5 },
        { transform: `translate3d(${(x * this.s + Math.sin(a) * dist * 1.6).toFixed(0)}px,${(y * this.s + 10).toFixed(0)}px,0) scale(.7)`, opacity: 0 },
      ], { duration: 800 + Math.random() * 300, easing: 'ease-out' });
      an.onfinish = () => d.remove();
    }
  },
  zzz(c) {
    const z = h('span', 'w-zzz', 'Z<small>z</small><small>z</small>');
    const x = c.x * this.s + c.size * this.s * .25, y = (c.y - c.size * .9) * this.s;
    z.style.fontSize = (Math.max(20, c.size * .45) * this.s).toFixed(0) + 'px';
    this.items.appendChild(z);
    const an = z.animate([
      { transform: `translate3d(${x.toFixed(0)}px,${y.toFixed(0)}px,0) scale(.4)`, opacity: 0 },
      { transform: `translate3d(${(x + 10).toFixed(0)}px,${(y - 20).toFixed(0)}px,0) scale(1)`, opacity: 1, offset: .3 },
      { transform: `translate3d(${(x + 30).toFixed(0)}px,${(y - 70).toFixed(0)}px,0) scale(1.2)`, opacity: 0 },
    ], { duration: 2400, easing: 'ease-out' });
    an.onfinish = () => z.remove();
  },
  // Beine, Flügel, Flossen und Schwanz passend zur Bewegung
  animFig(c, dt, now) {
    const dist = Math.hypot(c.x - c.lx, c.y - c.ly);
    c.lx = c.x; c.ly = c.y;
    if (dist < c.size * 3) c.gp = (c.gp + dist / (c.size * c.fig.stride * .55)) % 1;
    const mv = !c.sleep && dist / Math.max(dt, .001) > 4 ? 1 : 0;
    c.amp += (mv - c.amp) * Math.min(1, dt * 6);
    c.bt -= dt; if (c.bt < -.13) c.bt = 2 + Math.random() * 4;
    c.pt += dt;
    const fly = (c.beh === 'fly' || c.beh === 'flutter') && !c.sleep ? 1 : 0;
    if (c.pt < (c.amp > .05 || fly || c.state === 'jump' ? 1 / 32 : 1 / 14)) return;
    c.pt = 0;
    Fig.pose(c.parts, {
      gp: c.gp, amp: c.amp, t: now / 1000 + c.ph0, fly, wf: c.fig.wf * (c.boost > 0 ? 1.5 : 1),
      hop: c.beh === 'hop' ? clamp(-c.off / (c.size * .32), 0, 1) : 0, sleep: c.sleep, blink: c.bt < 0,
    });
  },
  drawFly(f) { f.el.style.transform = `translate3d(${(f.x * this.s).toFixed(1)}px,${(f.y * this.s).toFixed(1)}px,0)`; },
  drawCloud(c) { c.el.style.transform = `translate3d(${(c.x * this.s).toFixed(1)}px,${(c.y * this.s).toFixed(1)}px,0)`; },

  /* ---------- Schleife ---------- */
  start() {
    this.build();
    this.running = true;
    requestAnimationFrame(() => { this.layout(); this.kick(); });
  },
  stop() { this.running = false; cancelAnimationFrame(this.raf); this.raf = 0; this.endHunt(true); },
  pause() { cancelAnimationFrame(this.raf); this.raf = 0; },
  resume() { this.kick(); },
  kick() { if (this.running && !this.raf && !document.hidden) { this.last = performance.now(); this.raf = requestAnimationFrame(t => this.tick(t)); } },
  tick(now) {
    this.raf = 0;
    if (!this.running) return;
    const dt = Math.min(.05, Math.max(0, (now - this.last) / 1000)); this.last = now;
    this.updateCam(dt, now);
    for (const c of this.creatures) {
      if (c.frozen) continue;
      const moved = this.update(c, dt), vis = this.visible(c.x, c.size + 200);
      if (moved && vis) this.draw(c);
      if (vis && c.parts.length && !c.away) this.animFig(c, dt, now);
    }
    this.decoT += dt;
    if (this.decoT > 1 / 12) {
      this.decoT = 0;
      for (const o of this.decos) if (o.parts.length && o.d.s === this.season && this.visible(o.d.x, 200)) Fig.pose(o.parts, { gp: 0, amp: 0, t: now / 1000, hop: 0, fly: 0, sleep: false, blink: false });
    }
    for (const c of this.clouds) {
      c.x += c.sp * dt * (c.rain ? .3 : 1);
      if (c.x > WW + 150) c.x = -c.w - 150;
      if (this.visible(c.x + c.w / 2, c.w)) this.drawCloud(c);
    }
    if (S.night || this.season === 'winter') {
      this.zzzT -= dt;
      if (this.zzzT <= 0) {
        this.zzzT = .9 + Math.random() * 1.2;
        const sl = this.creatures.filter(c => c.sleep && !c.frozen && this.visible(c.x, 0));
        if (sl.length && $$('.w-zzz', this.items).length < 5) this.zzz(pick(sl));
      }
    }
    if (S.night) {
      if (this.season !== 'winter') for (const f of this.flies) {
        f.ph += dt * (.6 + (f.x0 % 7) / 10);
        f.x = f.x0 + Math.sin(f.ph) * 60 + Math.sin(f.ph * 2.3) * 25; f.y = f.y0 + Math.cos(f.ph * 1.3) * 40;
        if (this.visible(f.x, 50)) this.drawFly(f);
      }
      this.shootT -= dt;
      if (this.shootT <= 0) { this.shootT = 14 + Math.random() * 20; this.shootingStar(false); }
    }
    this.raf = requestAnimationFrame(t => this.tick(t));
  },
});

/* ---------- Antippen ---------- */
Object.assign(World, {
  hop(el, k = 1) {
    el.animate([{ transform: 'translateY(0) scale(1)' }, { transform: `translateY(${-22 * k}%) scale(${1 + .22 * k})` }, { transform: 'translateY(0) scale(1)' }], { duration: 480, easing: 'ease-out' });
  },
  tapCreature(c) {
    if (c.frozen) return;
    const d = c.d;
    if (this.hunt) return this.huntTap(c);
    Sfx.pop(); burst(c.el, 6);
    if (c.sleep) { c.wb.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(-6deg)' }, { transform: 'rotate(6deg)' }, { transform: 'rotate(0)' }], { duration: 500 }); Speech.say(c.hib && !S.night ? WORLD_LINES.winterSleep : WORLD_LINES.sleep); return; }
    this.hop(c.wb);
    if (d.id === 'schloss') this.fireworks(c);
    else if (d.spout) this.spout(c);
    else if (c.beh === 'jump' && c.state !== 'jump') this.startLeap(c, c.x > (c.hab.x0 + c.hab.x1) / 2 ? -1 : 1);
    else if (d.sparkle) setTimeout(() => burst(c.el, 12, ['✨', '💖', '⭐', '🌟']), 200);
    if (['walk', 'hop', 'fly', 'flutter', 'swim', 'surface', 'float', 'crawl'].includes(c.beh)) {
      c.boost = 1.6;
      if (c.beh === 'walk' || c.beh === 'hop' || c.beh === 'crawl') { c.state = 'move'; c.tx = clamp(c.x + (Math.random() < .5 ? -1 : 1) * 350, c.hab.x0, c.hab.x1); }
    }
    Speech.say(d.say || d.msg || d.n + '!');
  },
  fireworks(c) {
    Sfx.fanfare();
    const r = c.el.getBoundingClientRect();
    for (let i = 0; i < 4; i++) setTimeout(() => {
      burstAt(r.left + r.width * (.2 + Math.random() * .6), r.top - r.height * (.1 + Math.random() * .4), 14, ['🎆', '✨', '🎇', '⭐', '💖']);
      Sfx.note(700 + i * 150, 0, .2, 'sine', .07);
    }, 250 + i * 330);
  },
  spout(c) {
    Sfx.splash();
    const x = c.x * this.s + (c.face > 0 ? .15 : -.15) * c.size * this.s, y = (c.y - c.size * .75) * this.s;
    for (let i = 0; i < 3; i++) {
      const d = h('span', 'w-spout', fxDrop('#a5dcf7'));
      d.style.width = (c.size * .22 * this.s).toFixed(0) + 'px'; d.style.height = (c.size * .29 * this.s).toFixed(0) + 'px';
      this.items.appendChild(d);
      const an = d.animate([
        { transform: `translate3d(${x.toFixed(0)}px,${y.toFixed(0)}px,0) scale(.3)`, opacity: 0 },
        { transform: `translate3d(${(x + (i - 1) * 18).toFixed(0)}px,${(y - c.size * .7 * this.s).toFixed(0)}px,0) scale(1.1)`, opacity: 1, offset: .5 },
        { transform: `translate3d(${(x + (i - 1) * 40).toFixed(0)}px,${(y - c.size * .4 * this.s).toFixed(0)}px,0) scale(.8)`, opacity: 0 },
      ], { duration: 1100, delay: i * 120, easing: 'ease-out', fill: 'backwards' });
      an.onfinish = () => d.remove();
    }
  },
  tapEmpty(ev) {
    if (ev.target.closest('.wc, .w-cloud, .w-arrow, .w-celestial, .w-seasons')) return;
    if (S.night) this.shootingStar(true);
    else if (!S.world.length) Speech.say([WORLD_LINES.empty, WORLD_LINES.emptyMore]);
  },
  shootingStar(loud) {
    if (!this.el.classList.contains('night')) return;
    if (loud) { if (this.shootLock) return; this.shootLock = true; setTimeout(() => { this.shootLock = false; }, 2500); }
    const st = h('span', 'w-shoot');
    this.el.appendChild(st);
    const x0 = this.W * (.15 + Math.random() * .5), y0 = this.H * (.05 + Math.random() * .15);
    const an = st.animate([
      { transform: `translate(${x0.toFixed(0)}px,${y0.toFixed(0)}px) rotate(25deg) scaleX(.2)`, opacity: 0 },
      { transform: `translate(${(x0 + this.W * .1).toFixed(0)}px,${(y0 + this.H * .05).toFixed(0)}px) rotate(25deg) scaleX(1)`, opacity: 1, offset: .25 },
      { transform: `translate(${(x0 + this.W * .35).toFixed(0)}px,${(y0 + this.H * .18).toFixed(0)}px) rotate(25deg) scaleX(.6)`, opacity: 0 },
    ], { duration: 1300, easing: 'ease-out' });
    an.onfinish = () => st.remove();
    if (loud) { Sfx.chime(false); Speech.say(WORLD_LINES.shooting); }
  },

  /* ---------- Tag und Nacht ---------- */
  setNight(on, speak) {
    S.night = !!on; save();
    this.el.classList.toggle('night', S.night);
    this.applyNight();
    this.shootT = 4;
    if (speak) { Sfx.chime(!S.night); Speech.say(S.night ? (this.season === 'winter' ? WORLD_LINES.night : [WORLD_LINES.night, WORLD_LINES.firefly]) : WORLD_LINES.day); }
  },
  applyNight() {
    const n = !!S.night, win = this.season === 'winter';
    for (const c of this.creatures) {
      const id = c.d.id;
      c.hib = win && WINTER_SLEEP.has(id);
      c.sleep = c.hib || (n && ['walk', 'hop', 'crawl'].includes(c.beh) && !NIGHT_AWAKE.has(id));
      c.away = (n && NIGHT_AWAY.has(id)) || (win && WINTER_AWAY.has(id));
      c.el.classList.toggle('away', c.away);
      if (c.sleep) { c.state = 'idle'; c.t = 2; }
    }
  },

  /* ---------- Jahreszeiten ---------- */
  // Die gewählte Jahreszeit gilt bis zum Abend, am nächsten Tag zeigt die Welt wieder die echte Jahreszeit.
  applySeason() {
    const id = SEASON_BY_ID[S.season] && S.seasonDay === dayKey() ? S.season : seasonNow();
    if (id !== this.season) this.setSeason(id, false);
  },
  setSeason(id, speak) {
    if (!SEASON_BY_ID[id]) id = seasonNow();
    const w = this.el, changed = id !== this.season;
    this.season = id;
    SEASONS.forEach(x => w.classList.toggle('sz-' + x.id, x.id === id));
    document.body.dataset.season = id;
    $$('.w-sbtn', w).forEach(b => b.classList.toggle('on', b.dataset.s === id));
    if (changed) { this.buildFx(id); this.applyNight(); }
    if (!speak) return;
    S.season = id; S.seasonDay = dayKey(); save();
    const btn = $(`.w-sbtn[data-s="${id}"]`, w);
    Sfx.chime(true); burst(btn, 10, [SEASON_BY_ID[id].e, '✨', '⭐']);
    if (changed) this.decos.filter(o => o.d.s === id).forEach((o, i) => o.el.firstChild.animate([{ transform: 'scale(0)' }, { transform: 'scale(1.2)' }, { transform: 'scale(1)' }], { duration: 650, delay: 250 + i * 160, easing: 'cubic-bezier(.2,1.6,.4,1)', fill: 'backwards' }));
    Speech.say(SEASON_BY_ID[id].say);
  },
  // Schnee, Blätter oder Blüten wehen durch die Luft
  buildFx(id) {
    const fx = this.fx; if (!fx) return;
    fx.innerHTML = '';
    const cfg = { winter: { n: 36, kind: 'snow' }, herbst: { n: 12, kind: 'leaf', g: ['#e07b24', '#d1452c', '#f2b632', '#b45309'] }, fruehling: { n: 9, kind: 'petal', g: ['#fbcfe8'] } }[id];
    if (!cfg) return;
    for (let i = 0; i < cfg.n; i++) {
      const p = h('i', 'fx ' + cfg.kind), b = h('b', '', cfg.kind === 'leaf' ? fxLeaf(pick(cfg.g)) : cfg.kind === 'petal' ? fxPetal() : '');
      const dur = (cfg.kind === 'snow' ? 7 : 10) + Math.random() * 6, sw = 2 + Math.random() * 2.5;
      p.style.left = (Math.random() * 100).toFixed(1) + '%';
      p.style.animationDuration = dur.toFixed(1) + 's'; p.style.animationDelay = (-Math.random() * dur).toFixed(1) + 's';
      b.style.animationDuration = sw.toFixed(1) + 's'; b.style.animationDelay = (-Math.random() * sw).toFixed(1) + 's';
      if (cfg.kind === 'snow') { const z = (4 + Math.random() * 7).toFixed(1) + 'px'; b.style.width = z; b.style.height = z; b.style.opacity = (.65 + Math.random() * .35).toFixed(2); }
      else { const z = (cfg.kind === 'leaf' ? 18 + Math.random() * 12 : 12 + Math.random() * 7).toFixed(0) + 'px'; b.style.width = z; b.style.height = z; }
      p.appendChild(b); fx.appendChild(p);
    }
  },
  drawDeco(o) {
    const s = this.s, d = o.d;
    o.el.style.fontSize = (d.size * s).toFixed(1) + 'px';
    o.el.style.transform = `translate3d(${(d.x * s).toFixed(1)}px,${(d.y * s).toFixed(1)}px,0) translate(-50%,-100%)`;
    o.el.style.zIndex = Math.round(d.y) + 10;
  },
  tapDeco(o) {
    if (this.hunt) { Sfx.wrong(); shake(o.el.firstChild); Speech.say([WORLD_LINES.huntWrong, `Wo ist ${this.hunt.c.d.the}?`]); return; }
    Sfx.pop(); burst(o.el, 6); this.hop(o.el.firstChild);
    Speech.say(o.d.say);
  },

  /* ---------- Regen und Blumen ---------- */
  groundAt(x) {
    if (x > 3700) return null;               // Meer
    if (x > 3200) return rand(880, 975);      // Strand
    return rand(885, 980);
  },
  async rain(c) {
    if (c.rain || this.hunt) return;
    c.rain = true; c.el.classList.add('rain');
    const snow = this.season === 'winter';
    Sfx.rain(); Speech.say(snow ? WORLD_LINES.snow : WORLD_LINES.rain);
    const x0 = c.x + c.w * .15, x1 = c.x + c.w * .85, top = c.y + c.w * .45;
    const end = performance.now() + 3000;
    while (performance.now() < end && this.running) {
      for (let i = 0; i < 3; i++) {
        const x = rand(x0, x1), gy = this.groundAt(x) || 640;
        const d = h('i', snow ? 'w-drop flake' : 'w-drop');
        if (snow) { const z = ((8 + Math.random() * 8) * this.s).toFixed(0) + 'px'; d.style.width = z; d.style.height = z; }
        else d.style.height = (26 * this.s).toFixed(0) + 'px';
        this.items.appendChild(d);
        const wob = snow ? (Math.random() - .5) * 60 * this.s : -8;
        const an = d.animate([
          { transform: `translate3d(${(x * this.s).toFixed(0)}px,${(top * this.s).toFixed(0)}px,0)`, opacity: .9 },
          { transform: `translate3d(${(x * this.s + wob).toFixed(0)}px,${(gy * this.s).toFixed(0)}px,0)`, opacity: snow ? .9 : .6 },
        ], { duration: snow ? 1500 + Math.random() * 700 : 650 + Math.random() * 250, easing: snow ? 'linear' : 'ease-in' });
        an.onfinish = () => d.remove();
      }
      await sleep(snow ? 110 : 70);
    }
    c.el.classList.remove('rain'); c.rain = false;
    if (!this.running) return;
    const mid = (x0 + x1) / 2;
    if (this.groundAt(mid) === null) { for (let i = 0; i < 3; i++) setTimeout(() => this.splash(rand(x0, x1), 625, i === 0), i * 300); return; }
    // Blumen wachsen für eine Weile (im Herbst Pilze, im Winter ein Schneemann)
    const FL = { fruehling: ['tulpe', 'bluete', 'margerite', 'tulpe', 'zauberbluete'], sommer: ['margerite', 'sonnenblume', 'bluete', 'zauberbluete', 'margerite'], herbst: ['pilze', 'pilz', 'pilze', 'laub'], winter: ['schneemann'] };
    const n = snow ? 1 : rand(3, 5), fl = FL[this.season] || FL.sommer;
    for (let i = 0; i < n; i++) {
      const x = snow ? mid : rand(x0 - 60, x1 + 60), y = this.groundAt(x);
      if (y === null) continue;
      const f = h('span', 'w-flower', Fig.html(pick(fl)));
      const sz = snow ? 110 : rand(48, 70);
      f.style.fontSize = (sz * this.s).toFixed(0) + 'px';
      f.style.transform = `translate3d(${(x * this.s).toFixed(0)}px,${(y * this.s).toFixed(0)}px,0) translate(-50%,-100%)`;
      f.style.zIndex = y;
      this.items.appendChild(f);
      f.animate([{ transform: f.style.transform + ' scale(0)' }, { transform: f.style.transform + ' scale(1.15)' }, { transform: f.style.transform + ' scale(1)' }], { duration: 700, delay: i * 220, easing: 'cubic-bezier(.2,1.6,.4,1)', fill: 'backwards' });
      setTimeout(() => {
        const an = f.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 1500 });
        an.onfinish = () => f.remove();
      }, 26000 + i * 400);
    }
    Sfx.chime(true);
    await sleep(500);
    if (snow) { Speech.say(WORLD_LINES.snowman); return; }
    const bloom = this.season === 'herbst' ? WORLD_LINES.mushrooms : WORLD_LINES.bloom;
    const rainbowOwned = S.world.includes('regenbogen') && mid > 1700 && mid < 3100;
    if (!rainbowOwned && Math.random() < .45) { this.tempRainbow(mid); Speech.say([bloom, WORLD_LINES.rainbowTemp]); }
    else Speech.say(bloom);
  },
  tempRainbow(cx) {
    const rc = ['#ff6b6b', '#ffa94d', '#ffd43b', '#69db7c', '#4dabf7', '#748ffc', '#da77f2'];
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    g.setAttribute('fill', 'none'); g.setAttribute('stroke-width', '11'); g.setAttribute('class', 'w-rainbow on draw tmp');
    g.innerHTML = rc.map((c, i) => { const r = 380 - i * 11; return `<path pathLength="1" d="M ${cx - r} 900 A ${r} ${r} 0 0 1 ${cx + r} 900" stroke="${c}"/>`; }).join('');
    this.tmp.appendChild(g);
    setTimeout(() => { g.classList.add('fade'); setTimeout(() => g.remove(), 1600); }, 9000);
  },

  /* ---------- Suchspiel ---------- */
  startHunt() {
    this.build();
    if (this.hunt) return this.endHunt();
    const cand = this.creatures.filter(c => !c.frozen && !c.away && WORLD_BY_ID[c.d.id] && c.d.id !== this.lastHunt);
    if (cand.length < 2) { Speech.say(WORLD_LINES.huntNone); return; }
    const c = pick(cand);
    this.lastHunt = c.d.id;
    this.hunt = { c, t: setTimeout(() => this.huntHelp(), 25000) };
    $('#btn-hunt').classList.add('on');
    const b = $('.w-hunt', this.el);
    $('.he', b).innerHTML = Fig.svg(figFor(c.d)); $('.ht', b).textContent = 'Wo ist ' + c.d.the + '?';
    b.classList.remove('hidden');
    Sfx.chime(true);
    Speech.say([WORLD_LINES.huntStart, `Wo ist ${c.d.the}?`]);
  },
  huntTap(c) {
    const hu = this.hunt;
    if (c === hu.c) {
      clearTimeout(hu.t);
      c.el.classList.remove('hl'); c.el.classList.add('found');
      Sfx.fanfare(); burst(c.el, 20); this.hop(c.wb, 1.3);
      S.found = (S.found || 0) + 1; save();
      Speech.say([WORLD_LINES.huntFound, c.d.say || '']);
      setTimeout(() => c.el.classList.remove('found'), 1400);
      this.endHunt(true);
    } else {
      Sfx.wrong(); shake(c.wb);
      Speech.say([WORLD_LINES.huntWrong, `Wo ist ${hu.c.d.the}?`]);
    }
  },
  async huntHelp() {
    const hu = this.hunt; if (!hu) return;
    Speech.say(WORLD_LINES.huntHelp);
    await this.centerOn(hu.c.x, 900);
    if (this.hunt === hu) hu.c.el.classList.add('hl');
  },
  endHunt(quiet) {
    const hu = this.hunt; if (!hu) return;
    clearTimeout(hu.t); hu.c.el.classList.remove('hl');
    this.hunt = null;
    const b = $('#btn-hunt'); if (b) b.classList.remove('on');
    if (this.el) $('.w-hunt', this.el).classList.add('hidden');
    if (!quiet) Sfx.tap();
  },

  /* ---------- Belohnung ---------- */
  // Kamera fährt zum neuen Bewohner, damit er sichtbar einfliegen kann
  async focus(id) {
    if (id === 'regenbogen') { await this.centerOn(2400, 900); return null; }
    const c = this.creatures.find(x => x.d.id === id);
    if (!c) return null;
    if (c.hab && c.beh !== 'static') {
      // in der Nähe der aktuellen Ansicht auftauchen, wenn der Lebensraum das erlaubt
      const mid = this.cam + this.vu() / 2;
      if (mid > c.hab.x0 && mid < c.hab.x1) { c.x = clamp(mid + rand(-200, 200), c.hab.x0, c.hab.x1); c.tx = c.x; this.draw(c); }
    }
    await this.centerOn(c.x, 900);
    return c.el;
  },
  reveal(id) {
    if (id === 'regenbogen') {
      const rb = $('.w-rainbow', this.el); rb.classList.add('on', 'draw');
      const r = this.el.getBoundingClientRect();
      burstAt(r.left + r.width / 2, r.top + r.height * .25, 22);
      return;
    }
    const c = this.creatures.find(x => x.d.id === id);
    if (!c) return;
    c.el.classList.remove('pending'); c.frozen = false;
    this.draw(c);
    c.wb.animate([{ transform: 'scale(.2)' }, { transform: 'scale(1.5)' }, { transform: 'scale(1)' }], { duration: 650, easing: 'ease-out' });
    burst(c.el, 16);
    if (c.beh === 'jump') setTimeout(() => this.startLeap(c, c.x > (c.hab.x0 + c.hab.x1) / 2 ? -1 : 1), 900);
  },
  initCam() {
    if (typeof S.cam === 'number') this.cam = S.cam;
    else this.cam = 2400 - (this.vu() || 1600) / 2;
  },
});
