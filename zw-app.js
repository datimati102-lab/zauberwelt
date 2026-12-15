/* Zauberwelt – Ablauf: Bildschirme, Spielrunde, Belohnung, Elternbereich, Start */
'use strict';

const praise = () => canName() && Math.random() < .3 ? [pick(PRAISE_NAME), { name: true }] : [pick(PRAISE)];

/* ================= Spielrunde ================= */
const G = {
  active: false, rid: 0, area: null, curArea: null, idx: 0, tries: 0, busy: false, task: null,
  last: [], lastAreas: [], leveled: false, correctEl: null, tips: {}, nudgeT: 0, boost: {}, streak: 0, bands: {},
  get stage() { return $('#stage'); },
  get answers() { return $('#answers'); },
  tip(key, text) { this.tips[key] = (this.tips[key] || 0) + 1; return this.tips[key] <= 2 ? [text] : []; },
  option(html, ok, cls = '', parent = null) {
    const b = h('button', 'opt ' + cls, html); b.type = 'button';
    onTap(b, () => this.answer(ok, b));
    if (ok) this.correctEl = b;
    (parent || this.answers).appendChild(b);
    return b;
  },
  start(area) {
    this.active = true; this.rid++; this.area = area; this.idx = 0; this.last = []; this.lastAreas = []; this.leveled = false;
    this.boost = {}; this.streak = 0; this.bands = {};
    document.body.dataset.area = area;
    showBuddy($('#prompt-buddy'), buddy().fig);
    World.stop();
    show('scr-game'); this.renderStars();
    // Zurück-Taste (Android) bzw. Wischgeste (iPad) führt aus dem Spiel zurück in die Zauberwelt
    try { if (!history.state || history.state.zw !== 'game') history.pushState({ zw: 'game' }, ''); } catch (e) {}
    this.next([AREA_META[area].intro]);
  },
  next(intro = []) {
    if (!this.active) return;
    if (this.idx >= ROUND) return this.finish();
    const a = this.area === 'mix' ? mixArea(this.lastAreas) : this.area;
    this.lastAreas.push(a);
    const d = taskD(a, this.idx), type = chooseType(a, d, this.last);
    this.last.push(type);
    // sichtbar und hörbar machen, wenn es in dieser Runde schwerer wird
    const bd = band(d), up = !!this.bands[a] && bd > this.bands[a];
    this.bands[a] = bd;
    if (up) intro = [...intro, pick(HARDER)];
    this.showLevel(bd, up);
    this.curArea = a; this.tries = 0; this.busy = false; this.correctEl = null;
    const st = this.stage, an = this.answers;
    st.innerHTML = ''; an.innerHTML = '';
    let task;
    try { task = GEN[type](d); }
    catch (e) { console.error('Aufgabe', type, e); st.innerHTML = ''; an.innerHTML = ''; this.correctEl = null; task = GEN.count(1); }
    this.task = task;
    const bub = $('#bubble');
    if (task.textHTML) bub.innerHTML = task.textHTML; else bub.textContent = task.text;
    st.animate([{ opacity: 0, transform: 'translateY(18px)' }, { opacity: 1, transform: 'none' }], { duration: 340, easing: 'ease-out' });
    an.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 340 });
    if (task.start) task.start(intro); else Speech.say([...intro, ...task.speech]);
    this.armNudge();
  },
  armNudge() {
    clearTimeout(this.nudgeT);
    const task = this.task, rid = this.rid;
    this.nudgeT = setTimeout(() => {
      if (this.active && !this.busy && this.task === task && rid === this.rid && !$('#ovl-parents').classList.contains('open')) this.repeat();
    }, 20000);
  },
  repeat() {
    const t = this.task;
    if (!t || this.busy || t.locked) return;
    if (t.repeat) t.repeat(); else Speech.say(t.speech);
    this.armNudge();
  },
  async answer(ok, el, info = {}) {
    if (this.busy || !this.active) return;
    const rid = this.rid, task = this.task;
    if (ok) {
      this.busy = true; clearTimeout(this.nudgeT);
      if (el) { el.classList.remove('hint'); el.classList.add('right'); burst(el); }
      $$('.hint').forEach(x => x.classList.remove('hint'));
      Sfx.correct();
      record(this.curArea, info.tries != null ? info.tries : this.tries);
      this.idx++; this.renderStars(true);
      if (task.onRight) task.onRight(el);
      const parts = praise(); if (task.after) parts.push(...[].concat(task.after));
      await Speech.say(parts);
      await sleep(450);
      if (rid !== this.rid || !this.active) return;
      this.next();
    } else {
      this.tries++;
      Sfx.wrong();
      if (el) { shake(el); if (!info.keep) el.disabled = true; }
      let p;
      if (this.tries === 2 || (this.tries > 2 && !this.correctEl)) {
        if (task.hint) task.hint(); else if (this.correctEl) this.correctEl.classList.add('hint');
        const hs = typeof task.hintSpeech === 'function' ? task.hintSpeech() : (task.hintSpeech || []);
        p = Speech.say(['Schau mal, ich helfe dir!', ...hs]);
      } else if (this.tries > 2) {
        this.correctEl.classList.add('hint');
        p = Speech.say(['Schau, hier ist es!']);
      } else p = Speech.say(task.wrongSay ? task.wrongSay(info) : [pick(WRONG)]);
      if (task.onWrong) task.onWrong(info, p);
      this.armNudge();
    }
  },
  // kleine Treppe neben den Sternen: wie schwer die Aufgabe gerade ist (Stufe 1 … 5)
  showLevel(b, up) {
    const m = $('#lvlm'); if (!m) return;
    if (!m.children.length) for (let i = 1; i <= 5; i++) m.appendChild(h('i', 'l' + i));
    [...m.children].forEach((x, i) => x.classList.toggle('on', i < b));
    m.setAttribute('aria-label', 'Stufe ' + b);
    if (up) { const x = m.children[b - 1]; x.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.7)' }, { transform: 'scale(1)' }], { duration: 700, easing: 'ease-out' }); burst(x, 6, ['⭐', '✨']); Sfx.chime(true); }
  },
  renderStars(pop) {
    const box = $('#stars'); box.innerHTML = '';
    for (let i = 0; i < ROUND; i++) {
      const s = h('span', 'st' + (i < this.idx ? ' on' : ''), '⭐'); box.appendChild(s);
      if (pop && i === this.idx - 1) s.animate([{ transform: 'scale(.3) rotate(-90deg)' }, { transform: 'scale(1.6)' }, { transform: 'scale(1)' }], { duration: 650, easing: 'ease-out' });
    }
  },
  finish() {
    this.busy = true; this.active = false; clearTimeout(this.nudgeT);
    S.rounds++;
    const item = unlockNext(); save();
    Reward.show(item, this.leveled);
  },
  leave() {
    this.active = false; this.rid++; this.task = null; clearTimeout(this.nudgeT);
    Speech.stop(); goHome(false);
    Speech.say('Was möchtest du spielen?');
  },
};

/* ================= Zauberwelt: Belohnungen ================= */
function unlockNext() {
  const have = new Set(S.world.filter(x => typeof x === 'string'));
  const next = WORLD.find(w => !have.has(w.id));
  if (next) { S.world.push(next.id); return next; }
  const b = pick(BONUS), p = World.bonusSpot();
  const item = { id: 'b' + Date.now().toString(36), e: b.e, f: b.f, n: b.n, msg: b.msg, x: p.x, y: p.y, size: rand(52, 66), anim: 'sway', v: 2 };
  S.world.push(item);
  return item;
}
const Reward = {
  item: null, opened: false,
  async show(item, leveled) {
    this.item = item; this.opened = false;
    $('#ovl-reward').classList.add('open');
    $('#rw-stars').innerHTML = Array.from({ length: ROUND }, (_, i) => `<span style="animation-delay:${(i * .15).toFixed(2)}s">⭐</span>`).join('');
    $('#rw-title').textContent = S.name ? `Super, ${S.name}!` : 'Super gemacht!';
    $('#rw-gift').classList.remove('hidden'); $('#rw-tap').classList.remove('hidden'); $('#rw-item').classList.add('hidden');
    confetti(); Sfx.fanfare();
    await sleep(500);
    if (this.opened) return;
    Speech.say([...(canName() ? ['Super gemacht,', { name: true }] : ['Super gemacht!']), 'Du hast sieben Sterne gesammelt!', leveled ? 'Du wirst immer besser!' : '', 'Tippe auf das Geschenk!']);
  },
  async open() {
    if (this.opened || !this.item) return;
    this.opened = true;
    Speech.stop(); Sfx.magic();
    const gift = $('#rw-gift');
    await gift.animate([{ transform: 'scale(1) rotate(0)' }, { transform: 'scale(1.15) rotate(-14deg)' }, { transform: 'scale(1.2) rotate(14deg)' }, { transform: 'scale(0) rotate(0)', opacity: 0 }], { duration: 650, easing: 'ease-in' }).finished.catch(() => {});
    burst(gift, 26);
    gift.classList.add('hidden'); $('#rw-tap').classList.add('hidden');
    const it = this.item, total = WORLD.length, have = S.world.filter(x => typeof x === 'string').length;
    showBuddy($('#rw-emoji'), figFor(it), true); $('#rw-name').textContent = it.n;
    $('#rw-count').textContent = typeof it === 'object' && WORLD_BY_ID[it.id] ? `${have} von ${total} Bewohnern` : 'Extra-Blume';
    $('#rw-item').classList.remove('hidden');
    Sfx.pop();
    await Speech.say([it.msg]);
    await sleep(400);
    await this.fly();
  },
  async fly() {
    const it = this.item;
    const from = $('#rw-emoji').getBoundingClientRect();
    $('#ovl-reward').classList.remove('open');
    goHome(false, it.id);
    await sleep(60);
    const target = await World.focus(it.id);
    if (it.special === 'rainbow') { World.reveal(it.id); Sfx.magic(); }
    else if (target) {
      const to = target.getBoundingClientRect();
      const fl = h('div', 'flyer', Fig.svg(figFor(it)));
      fl.style.cssText = `left:${from.left}px;top:${from.top}px;width:${from.width}px;height:${from.height}px;font-size:${from.height * .9}px`;
      $('#fx').appendChild(fl);
      const dx = (to.left + to.width / 2) - (from.left + from.width / 2), dy = (to.top + to.height / 2) - (from.top + from.height / 2);
      const sc = clamp(to.height / Math.max(1, from.height), .05, 3);
      Sfx.whoosh();
      await fl.animate([
        { transform: 'translate(0,0) scale(1) rotate(0)' },
        { transform: `translate(${dx * .5}px, ${dy * .5 - 110}px) scale(${((1 + sc) / 2).toFixed(3)}) rotate(-12deg)`, offset: .5 },
        { transform: `translate(${dx}px, ${dy}px) scale(${sc.toFixed(3)}) rotate(0)` },
      ], { duration: 1100, easing: 'ease-in-out' }).finished.catch(() => {});
      fl.remove();
      World.reveal(it.id);
    }
    Sfx.pop();
    await sleep(800);
    const done = S.world.filter(x => typeof x === 'string').length;
    Speech.say([...(done === WORLD.length && WORLD_BY_ID[it.id] ? ['Wow! Jetzt ist deine Zauberwelt komplett!', 'Es wachsen aber noch mehr Blumen.'] : []), 'Was möchtest du jetzt spielen?']);
  },
};

/* ================= Bildschirme ================= */
function show(id) { $$('.screen').forEach(s => s.classList.toggle('active', s.id === id)); }
// gezeichnete Figur in ein Element setzen (nur neu zeichnen, wenn sie sich ändert) und im Stand bewegen
function showBuddy(el, id, fill) {
  if (!el) return;
  const key = id + (fill ? ':f' : '');
  if (el.dataset.fig === key && el.firstElementChild) return;
  el.dataset.fig = key;
  el.innerHTML = fill ? Fig.svg(id) : Fig.html(id);
  FigLive.add(el, id);
}
function possessive(n) { return /[sßxzSXZ]$/.test(n) ? n + '’' : n + 's'; }
function worldTitle() { return S.name ? `${possessive(S.name)} Zauberwelt` : 'Deine Zauberwelt'; }
function updateTexts() {
  $('#home-title').textContent = worldTitle();
  $('#start-title').textContent = S.setupDone ? worldTitle() : 'Zauberwelt';
  showBuddy($('#start-buddy'), S.buddy ? buddy().fig : 'einhorn');
  showBuddy($('#home-buddy'), buddy().fig);
  renderKids();
}
function buildTiles() {
  const bar = $('#home-bar'), bud = $('#home-buddy');
  $$('.tile', bar).forEach(t => t.remove());
  [...AREAS, 'mix'].forEach(a => {
    const m = AREA_META[a];
    const ico = m.four ? `<span class="tile-ico emo four">${m.four.map(e => `<i>${e}</i>`).join('')}</span>` : m.svg ? `<span class="tile-ico">${m.svg}</span>` : m.emo ? `<span class="tile-ico emo">${m.emo}</span>` : `<span class="tile-ico">${m.ico}</span>`;
    const t = h('button', 'tile t-' + a, `${ico}<span class="tile-lbl">${m.label}</span>`);
    t.type = 'button'; t.dataset.area = a; t.setAttribute('aria-label', plainLabel(a));
    onTap(t, () => { fullscreen(); Sfx.tap(); G.start(a); });
    bar.insertBefore(t, bud);
  });
}
function goHome(greet, hideId) {
  G.active = false;
  document.body.dataset.area = 'zahlen';
  updateTexts(); show('scr-home');
  World.render(hideId); World.start(); World.layout();
  if (greet) {
    Speech.say(S.world.length === 0
      ? [...hello(), WORLD_LINES.empty, WORLD_LINES.emptyMore, 'Tippe auf ein Spiel!']
      : [...hello(), 'Schön, dass du wieder da bist.', 'Was möchtest du spielen?']);
  }
}
const Buddy = {
  sel: null,
  show() {
    World.stop();
    this.sel = S.buddy || null;
    show('scr-buddy');
    const grid = $('#buddy-grid'); grid.innerHTML = '';
    $('#btn-buddy-ok').classList.toggle('hidden', !this.sel);
    BUDDIES.forEach(b => {
      const c = h('button', 'bcard' + (b.id === this.sel ? ' sel' : ''), `<span class="be">${Fig.html(b.fig)}</span><span class="bn">${b.name}</span>`);
      onTap(c, () => {
        this.sel = b.id;
        $$('.bcard', grid).forEach(x => x.classList.toggle('sel', x === c));
        $('#btn-buddy-ok').classList.remove('hidden');
        Sfx.tap(); Speech.say([b.intro, 'Tippe auf den grünen Haken!']);
        c.querySelector('.be').animate([{ transform: 'scale(1)' }, { transform: 'scale(1.2) rotate(-8deg)' }, { transform: 'scale(1)' }], { duration: 500 });
      });
      grid.appendChild(c);
    });
    Speech.say([...hello(), 'Wer soll mit dir spielen? Tippe auf einen Freund.']);
  },
  confirm() {
    if (!this.sel) return;
    S.buddy = this.sel; save(); Sfx.correct();
    const b = buddy();
    goHome(false);
    Speech.say([`Juhu! ${b.name} spielt mit dir.`, ...(S.world.length === 0 ? [WORLD_LINES.empty, WORLD_LINES.emptyMore, 'Tippe auf ein Spiel!'] : ['Was möchtest du spielen?'])]);
  },
};
// Mehrere Kinder: Auswahl auf dem Startbildschirm
function renderKids() {
  const box = $('#start-kids');
  const list = DB.profiles.filter(p => p.setupDone);
  box.classList.toggle('hidden', list.length < 2);
  if (list.length < 2) return;
  box.innerHTML = '';
  list.forEach(p => {
    const b = BUDDIES.find(x => x.id === p.buddy) || BUDDIES[0];
    const k = h('button', 'kid' + (p.id === S.id ? ' on' : ''), `<span class="ke">${Fig.html(b.fig)}</span><span class="kn">${esc(p.name || 'Kind')}</span>`);
    k.type = 'button';
    onTap(k, () => { if (p.id !== S.id) { switchProfile(p.id); World.initCam(); Speech.nameBuf = null; Sfx.tap(); updateTexts(); } });
    box.appendChild(k);
  });
}

/* ================= Elternbereich ================= */
const LEVEL_DESC = {
  zahlen: ['Zählen bis 5', 'bis 8, Würfelbilder', 'bis 12, Zahlenreihen', 'bis 16, Nachbarzahlen', 'bis 20, rückwärts'],
  rechnen: ['Plus und Minus bis 4', 'bis 6, zwei Würfel', 'bis 8, erste Rechnungen', 'bis 10, Minus-Rechnungen', 'Verdoppeln, Zehner bis 20'],
  buchstaben: ['A E I O U M L S T H, Silben klatschen', '+ B D F K N P R W Z, Reime, Silben zusammensetzen', '+ G J, kleine Buchstaben, selbst klatschen', 'mehr kleine Buchstaben, 4 Silben', '+ ähnliche Buchstaben, längstes Wort'],
  formen: ['4 Farben, Schatten', '7 Farben, Muster', 'Farbe + Form, Ecken', 'Formen zählen', 'knifflige Muster'],
  passt: ['Tiere, Obst, Farben', '+ Zahl oder Buchstabe', '+ Mengen, Anlaute', 'ähnliche Gruppen', 'ähnliche Zeichen (0 und O)'],
  raum: ['auf und unter', '+ links und rechts, Bewegungen', '+ zwischen, ganz links, 4 Felder', 'zwei Aufträge, 9 Felder', 'Reihen mit 5 Tieren'],
  zeit: ['Jahreszeiten, was passiert als Nächstes?', '+ Monate mitsprechen, 3 Bilder ordnen', '+ Monat danach, Fragen zum Jahr', '+ Monat und Jahreszeit, 4 Bilder ordnen', 'Monat davor und danach, Bilder mit Störbild'],
  gedaechtnis: ['3 Paare, 3 Dinge merken', '4 Paare, Töne nachspielen', '5 Paare', '6 Paare, schneller', 'ähnliche Tiere, 5 Töne'],
};
const Parents = {
  open() {
    Speech.stop();
    this.fill();
    $('#ovl-parents').classList.add('open');
    $('.panel', $('#ovl-parents')).scrollTop = 0;
  },
  fill() {
    $('#p-name').value = S.name;
    // Kinder
    const kids = $('#p-kids'); kids.innerHTML = '';
    DB.profiles.forEach(p => {
      const c = h('button', 'kidchip' + (p.id === S.id ? ' on' : ''), esc(p.name || 'Neues Kind')); c.type = 'button';
      onTap(c, () => { if (p.id !== S.id) { switchProfile(p.id); World.initCam(); Speech.nameBuf = null; this.fill(); } });
      kids.appendChild(c);
    });
    const add = h('button', 'kidchip', '＋ Kind'); add.type = 'button';
    onTap(add, () => {
      if (!confirm('Ein weiteres Kind anlegen? Jedes Kind bekommt seine eigene Zauberwelt.')) return;
      const p = newProfile(); DB.profiles.push(p); switchProfile(p.id); World.initCam();
      this.close(false); show('scr-setup'); $('#name-input').value = ''; setTimeout(() => $('#name-input').focus(), 350);
    });
    kids.appendChild(add);
    // Name einsprechen
    this.nameStatus();
    // Schwierigkeit
    $('#p-levels').innerHTML = '';
    AREAS.forEach(a => {
      const row = h('div', 'stat');
      const pct = Math.round((S.skill[a] - 1) / 4.99 * 100);
      row.innerHTML = `<b>${AREA_META[a].label}</b><span class="bar"><i style="width:${S.auto[a] ? pct : (S.fixed[a] - 1) * 25}%"></i></span>`;
      const sel = h('select');
      sel.innerHTML = `<option value="auto">Automatisch (Stufe ${band(S.skill[a])})</option>` + LEVEL_DESC[a].map((d, i) => `<option value="${i + 1}">Stufe ${i + 1}: ${d}</option>`).join('');
      sel.value = S.auto[a] ? 'auto' : String(S.fixed[a]);
      sel.addEventListener('change', () => {
        if (sel.value === 'auto') S.auto[a] = true;
        else { S.auto[a] = false; S.fixed[a] = +sel.value; S.skill[a] = +sel.value + .3; }
        save(); this.fill();
      });
      row.appendChild(sel);
      $('#p-levels').appendChild(row);
    });
    $('#p-voice').checked = CFG.voice;
    $('#p-sounds').checked = CFG.sounds;
    $('#p-voice-sel').value = CFG.voiceMode;
    this.voiceStatus();
    // Fortschritt
    const st = AREAS.map(a => {
      const s = S.stats[a], q = s.n ? Math.round(s.first / s.n * 100) : 0;
      return `<div class="stat"><b>${AREA_META[a].label}</b><span>${s.n} gelöst${s.n ? ` · ${q} % auf Anhieb` : ''}</span><span></span></div>`;
    }).join('');
    const have = S.world.filter(x => typeof x === 'string').length;
    $('#p-stats').innerHTML = st + `<div class="stat"><b>Insgesamt</b><span>${S.rounds} Runden · ${have} von ${WORLD.length} Bewohnern · ${S.found || 0}× im Suchspiel gefunden</span><span></span></div>`;
    $('#p-resetlbl').textContent = `Fortschritt von ${S.name || 'diesem Kind'} löschen`;
    $('#p-remove-row').classList.toggle('hidden', DB.profiles.length < 2);
    $('#p-version').textContent = 'Version ' + APP_VERSION;
  },
  voiceStatus(text, cls = '') {
    const el = $('#p-voicestatus');
    if (!text) {
      if (!CFG.voice) { text = '⚠️ „Aufgaben vorlesen“ ist ausgeschaltet.'; cls = 'bad'; }
      else if (CFG.voiceMode === 'lotta') {
        if (Voice.ready) { text = `✓ Lotta ist geladen (${Object.keys(Voice.idx.clips).length} Sätze) und funktioniert auch ohne Internet.`; cls = 'good'; }
        else if (Voice.loading) text = 'Lotta wird geladen …';
        else { text = '✗ Lotta konnte nicht geladen werden. Bitte einmal mit Internet öffnen. Bis dahin spricht die Stimme des Geräts.'; cls = 'bad'; }
      } else text = SysTTS.supported ? `Es spricht die Stimme des Geräts${SysTTS.voice ? ' (' + SysTTS.voice.name + ')' : ''}.` : 'Dieses Gerät kann nicht vorlesen.';
    }
    el.textContent = text; el.className = 'pnote pstatus ' + cls;
  },
  close(home = true) {
    $('#ovl-parents').classList.remove('open');
    this.stopRec();
    updateTexts();
    if (home && $('#scr-home').classList.contains('active')) goHome(false);
  },
  // Name einsprechen (bleibt nur auf dem Gerät)
  rec: null,
  async record() {
    if (this.rec) return this.stopRec(true);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.MediaRecorder) { toast('Aufnehmen geht in diesem Browser leider nicht.', 4000); return; }
    let stream;
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }); }
    catch (e) { toast('Bitte das Mikrofon erlauben, dann klappt die Aufnahme.', 4500); return; }
    const type = ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm', 'audio/ogg'].find(t => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(t)) || '';
    const mr = new MediaRecorder(stream, type ? { mimeType: type, audioBitsPerSecond: 48000 } : undefined), chunks = [];
    this.rec = { mr, stream, t: 0 };
    mr.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };
    mr.onstop = () => {
      stream.getTracks().forEach(t => t.stop());
      const blob = new Blob(chunks, { type: mr.mimeType || type || 'audio/mp4' });
      const fr = new FileReader();
      fr.onload = () => {
        S.nameClip = String(fr.result); save(); Speech.nameBuf = null;
        this.fill(); toast('Aufnahme gespeichert ✓');
        Speech.say(['Hallo,', { name: true }]);
      };
      fr.readAsDataURL(blob);
    };
    const btn = $('#p-rec'); btn.classList.add('rec');
    let left = 3;
    btn.textContent = `⏺ Jetzt den Namen sagen … ${left}`;
    mr.start();
    this.rec.t = setInterval(() => { left--; if (left > 0) btn.textContent = `⏺ Jetzt den Namen sagen … ${left}`; else this.stopRec(true); }, 1000);
  },
  stopRec(keep) {
    const r = this.rec; if (!r) return;
    clearInterval(r.t); this.rec = null;
    $('#p-rec').classList.remove('rec');
    if (keep) { try { r.mr.stop(); } catch (e) {} }
    else { r.mr.onstop = null; try { r.mr.stop(); } catch (e) {} r.stream.getTracks().forEach(t => t.stop()); }
  },
};
// Wer sagt den Namen? Eigene Aufnahme, Lotta oder niemand
Parents.nameStatus = function () {
  const nm = (S.name || '').trim(), known = !!nameText(), lt = !!lottaName();
  $('#p-recplay').classList.toggle('hidden', !canName());
  $('#p-recdel').classList.toggle('hidden', !S.nameClip);
  $('#p-rec').textContent = S.nameClip ? '🎙️ Neu' : '🎙️ Aufnehmen';
  const both = !!S.nameClip && lt;
  $('#p-nameown-row').classList.toggle('hidden', !both);
  $('#p-nameown').checked = !!S.nameOwn;
  let t;
  if (both) t = S.nameOwn ? `Eure Aufnahme wird verwendet. Lotta kennt „${nm}“ auch: Schalter aus, dann sagt sie den Namen selbst.` : `✓ Lotta sagt „${nm}“ selbst. Eure Aufnahme ist gespeichert und wird nur verwendet, wenn der Schalter an ist.`;
  else if (S.nameClip) t = `Eure Aufnahme wird verwendet.${known && CFG.voiceMode === 'lotta' ? ' Lotta kennt den Namen auch, sobald ihre Stimme geladen ist.' : ''}`;
  else if (!nm) t = 'Oben den Namen eintragen, dann sagt Lotta ihn, wenn sie ihn kennt.';
  else if (lt) t = `✓ Lotta sagt „${nm}“ selbst. Klingt es falsch? Dann hier einsprechen.`;
  else if (known && CFG.voiceMode === 'lotta') t = `Lotta kennt „${nm}“, ihre Stimme ist aber noch nicht geladen.`;
  else if (known || CFG.voiceMode === 'system') t = `Die Stimme des Geräts liest „${nm}“ vor.`;
  else t = `Lotta kennt den Namen „${nm}“ noch nicht. Einsprechen oder eine Lotta-Datei laden (Anleitung: Werkzeuge/name_erzeugen.py).`;
  $('#p-namestatus').textContent = t;
};
// Fertige Tondatei (z. B. von Lotta auf dem Mac erzeugt) als Namen übernehmen
Parents.importFile = function (file) {
  if (!file) return;
  if (file.size > 400 * 1024) { toast('Die Datei ist zu groß. Bitte nur den Namen (ein paar Sekunden).', 4500); return; }
  const fr = new FileReader();
  fr.onload = async () => {
    const url = String(fr.result), ctx = Sfx.ensure();
    // prüfen, ob das Gerät die Datei abspielen kann
    let ok = false;
    try {
      const bin = atob(url.split(',')[1] || ''), u8 = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
      ok = !!(ctx && await new Promise(res => { const q = ctx.decodeAudioData(u8.buffer, res, () => res(null)); if (q && q.catch) q.catch(() => res(null)); }));
    } catch (e) { ok = false; }
    if (!ok) { toast('Diese Datei kann das Gerät nicht abspielen.', 4500); return; }
    S.nameClip = url; save(); Speech.nameBuf = null;
    Parents.fill(); toast('Name übernommen ✓');
    unlockAudio(); Speech.say(['Hallo,', { name: true }]);
  };
  fr.readAsDataURL(file);
};
function testVoice() {
  unlockAudio();
  Parents.voiceStatus();
  Speech.say([...hello(), buddy().intro, 'Wie viele Fische siehst du?', 'eins', 'zwei', 'drei', 'Super gemacht!']);
}
function setupParents() {
  $('#p-name').addEventListener('input', e => { S.name = e.target.value.trim().slice(0, 20); save(); $('#p-resetlbl').textContent = `Fortschritt von ${S.name || 'diesem Kind'} löschen`; Parents.nameStatus(); });
  onTap($('#p-file'), () => { const fi = $('#p-fileinput'); fi.value = ''; fi.click(); });
  $('#p-fileinput').addEventListener('change', e => Parents.importFile(e.target.files && e.target.files[0]));
  $('#p-voice').addEventListener('change', e => { CFG.voice = e.target.checked; save(); Parents.voiceStatus(); if (CFG.voice) testVoice(); else Speech.stop(); });
  $('#p-sounds').addEventListener('change', e => { CFG.sounds = e.target.checked; save(); if (CFG.sounds) { Sfx.unlock(); Sfx.correct(); } });
  $('#p-voice-sel').addEventListener('change', e => {
    CFG.voiceMode = e.target.value; save();
    Parents.nameStatus();
    if (CFG.voiceMode === 'lotta' && !Voice.ready) loadVoice();
    if (CFG.voiceMode === 'system') SysTTS.unlock();
    testVoice();
  });
  onTap($('#p-test'), testVoice);
  onTap($('#p-rec'), () => Parents.record());
  onTap($('#p-recplay'), () => { unlockAudio(); Speech.say(['Hallo,', { name: true }]); });
  $('#p-nameown').addEventListener('change', e => { S.nameOwn = e.target.checked; save(); Speech.nameBuf = null; Parents.nameStatus(); unlockAudio(); Speech.say(['Hallo,', { name: true }]); });
  onTap($('#p-recdel'), () => { if (confirm('Aufnahme löschen?')) { S.nameClip = ''; Speech.nameBuf = null; save(); Parents.fill(); } });
  onTap($('#p-close'), () => Parents.close());
  onTap($('#p-buddy'), () => { Parents.close(false); Buddy.show(); });
  onTap($('#p-share'), async () => {
    const url = location.origin + location.pathname.replace(/index\.html$/, '');
    const data = { title: 'Zauberwelt', text: 'Zauberwelt: ein liebevolles Lernspiel für Kinder ab 5. Kostenlos, ohne Werbung, funktioniert auch offline.', url };
    try { if (navigator.share) { await navigator.share(data); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(url); toast('Link kopiert: ' + url, 4000); } catch (e) { toast(url, 6000); }
  });
  onTap($('#p-reset'), () => {
    if (!confirm(`Wirklich den Fortschritt von ${S.name || 'diesem Kind'} löschen? Die Zauberwelt wird wieder leer.`)) return;
    const keep = { id: S.id, name: S.name, buddy: S.buddy, setupDone: S.setupDone, nameClip: S.nameClip, nameOwn: S.nameOwn };
    const fresh = Object.assign(newProfile(), keep);
    DB.profiles[DB.profiles.indexOf(S)] = fresh; S = fresh; save();
    World.initCam(); Parents.fill(); toast('Fortschritt gelöscht');
  });
  // „Kind entfernen“ nur bei mehreren Kindern
  const rr = h('div', 'prow hidden'); rr.id = 'p-remove-row';
  rr.innerHTML = '<span>Dieses Kind ganz entfernen</span><button class="btn-danger" id="p-remove">Entfernen</button>';
  $('#p-reset').closest('.prow').after(rr);
  onTap($('#p-remove'), () => {
    if (DB.profiles.length < 2 || !confirm(`${S.name || 'Dieses Kind'} mit der ganzen Zauberwelt entfernen?`)) return;
    DB.profiles = DB.profiles.filter(p => p !== S);
    switchProfile(DB.profiles[0].id); World.initCam(); Speech.nameBuf = null; Parents.fill();
  });
  // Zahnrad: 2 Sekunden gedrückt halten
  const g = $('#btn-gear'), ring = $('.ring', g);
  let t0 = 0, raf = 0, holding = false;
  const stop = () => { holding = false; cancelAnimationFrame(raf); ring.style.setProperty('--p', '0%'); };
  g.addEventListener('pointerdown', e => {
    e.preventDefault(); t0 = performance.now(); holding = true;
    const tick = () => {
      if (!holding) return;
      const p = Math.min(1, (performance.now() - t0) / 2000);
      ring.style.setProperty('--p', (p * 100).toFixed(1) + '%');
      if (p >= 1) { stop(); Parents.open(); } else raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
  });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => g.addEventListener(ev, () => {
    if (holding && performance.now() - t0 < 600) toast('Für Eltern: 2 Sekunden gedrückt halten');
    stop();
  }));
  g.addEventListener('contextmenu', e => e.preventDefault());
}

/* ================= Stimme laden ================= */
function loadVoice() {
  if (CFG.voiceMode !== 'lotta') return Promise.resolve(false);
  const bar = $('#voice-load'), fill = $('i', bar);
  let shown = false;
  const t = setTimeout(() => { if (!Voice.ready) { shown = true; bar.classList.remove('hidden'); } }, 400);
  const p = Voice.load(f => { fill.style.width = Math.round(f * 100) + '%'; });
  p.then(() => { clearTimeout(t); fill.style.width = '100%'; setTimeout(() => bar.classList.add('hidden'), shown ? 500 : 0); if ($('#ovl-parents').classList.contains('open')) { Parents.voiceStatus(); Parents.nameStatus(); } })
    .catch(() => { clearTimeout(t); bar.classList.add('hidden'); });
  return p.catch(() => false);
}

/* ================= Start ================= */
// Android: Browserleisten ausblenden (am iPad übernimmt das der Home-Bildschirm)
function fullscreen() {
  const d = document.documentElement;
  const installed = window.matchMedia && matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches;
  if (!IS_ANDROID || installed || document.fullscreenElement || !d.requestFullscreen) return;
  try { const p = d.requestFullscreen({ navigationUI: 'hide' }); if (p && p.catch) p.catch(() => {}); } catch (e) {}
}
async function play() {
  unlockAudio(); Sfx.tap(); fullscreen();
  // Beim ersten Mal kurz auf Lotta warten, damit nicht die Gerätestimme beginnt
  if (CFG.voice && CFG.voiceMode === 'lotta' && !Voice.ready && Voice.loading) {
    const hint = $('#start-hint'), old = hint.textContent;
    hint.textContent = '⏳ Lotta kommt gleich …';
    $('#voice-load').classList.remove('hidden');
    await Promise.race([Voice.loading.catch(() => {}), sleep(30000)]);
    hint.textContent = old;
  }
  if (!S.setupDone) { show('scr-setup'); setTimeout(() => $('#name-input').focus(), 350); }
  else if (!S.buddy) Buddy.show();
  else goHome(true);
}
function init() {
  SysTTS.init(); setupParents(); buildTiles();
  // Offline-Speicher: nur über https (bzw. localhost)
  if ('serviceWorker' in navigator && window.isSecureContext && /^https?:$/.test(location.protocol)) {
    window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
    // Spielstand und Stimme nicht automatisch löschen lassen, wenn der Speicher knapp wird
    // (Chrome und Safari fragen dafür nicht nach; Firefox würde nachfragen, dort lassen wir es)
    try {
      if (navigator.storage && navigator.storage.persist && !/firefox/i.test(navigator.userAgent))
        navigator.storage.persisted().then(p => p || navigator.storage.persist()).catch(() => {});
    } catch (e) {}
  }
  loadVoice();
  ['click', 'touchend'].forEach(ev => document.addEventListener(ev, unlockAudio, { capture: true, passive: true }));
  document.addEventListener('gesturestart', e => e.preventDefault());
  document.addEventListener('contextmenu', e => { if (!e.target.closest('input, select')) e.preventDefault(); });
  try { history.replaceState({ zw: 'start' }, ''); } catch (e) {}
  window.addEventListener('popstate', () => {
    if ($('#ovl-parents').classList.contains('open')) Parents.close();
    else if ($('#scr-game').classList.contains('active') && !$('#ovl-reward').classList.contains('open')) G.leave();
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) Speech.stop(); else unlockAudio(); });

  onTap($('#btn-play'), play);
  const submitName = () => { unlockAudio(); S.name = $('#name-input').value.trim().slice(0, 20); S.setupDone = true; save(); $('#name-input').blur(); updateTexts(); Buddy.show(); };
  onTap($('#btn-name'), submitName);
  $('#name-input').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); submitName(); } });
  onTap($('#btn-buddy-ok'), () => Buddy.confirm());
  onTap($('#home-buddy'), () => {
    const b = $('#home-buddy');
    b.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.2) rotate(-8deg)' }, { transform: 'scale(1)' }], { duration: 500 });
    Sfx.pop(); Speech.say(pick(HOME_TALK)());
  });
  onTap($('#btn-hunt'), () => World.startHunt());
  onTap($('#btn-home'), () => G.leave());
  onTap($('#btn-repeat'), () => G.repeat());
  onTap($('#prompt-buddy'), () => G.repeat());
  onTap($('#rw-gift'), () => Reward.open());

  // Schmuck auf dem Startbildschirm: gezeichnete Figuren
  $$('.deco[data-fig]').forEach(d => showBuddy(d, d.dataset.fig));
  World.initCam();
  updateTexts();
  show('scr-start');
  window.ZW = { get S() { return S; }, DB, CFG, G, GEN, TYPES, World, Speech, Voice, Parents, Reward, unlockNext, goHome, corpus };
}

/* ================= Alle Sätze (für das Erzeugen der Stimme) ================= */
// Sammelt jeden Satz, den das Spiel sagen kann. Wird nur beim Bauen der Stimmpakete gebraucht.
function corpus(reps = 30) {
  const out = new Set();
  const add = x => {
    if (!x) return;
    if (Array.isArray(x)) return x.forEach(add);
    if (typeof x === 'string') { const k = vkey(x); if (k) out.add(k); return; }
    if (typeof x === 'object' && x.t) add(x.t);
  };
  // feste Sätze
  add(NUM.slice(1)); add(PRAISE); add(PRAISE_NAME); add(WRONG); add(MEMO_YES);
  add(['Schau mal, ich helfe dir!', 'Schau, hier ist es!', 'Was möchtest du spielen?', 'Was möchtest du jetzt spielen?', 'Tippe auf ein Spiel!', 'Hallo!', 'Hallo,',
    'Schön, dass du wieder da bist.', 'Wer soll mit dir spielen? Tippe auf einen Freund.', 'Tippe auf den grünen Haken!',
    'Super gemacht!', 'Super gemacht,', 'Du hast sieben Sterne gesammelt!', ...HARDER, 'Du wirst immer besser!', 'Tippe auf das Geschenk!',
    'Wow! Jetzt ist deine Zauberwelt komplett!', 'Es wachsen aber noch mehr Blumen.', 'Wie viele Fische siehst du?']);
  Object.values(AREA_META).forEach(m => add(m.intro));
  BUDDIES.forEach(b => { add(b.intro); add(`Juhu! ${b.name} spielt mit dir.`); });
  HOME_TALK.forEach(f => { try { add(f()); } catch (e) {} });
  SEASONS.forEach(x => { add(x.say); add(seasonTip(x.id)); });
  WORLD_DECOS.forEach(d => add(d.say));
  NAMES.forEach(n => add(nameText(n)));
  Object.values(WORLD_LINES).forEach(add);
  WORLD.forEach(w => { add(w.say); add(w.msg); if (w.the) add(`Wo ist ${w.the}?`); });
  BONUS.forEach(b => add(b.msg));
  Object.keys(LN).forEach(L => { add(`${LN[L]}.`); add(`Dein Name fängt mit ${LN[L]} an.`); });
  Object.values(WORDS).flat().forEach(w => add(`${w[0]}.`));
  RHYMES.flat().forEach(w => add(`${w[0]}.`));
  add(['Das ist dein Name!', 'Mit welchem Buchstaben fängt dein Name an?']);
  // alle Aufgaben auf allen Stufen durchprobieren
  const keepName = S.name, keepClip = S.nameClip, keepTips = G.tips, keepCorrect = G.correctEl;
  S.name = 'Anna'; S.nameClip = '';
  const types = new Set(); Object.values(TYPES).forEach(list => list.forEach(w => Object.keys(w).forEach(t => types.add(t))));
  const errors = [];
  for (const type of types) {
    for (const d of [1, 1.25, 1.5, 1.75, 2, 2.25, 2.5, 2.75, 3, 3.25, 3.5, 3.75, 4, 4.25, 4.5, 4.75, 5, 5.25, 5.5, 5.75, 5.99]) {
      for (let r = 0; r < reps; r++) {
        G.tips = {};
        G.stage.innerHTML = ''; G.answers.innerHTML = '';
        let t;
        try { t = GEN[type](d); } catch (e) { errors.push(type + ' ' + d + ': ' + e.message); continue; }
        add(t.speech); add(t.after); add(t.lines);
        if (t.hintSpeech) add(typeof t.hintSpeech === 'function' ? t.hintSpeech() : t.hintSpeech);
        if (t.wrongSay) for (let k = 0; k <= 20; k++) add(t.wrongSay({ k }));
      }
    }
  }
  G.stage.innerHTML = ''; G.answers.innerHTML = '';
  S.name = keepName; S.nameClip = keepClip; G.tips = keepTips; G.correctEl = keepCorrect;
  return { lines: [...out].sort(), errors };
}

init();
