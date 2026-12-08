/* Zauberwelt – neue Bereiche: Silben, Richtungen, Bildergeschichten, Jahreszeiten und Monate */
'use strict';

/* ================= Silben klatschen ================= */
// Wörter mit Silbengrenzen. Lotta spricht jede Silbe einzeln, dazu wird geklatscht.
const SYL_WORDS = [
  'Hund 🐶', 'Maus 🐭', 'Ball ⚽', 'Baum 🌳', 'Fisch 🐟', 'Kuh 🐮', 'Schaf 🐑', 'Hut 🎩', 'Stern ⭐', 'Mond 🌙', 'Haus 🏠', 'Herz ❤️',
  'Bär 🐻', 'Eis 🍦', 'Pilz 🍄', 'Zug 🚂', 'Bus 🚌', 'Fuchs 🦊', 'Wal 🐳', 'Frosch 🐸', 'Brot 🍞', 'Buch 📖', 'Schwein 🐷', 'Pferd 🐴', 'Schuh 👟',
  'Ha-se 🐰', 'Ro-se 🌹', 'Ap-fel 🍎', 'Bir-ne 🍐', 'Kat-ze 🐱', 'En-te 🦆', 'Af-fe 🐒', 'Ti-ger 🐯', 'Son-ne ☀️', 'Blu-me 🌸', 'Kro-ne 👑',
  'Wol-ke ☁️', 'Eu-le 🦉', 'Ein-horn 🦄', 'Dra-che 🐉', 'Ka-mel 🐫', 'Ker-ze 🕯️', 'Lö-we 🦁', 'Glo-cke 🔔', 'Bril-le 👓', 'Tor-te 🎂',
  'Pan-da 🐼', 'Ze-bra 🦓', 'Au-to 🚗', 'Kür-bis 🎃', 'Schnee-mann ⛄', 'Ge-schenk 🎁', 'Bre-zel 🥨', 'Ki-wi 🥝',
  'Ba-na-ne 🍌', 'Te-le-fon ☎️', 'Ka-rot-te 🥕', 'To-ma-te 🍅', 'Schmet-ter-ling 🦋', 'Pa-pa-gei 🦜', 'E-le-fant 🐘', 'Gi-raf-fe 🦒',
  'A-na-nas 🍍', 'Kro-ko-dil 🐊', 'Me-lo-ne 🍉', 'Ra-ke-te 🚀', 'Pin-gu-in 🐧', 'Schild-krö-te 🐢', 'Hub-schrau-ber 🚁', 'Meer-jung-frau 🧜‍♀️',
  'Ro-bo-ter 🤖', 'Fla-min-go 🦩', 'Kän-gu-ru 🦘', 'Gi-tar-re 🎸', 'Erd-bee-re 🍓', 'Re-gen-schirm ☂️', 'Ham-bur-ger 🍔', 'Mo-tor-rad 🏍️',
  'Re-gen-bo-gen 🌈', 'Scho-ko-la-de 🍫', 'Man-da-ri-ne 🍊', 'Ba-de-wan-ne 🛁', 'A-vo-ca-do 🥑', 'Kran-ken-wa-gen 🚑',
].map(s => { const [w, e] = s.split(' '); const syl = w.split('-'); return { w: syl.join(''), syl, n: syl.length, e }; });
const MAL = ['', 'einmal', 'zweimal', 'dreimal', 'viermal', 'fünfmal', 'sechsmal'];
const sylMax = d => d < 2.5 ? 3 : 4;
const sylPool = d => SYL_WORDS.filter(x => x.n <= sylMax(d));
const sylAfter = w => w.n === 1 ? `${w.w} hat nur eine Silbe.` : `${w.w} hat ${NUM[w.n]} Silben.`;

function sylCard(w, chipsVisible) {
  const card = h('div', 'card-big syl-card');
  card.appendChild(h('div', 'pic', w.e));
  const chips = h('div', 'syl-chips' + (chipsVisible ? '' : ' hidden'));
  const els = w.syl.map(s => { const c = h('span', 'syl-chip', esc(s)); chips.appendChild(c); return c; });
  card.appendChild(chips);
  return { card, chips, els };
}
// Lotta sagt die Silben, bei jeder Silbe wird geklatscht und das Silbenkärtchen leuchtet
function clapParts(w, els, gap = 240) {
  const out = [];
  w.syl.forEach((s, i) => {
    out.push({ t: s, el: els && els[i], fn: () => {
      Sfx.clap();
      const c = els && els[i];
      if (c) { c.classList.add('on'); c.parentElement.classList.remove('hidden'); c.animate([{ transform: 'scale(.6)' }, { transform: 'scale(1.25)' }, { transform: 'scale(1)' }], { duration: 300, easing: 'ease-out' }); }
      const hands = $('.clap-hands', G.stage);
      if (hands) hands.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.35) rotate(-8deg)' }, { transform: 'scale(1)' }], { duration: 260 });
    } });
    if (i < w.syl.length - 1) out.push({ pause: gap });
  });
  return out;
}
function clapOpts(n, d, parent) {
  const max = sylMax(d), k = Math.min(nOpts(d), max);
  return numOptions(n, k, 1, max).map(x => G.option(`<span class="claps">${'<i>👏</i>'.repeat(x)}</span><b class="cn">${x}</b>`, x === n, 'clapopt', parent));
}

Object.assign(GEN, {
  // Lotta klatscht vor, das Kind zählt mit
  syl_clap(d) {
    const w = pick(sylPool(d).filter(x => d >= 1.8 || x.n <= 3));
    const { card, els } = sylCard(w, false);
    card.prepend(h('div', 'clap-hands', '👏'));
    G.stage.appendChild(card);
    clapOpts(w.n, d);
    const parts = () => clapParts(w, els);
    return {
      text: 'Wie oft haben wir geklatscht?',
      speech: [...G.tip('sylclap', 'Wir klatschen ein Wort in Silben.'), `${w.w}.`, 'Klatsch mit!', ...parts(), 'Wie oft haben wir geklatscht?'],
      hintSpeech: () => ['Wir klatschen nochmal ganz langsam.', ...clapParts(w, els, 420)],
      after: sylAfter(w),
      lines: [...new Set(SYL_WORDS.flatMap(x => [...x.syl, `${x.w}.`, `${x.w}!`, sylAfter(x)]))],
    };
  },
  // Lotta sagt ein Wort in Silben, das Kind findet das Bild
  syl_join(d) {
    const w = pick(sylPool(d).filter(x => x.n >= 2));
    const k = nOpts(d);
    const same = sylPool(d).filter(x => x !== w && x.syl[0] === w.syl[0]);
    let others = sample(sylPool(d).filter(x => x !== w && x.e !== w.e), k - 1);
    if (d >= 3.5 && same.length) others = [pick(same), ...others].slice(0, k - 1);
    const box = h('div', 'card-big syl-card listen'); box.appendChild(h('div', 'clap-hands', '👂'));
    const chips = h('div', 'syl-chips'); const els = w.syl.map(() => { const c = h('span', 'syl-chip q', '?'); chips.appendChild(c); return c; });
    box.appendChild(chips); G.stage.appendChild(box);
    shuffle([w, ...others]).forEach(x => G.option(x.e, x === w, 'pic'));
    return {
      text: 'Welches Bild ist das?',
      speech: [...G.tip('syljoin', 'Ich sage ein Wort in Stücken.'), 'Hör gut zu!', ...clapParts(w, els, 300), 'Welches Bild ist das?'],
      hintSpeech: () => ['Hör nochmal:', ...clapParts(w, els, 200), 'Sag es schnell hintereinander!'],
      after: `${w.w}!`,
      onRight() { els.forEach((c, i) => { c.textContent = w.syl[i]; c.classList.remove('q'); }); },
    };
  },
  // Das Kind klatscht selbst auf die großen Hände
  syl_tap(d) {
    const w = pick(sylPool(d));
    const { card, chips, els } = sylCard(w, false);
    card.appendChild(h('div', 'word', esc(w.w)));
    G.stage.appendChild(card);
    let k = 0;
    const row = h('div', 'clap-row');
    const btn = h('button', 'opt clapbtn', '👏'); btn.type = 'button';
    const dots = h('div', 'clap-dots');
    const done = h('button', 'opt done', CHECK_SVG); done.type = 'button';
    onTap(btn, () => {
      if (G.busy || k >= 8) return;
      k++; Sfx.clap(); dots.appendChild(h('i', '', '👏'));
      btn.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.15) rotate(-6deg)' }, { transform: 'scale(1)' }], { duration: 220 });
      G.armNudge();
    });
    onTap(done, () => G.answer(k === w.n, done, { keep: true, k }));
    row.append(btn, dots, done); G.answers.appendChild(row);
    const reset = () => { k = 0; dots.innerHTML = ''; };
    const task = {
      text: `Wie viele Silben hat ${w.w}?`,
      speech: [`${w.w}.`, 'Klatsch für jede Silbe einmal!', ...G.tip('syltap', 'Dann tippe auf den grünen Haken.')],
      lines: ['Du hast noch nicht geklatscht.', 'Du hast ganz oft geklatscht.', 'Hör nochmal genau hin:', ...MAL.slice(1).map(m => `Du hast ${m} geklatscht.`)],
      wrongSay: ({ k: kk = k }) => [kk === 0 ? 'Du hast noch nicht geklatscht.' : kk > 6 ? 'Du hast ganz oft geklatscht.' : `Du hast ${MAL[kk]} geklatscht.`, 'Hör nochmal genau hin:', ...clapParts(w, els)],
      hint() { chips.classList.remove('hidden'); els.forEach(c => c.classList.add('on')); },
      hintSpeech: () => ['Jede Silbe bekommt ein Klatschen.', ...clapParts(w, els, 380)],
      async onWrong(info, p) { await p; reset(); },
      after: sylAfter(w),
    };
    return task;
  },
  // Welches Wort hat drei Silben? / Welches Wort ist am längsten?
  syl_find(d) {
    const pool = sylPool(d), k = nOpts(d);
    const longest = d >= 4.8 && Math.random() < .5;
    let items;
    for (let tries = 0; tries < 30; tries++) {
      const counts = sample([1, 2, 3, 4].filter(x => x <= sylMax(d)), Math.min(k, sylMax(d)));
      items = counts.map(c => pick(pool.filter(x => x.n === c)));
      if (items.every(Boolean)) break;
    }
    const target = longest ? items.reduce((a, b) => b.n > a.n ? b : a) : pick(items);
    const row = h('div', 'row-opts'); G.stage.appendChild(row);
    const opts = shuffle(items).map(x => ({ x, el: G.option(x.e, x === target, 'pic xl', row) }));
    const q = longest ? 'Welches Wort ist am längsten?' : `Welches Wort hat ${target.n === 1 ? 'nur eine Silbe' : NUM[target.n] + ' Silben'}?`;
    return {
      text: q,
      speech: [q, ...listSpeech(opts.map(o => ({ w: o.x.w, el: o.el })))],
      hintSpeech: () => ['Wir klatschen alle Wörter.', ...opts.flatMap(o => [{ t: `${o.x.w}:`, el: o.el }, ...clapParts(o.x, null, 160), { pause: 350 }])],
      after: [`${target.w}:`, ...clapParts(target, null, 200)],
      lines: SYL_WORDS.map(x => `${x.w}:`),
    };
  },
});

/* ================= Richtungen: oben, unten, links, rechts ================= */
const POS_ACC = { auf: 'auf den Tisch', unter: 'unter den Tisch', links: 'links neben den Tisch', rechts: 'rechts neben den Tisch' };
const POS_DAT = { auf: 'auf dem Tisch', unter: 'unter dem Tisch', links: 'links neben dem Tisch', rechts: 'rechts neben dem Tisch' };
const POS_XY = { auf: [50, 44], unter: [50, 91], links: [13, 91], rechts: [87, 91] };
const POS_HINT = { auf: 'Auf dem Tisch ist oben drauf.', unter: 'Unter dem Tisch ist ganz unten, zwischen den Tischbeinen.', links: 'Links ist auf dieser Seite.', rechts: 'Rechts ist auf dieser Seite.' };
const TABLE_SVG = '<svg class="table" viewBox="0 0 200 100" preserveAspectRatio="none" aria-hidden="true"><rect x="0" y="0" width="200" height="11" rx="4" fill="#c0844a"/><rect x="0" y="8" width="200" height="4" fill="#9a6232"/><rect x="14" y="11" width="11" height="89" rx="3" fill="#9a6232"/><rect x="175" y="11" width="11" height="89" rx="3" fill="#9a6232"/></svg>';
const PLACE_ITEMS = [
  { e: '🧸', n: 'Teddy', g: 'm' }, { e: '⚽', n: 'Ball', g: 'm' }, { e: '🍎', n: 'Apfel', g: 'm' }, { e: '🎁', n: 'Geschenk', g: 'n' },
  { e: '📖', n: 'Buch', g: 'n' }, { e: '🌷', n: 'Blume', g: 'f' }, { e: '👟', n: 'Schuh', g: 'm' }, { e: '🎈', n: 'Luftballon', g: 'm' },
];
const ACC_ART = { m: 'den', f: 'die', n: 'das' };
const ROOM_ANIMALS = [
  { e: '🐶', nom: 'der Hund', dat: 'dem Hund' }, { e: '🐱', nom: 'die Katze', dat: 'der Katze' }, { e: '🐰', nom: 'der Hase', dat: 'dem Hasen' },
  { e: '🐻', nom: 'der Bär', dat: 'dem Bären' }, { e: '🐸', nom: 'der Frosch', dat: 'dem Frosch' }, { e: '🐷', nom: 'das Schwein', dat: 'dem Schwein' },
  { e: '🐮', nom: 'die Kuh', dat: 'der Kuh' }, { e: '🦊', nom: 'der Fuchs', dat: 'dem Fuchs' }, { e: '🐼', nom: 'der Panda', dat: 'dem Panda' },
  { e: '🐥', nom: 'das Küken', dat: 'dem Küken' }, { e: '🦄', nom: 'das Einhorn', dat: 'dem Einhorn' }, { e: '🐭', nom: 'die Maus', dat: 'der Maus' },
];
function roomScene() {
  const room = h('div', 'room');
  room.appendChild(h('div', 'room-floor'));
  room.insertAdjacentHTML('beforeend', TABLE_SVG);
  G.stage.appendChild(room);
  return room;
}
function placeAt(el, p, room) { const [x, y] = POS_XY[p]; el.style.left = x + '%'; el.style.top = y + '%'; room.appendChild(el); return el; }
function sideHint(room, side) {
  $$('.side-hint', room).forEach(e => e.remove());
  const e = h('div', 'side-hint ' + side, side === 'links' ? '⬅' : side === 'rechts' ? '➡' : side === 'auf' ? '⬆' : '⬇');
  room.appendChild(e);
}
const placeText = (it, p) => `Leg ${ACC_ART[it.g]} ${it.n} ${POS_ACC[p]}!`;

Object.assign(GEN, {
  // Wer ist unter dem Tisch? (Tiere an verschiedenen Plätzen)
  pos_who(d) {
    if (d >= 3 && Math.random() < .55) return GEN.pos_row(d);
    const ps = d < 2 ? ['auf', 'unter'] : shuffle(['auf', 'unter', 'links', 'rechts']);
    const an = sample(ROOM_ANIMALS, ps.length), p = pick(ps), room = roomScene();
    let target;
    ps.forEach((q, i) => { const b = G.option(an[i].e, q === p, 'scene-item', room); placeAt(b, q, room); if (q === p) target = an[i]; });
    const q = `Wer ist ${POS_DAT[p]}?`;
    return {
      text: q, speech: [q],
      hint() { sideHint(room, p); },
      hintSpeech: [POS_HINT[p]],
      after: `${cap(target.nom)} ist ${POS_DAT[p]}.`,
      lines: [...Object.values(POS_HINT), ...ROOM_ANIMALS.flatMap(a => Object.keys(POS_DAT).map(k => `${cap(a.nom)} ist ${POS_DAT[k]}.`))],
    };
  },
  // Tiere in einer Reihe: ganz links, ganz rechts, zwischen, links neben
  pos_row(d) {
    const n = d < 4 ? 3 : d < 5 ? 4 : 5, row = sample(ROOM_ANIMALS, n);
    const strip = h('div', 'pos-row'); G.stage.appendChild(strip);
    const kinds = ['ganzlinks', 'ganzrechts', 'zwischen'].concat(d >= 4 ? ['linksneben', 'rechtsneben', 'linksneben', 'rechtsneben'] : []);
    const kind = pick(kinds);
    let ti, q, after, side;
    if (kind === 'ganzlinks') { ti = 0; q = 'Wer ist ganz links?'; side = 'links'; }
    else if (kind === 'ganzrechts') { ti = n - 1; q = 'Wer ist ganz rechts?'; side = 'rechts'; }
    else if (kind === 'zwischen') { ti = rand(1, n - 2); q = `Wer ist zwischen ${row[ti - 1].dat} und ${row[ti + 1].dat}?`; side = ''; }
    else if (kind === 'linksneben') { ti = rand(0, n - 2); q = `Wer ist links neben ${row[ti + 1].dat}?`; side = 'links'; }
    else { ti = rand(1, n - 1); q = `Wer ist rechts neben ${row[ti - 1].dat}?`; side = 'rechts'; }
    const els = row.map((a, i) => G.option(a.e, i === ti, 'pic row-item', strip));
    const nom = cap(row[ti].nom);
    if (kind === 'ganzlinks') after = `${nom} ist ganz links.`;
    else if (kind === 'ganzrechts') after = `${nom} ist ganz rechts.`;
    else if (kind === 'zwischen') after = `${nom} ist in der Mitte.`;
    else after = `${nom} ist ${side} daneben.`;
    // „zwischen“ wird aus Teilen gesprochen, dabei leuchten die beiden Tiere auf
    const speech = kind === 'zwischen' ? ['Wer ist zwischen', { t: row[ti - 1].dat, el: els[ti - 1] }, { t: `und ${row[ti + 1].dat}?`, el: els[ti + 1] }] : [q];
    return {
      text: q, speech,
      lines: ['Wer ist zwischen', ...ROOM_ANIMALS.flatMap(a => [a.dat, `und ${a.dat}?`, `Wer ist links neben ${a.dat}?`, `Wer ist rechts neben ${a.dat}?`,
        ...['ganz links', 'ganz rechts', 'in der Mitte', 'links daneben', 'rechts daneben'].map(x => `${cap(a.nom)} ist ${x}.`)])],
      hint() { if (side) sideHint(strip, side); else { els[ti - 1].classList.add('hint'); els[ti + 1].classList.add('hint'); } },
      hintSpeech: side ? [POS_HINT[side]] : ['Zwischen heißt: genau in der Mitte von den beiden.'],
      onRight() { $$('.hint', strip).forEach(e => e.classList.remove('hint')); },
      after,
    };
  },
  // Leg den Teddy unter den Tisch! (ab Stufe 4: zwei Aufträge auf einmal)
  pos_place(d) {
    const ps = d < 2 ? ['auf', 'unter'] : ['auf', 'unter', 'links', 'rechts'];
    const steps = d >= 4 ? 2 : 1;
    const its = sample(PLACE_ITEMS, steps), goals = sample(ps, steps);
    const room = roomScene();
    const slots = {};
    ps.forEach(p => { const s = h('button', 'slot'); s.type = 'button'; slots[p] = placeAt(s, p, room); onTap(s, () => tapSlot(p)); });
    const tray = h('div', 'tray'); G.answers.appendChild(tray);
    let cur = 0;
    const showTray = () => { tray.innerHTML = ''; its.slice(cur).forEach((it, i) => tray.appendChild(h('span', 'tray-item' + (i ? ' later' : ''), it.e))); G.correctEl = slots[goals[cur]]; };
    showTray();
    const first = steps === 2 ? ['Hör gut zu: zwei Sachen!', placeText(its[0], goals[0]), 'Und dann:', placeText(its[1], goals[1])] : [placeText(its[0], goals[0])];
    function tapSlot(p) {
      if (G.busy || !G.active || slots[p].classList.contains('full')) return;
      G.armNudge();
      if (p !== goals[cur]) { G.answer(false, slots[p], { keep: true, at: p }); return; }
      const it = its[cur], src = $('.tray-item', tray), s = slots[p];
      s.classList.add('full'); s.classList.remove('hint'); s.textContent = it.e;
      if (src) {
        const a = src.getBoundingClientRect(), b = s.getBoundingClientRect();
        s.animate([{ transform: `translate(${(a.left - b.left).toFixed(0)}px, ${(a.top - b.top).toFixed(0)}px) scale(1.1)` }, { transform: 'none' }], { duration: 450, easing: 'cubic-bezier(.3,1.3,.5,1)' });
      }
      Sfx.pop(); $$('.side-hint', room).forEach(e => e.remove());
      cur++;
      if (cur >= steps) { tray.innerHTML = ''; setTimeout(() => G.answer(true, s), 380); }
      else { showTray(); task.speech = [placeText(its[cur], goals[cur])]; Speech.say(['Super!', ...task.speech]); }
    }
    const task = {
      text: steps === 2 ? 'Hör gut zu: zwei Sachen!' : placeText(its[0], goals[0]),
      speech: first,
      wrongSay: ({ at }) => [...(at ? [`Das ist ${POS_DAT[at]}.`] : []), placeText(its[Math.min(cur, steps - 1)], goals[Math.min(cur, steps - 1)])],
      hint() { const g = goals[cur]; slots[g].classList.add('hint'); sideHint(room, g); },
      hintSpeech: () => [`Hier ist der Platz ${POS_DAT[goals[Math.min(cur, steps - 1)]]}.`],
      after: steps === 2 ? 'Alles ist an seinem Platz!' : `${cap(ART[its[0].g])} ${its[0].n} ist jetzt ${POS_DAT[goals[0]]}.`,
      lines: ['Super!', 'Und dann:', ...Object.keys(POS_DAT).flatMap(p => [`Das ist ${POS_DAT[p]}.`, `Hier ist der Platz ${POS_DAT[p]}.`, ...PLACE_ITEMS.map(it => placeText(it, p)), ...PLACE_ITEMS.map(it => `${cap(ART[it.g])} ${it.n} ist jetzt ${POS_DAT[p]}.`)])],
    };
    return task;
  },
  // Wohin ist der Ball gerollt? (Bewegung beobachten)
  pos_move(d) {
    const four = d >= 4;
    const dirs = four ? ['oben', 'unten', 'links', 'rechts'] : ['links', 'rechts'];
    const dir = pick(dirs);
    const obj = four ? pick([{ e: '⚽', nom: 'der Ball', v: 'geflogen' }, { e: '🛸', nom: 'das Ufo', v: 'geflogen' }, { e: '🎈', nom: 'der Luftballon', v: 'geflogen' }])
      : pick([{ e: '⚽', nom: 'der Ball', v: 'gerollt' }, { e: '🛸', nom: 'das Ufo', v: 'geflogen' }, { e: '🎈', nom: 'der Luftballon', v: 'geflogen' }]);
    const area = h('div', 'move-area'), start = h('div', 'move-start'), o = h('div', 'move-obj', obj.e);
    area.append(start, o); G.stage.appendChild(area);
    const ARROW = { links: 'M70 50H30M44 34 28 50l16 16', rechts: 'M30 50h40M56 34l16 16-16 16', oben: 'M50 70V30M34 44l16-16 16 16', unten: 'M50 30v40M34 56l16 16 16-16' };
    const opts = dirs.map(x => ({ x, el: G.option(`<svg viewBox="0 0 100 100" aria-hidden="true"><path d="${ARROW[x]}" fill="none" stroke="currentColor" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/></svg>`, x === dir, 'arrow') }));
    opts.forEach(op => op.el.disabled = true);
    const q = `Wohin ist ${obj.nom} ${obj.v}?`;
    const optSpeech = () => opts.map((op, i) => ({ t: i === opts.length - 1 ? `oder nach ${op.x}?` : `Nach ${op.x},`, el: op.el }));
    const V = { links: [-1, 0], rechts: [1, 0], oben: [0, -1], unten: [0, 1] }[dir];
    async function run(slow) {
      task.locked = true;
      o.getAnimations().forEach(a => a.cancel());
      const an = o.animate([
        { transform: 'translate(-50%,-50%)' },
        { transform: `translate(calc(-50% + ${V[0] * 9}vmin), calc(-50% + ${V[1] * 5}vmin)) rotate(${V[0] * 140}deg)`, offset: .3 },
        { transform: `translate(calc(-50% + ${V[0] * 30}vmin), calc(-50% + ${V[1] * 13}vmin)) rotate(${V[0] * 480}deg)` },
      ], { duration: slow ? 2300 : 1400, easing: 'ease-out', fill: 'forwards' });
      Sfx.whoosh();
      await an.finished.catch(() => {});
      task.locked = false;
      if (first) { first = false; opts.forEach(op => op.el.disabled = false); }
    }
    let first = true;
    const task = {
      text: q, speech: [q, ...optSpeech()], locked: true,
      lines: ['Schau genau hin!', ...['links', 'rechts', 'oben', 'unten'].flatMap(x => [`Nach ${x},`, `oder nach ${x}?`])],
      async start(intro) {
        await Speech.say([...intro, 'Schau genau hin!']);
        if (!still(task)) return;
        await run(false);
        if (still(task)) Speech.say(task.speech);
      },
      repeat() { run(false).then(() => still(task) && Speech.say(task.speech)); },
      hint() { run(true); },
      hintSpeech: ['Schau genau hin!'],
      after: `${cap(obj.nom)} ist nach ${dir} ${obj.v}.`,
    };
    return task;
  },
  // 3 × 3 Felder: Was ist oben links?
  pos_grid(d) {
    const n = d < 4 ? 2 : 3;
    const ITEMS = [['🍎', 'der Apfel'], ['🐟', 'der Fisch'], ['⭐', 'der Stern'], ['🌙', 'der Mond'], ['🚗', 'das Auto'], ['🎈', 'der Luftballon'], ['🌸', 'die Blume'],
      ['🐞', 'der Marienkäfer'], ['🍓', 'die Erdbeere'], ['🦋', 'der Schmetterling'], ['🐢', 'die Schildkröte'], ['🧸', 'der Teddy'], ['🎁', 'das Geschenk'], ['🍌', 'die Banane'], ['⚽', 'der Ball']];
    const items = sample(ITEMS, n * n);
    const ROW = n === 2 ? ['oben', 'unten'] : ['oben', 'in der Mitte', 'unten'];
    const COL = n === 2 ? ['links', 'rechts'] : ['links', 'in der Mitte', 'rechts'];
    const name = (r, c) => n === 3 && r === 1 && c === 1 ? 'genau in der Mitte' : n === 3 && r === 1 ? `in der Mitte ${COL[c]}` : `${ROW[r]} ${COL[c]}`;
    const t = rand(0, n * n - 1), tr = Math.floor(t / n), tc = t % n;
    const grid = h('div', 'pgrid n' + n); G.stage.appendChild(grid);
    const cells = items.map((it, i) => G.option(it[0], i === t, 'pic gcell', grid));
    const q = `Was ist ${name(tr, tc)}?`;
    const rowHint = ['Oben ist diese Reihe.', 'Das ist die mittlere Reihe.', 'Unten ist diese Reihe.'][n === 2 && tr === 1 ? 2 : tr];
    const colHint = ['Links ist diese Seite.', 'Das ist die Mitte.', 'Rechts ist diese Seite.'][n === 2 && tc === 1 ? 2 : tc];
    const mark = (f) => () => { cells.forEach((c, i) => c.classList.toggle('lane', f(Math.floor(i / n), i % n))); };
    const all = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) all.push(`Was ist ${r === 1 && c === 1 ? 'genau in der Mitte' : r === 1 ? 'in der Mitte ' + ['links', '', 'rechts'][c] : ['oben', '', 'unten'][r] + ' ' + ['links', 'in der Mitte', 'rechts'][c]}?`);
    return {
      text: q, speech: [q],
      hintSpeech: [{ t: rowHint, fn: mark((r) => r === tr) }, { pause: 500 }, { t: colHint, fn: mark((r, c) => c === tc) }, { pause: 400 }, { fn: mark((r, c) => r === tr && c === tc) }],
      onRight() { cells.forEach(c => c.classList.remove('lane')); },
      after: `${cap(items[t][1])} ist ${name(tr, tc)}.`,
      lines: ['Oben ist diese Reihe.', 'Das ist die mittlere Reihe.', 'Unten ist diese Reihe.', 'Links ist diese Seite.', 'Das ist die Mitte.', 'Rechts ist diese Seite.', ...all.filter(x => !/  /.test(x))],
    };
  },
});

/* ================= Bildergeschichten ================= */
const STORIES = [
  [['🥚', 'Zuerst ist da ein Ei.'], ['🐣', 'Dann schlüpft ein Küken.'], ['🐥', 'Das Küken wird größer.'], ['🐔', 'Am Ende ist es ein Huhn.']],
  [['🥚', 'Zuerst ist da ein winziges Ei.'], ['🐛', 'Eine Raupe schlüpft und frisst viele Blätter.'], ['🦋', 'Aus der Raupe wird ein Schmetterling.']],
  [['🌱', 'Zuerst wächst ein kleiner Keim.'], ['🌿', 'Die Pflanze wird größer.'], ['🌷', 'Dann blüht eine Blume.']],
  [['❄️', 'Zuerst schneit es.'], ['⛄', 'Dann bauen wir einen Schneemann.'], ['☀️', 'Die Sonne scheint warm.'], ['💧', 'Der Schneemann schmilzt.']],
  [['🌅', 'Am Morgen geht die Sonne auf.'], ['☀️', 'Am Mittag steht die Sonne hoch am Himmel.'], ['🌇', 'Am Abend geht die Sonne unter.'], ['🌙', 'In der Nacht scheint der Mond.']],
  [['👶', 'Zuerst ist man ein Baby.'], ['🧒', 'Dann ist man ein Kind.'], ['🧑', 'Dann ist man erwachsen.'], ['👵', 'Und später ist man alt.']],
  [['🥚', 'Wir holen Eier, Mehl und Zucker.'], ['🥣', 'Wir rühren den Teig.'], ['🎂', 'Der Kuchen ist gebacken.'], ['🍰', 'Jeder bekommt ein Stück.']],
  [['☁️', 'Dunkle Wolken ziehen auf.'], ['🌧️', 'Es regnet.'], ['🌈', 'Die Sonne kommt, und ein Regenbogen leuchtet.']],
  [['🖍️', 'Ich male ein Bild.'], ['✉️', 'Ich stecke es in einen Umschlag.'], ['📮', 'Ich werfe den Brief ein.'], ['📬', 'Oma bekommt den Brief.']],
  [['🛁', 'Wir baden.'], ['🦷', 'Wir putzen die Zähne.'], ['📖', 'Wir lesen eine Geschichte.'], ['😴', 'Gute Nacht! Wir schlafen.']],
  [['⏰', 'Der Wecker klingelt.'], ['👕', 'Wir ziehen uns an.'], ['🥣', 'Wir frühstücken.'], ['🎒', 'Wir gehen in den Kindergarten.']],
  [['🌸', 'Im Frühling blüht der Apfelbaum.'], ['🍏', 'Ein kleiner grüner Apfel wächst.'], ['🍎', 'Der Apfel wird rot und reif.'], ['🥧', 'Wir backen einen Apfelkuchen.']],
  [['🌲', 'Wir sammeln Holz im Wald.'], ['🔥', 'Das Feuer brennt.'], ['🌭', 'Wir grillen Würstchen.']],
];
// Bilder aus anderen Geschichten, die in dieser nicht vorkommen
const otherSteps = (st, k) => {
  const seen = new Set(st.map(([e]) => e));
  return sample(STORIES.filter(x => x !== st).flat().filter(([e]) => !seen.has(e) && seen.add(e)), k);
};
function storyCard(e, cls = '') { return h('div', 'story-card ' + cls, e); }

Object.assign(GEN, {
  // Was passiert als Nächstes?
  story_next(d) {
    const st = pick(STORIES), m = rand(1, st.length - 1), next = st[m];
    const row = h('div', 'story-row'); G.stage.appendChild(row);
    const shown = st.slice(0, m).map(([e]) => { const c = storyCard(e); row.appendChild(c); row.appendChild(h('span', 'story-arrow', '➜')); return c; });
    const slot = storyCard('?', 'slot'); row.appendChild(slot);
    const k = nOpts(d);
    let wrong = otherSteps(st, k - 1);
    if (d >= 2.5 && m + 1 < st.length) wrong = [st[m + 1], ...wrong].slice(0, k - 1);
    shuffle([next, ...wrong]).forEach(x => G.option(x[0], x === next, 'pic'));
    return {
      text: 'Was passiert als Nächstes?',
      speech: [...st.slice(0, m).map(([, t], i) => ({ t, el: shown[i] })), 'Was passiert als Nächstes?'],
      after: next[1],
      onRight() { slot.textContent = next[0]; slot.classList.remove('slot'); slot.animate([{ transform: 'scale(.4)' }, { transform: 'scale(1)' }], { duration: 320, easing: 'cubic-bezier(.2,1.5,.4,1)' }); },
      lines: STORIES.flat().map(x => x[1]),
    };
  },
  // Bilder in die richtige Reihenfolge legen
  story_order(d) {
    const nC = d < 4 ? 3 : 4;
    const st0 = pick(STORIES.filter(x => x.length >= nC));
    const off = rand(0, st0.length - nC), st = st0.slice(off, off + nC);
    const pre = d < 2.5 ? 1 : 0, extra = d >= 5 ? otherSteps(st0, 1) : [];
    const slotsRow = h('div', 'story-row'), pile = h('div', 'story-pile');
    G.stage.append(slotsRow, pile);
    const slots = st.map((_, i) => { const s = storyCard(String(i + 1), 'slot'); slotsRow.appendChild(s); if (i < nC - 1) slotsRow.appendChild(h('span', 'story-arrow', '➜')); return s; });
    let pos = 0;
    const fill = (i) => { slots[i].textContent = st[i][0]; slots[i].classList.remove('slot'); slots[i].classList.add('placed'); };
    for (; pos < pre; pos++) fill(pos);
    const cards = shuffle([...st.slice(pre), ...extra]).map(step => {
      const b = h('button', 'opt pic story-pick', step[0]); b.type = 'button'; b._step = step;
      onTap(b, () => tapCard(b)); pile.appendChild(b); return b;
    });
    const expected = () => cards.find(c => c._step === st[pos]);
    G.correctEl = expected();
    function tapCard(b) {
      if (G.busy || !G.active || b.disabled) return;
      G.armNudge();
      if (b._step !== st[pos]) { G.answer(false, b, { keep: true, odd: !st.includes(b._step) }); return; }
      const a = b.getBoundingClientRect(), i = pos;
      fill(i); b.disabled = true; b.classList.add('gone'); b.classList.remove('hint');
      const r = slots[i].getBoundingClientRect();
      slots[i].animate([{ transform: `translate(${(a.left - r.left).toFixed(0)}px, ${(a.top - r.top).toFixed(0)}px)` }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.3,1.2,.5,1)' });
      Sfx.pop();
      pos++;
      if (pos >= nC) { setTimeout(() => G.answer(true, slots[nC - 1]), 300); return; }
      G.correctEl = expected();
      Speech.say({ t: st[i][1], el: slots[i] });
    }
    const q = pre ? 'Der Anfang ist schon da. Was passiert dann?' : 'Was passiert zuerst? Leg die Bilder der Reihe nach.';
    return {
      text: pre ? 'Was passiert dann?' : 'Was passiert zuerst?',
      speech: [q, ...G.tip('story', 'Tippe die Bilder der Reihe nach an.')],
      wrongSay: ({ odd }) => [odd ? 'Das gehört nicht zu dieser Geschichte.' : pos === 0 ? 'Überleg mal: Was passiert ganz am Anfang?' : 'Hm, passiert das wirklich jetzt schon?'],
      hintSpeech: () => [{ t: st[pos][1], el: expected() }],
      after: [st[nC - 1][1], 'Die Geschichte stimmt!'],
      lines: ['Das gehört nicht zu dieser Geschichte.', 'Überleg mal: Was passiert ganz am Anfang?', 'Hm, passiert das wirklich jetzt schon?'],
    };
  },
});

/* ================= Jahreszeiten und Monate ================= */
function seasonOpt(sn, ok, parent) {
  return G.option(`<span class="se">${sn.e}</span><span class="sl">${sn.n}</span>`, ok, 'season s-' + sn.id, parent);
}
function seasonOptions(target, k, parent) {
  const others = sample(SEASONS.filter(x => x !== target), k - 1);
  // in der richtigen Reihenfolge anzeigen, so lernt das Kind sie gleich mit
  return SEASONS.filter(x => x === target || others.includes(x)).map(x => ({ x, el: seasonOpt(x, x === target, parent) }));
}
const seasonList = opts => opts.map((o, i) => ({ t: i === opts.length - 1 ? `oder ${o.x.n}?` : `${o.x.n},`, el: o.el }));
function monthWheel(onlyTarget, markIdx) {
  const wheel = h('div', 'mwheel');
  const els = MONTHS.map((m, i) => {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2 + Math.PI / 12;
    const el = G.option(`<span class="me">${m.e}</span><span class="ml">${m.n}</span>`, i === onlyTarget, 'month s-' + m.s, wheel);
    el.style.left = (50 + Math.cos(a) * 41).toFixed(1) + '%'; el.style.top = (50 + Math.sin(a) * 41).toFixed(1) + '%';
    if (i === markIdx) el.classList.add('mark');
    return el;
  });
  wheel.appendChild(h('div', 'mwheel-mid', '🗓️'));
  G.stage.appendChild(wheel);
  return els;
}

Object.assign(GEN, {
  // Welche Jahreszeit ist das?
  season_which(d) {
    const sn = pick(SEASONS), its = sample(sn.items, 3);
    const card = h('div', 'card-big season-card s-' + sn.id); card.appendChild(h('div', 'pic trio', its.map(x => x[0]).join('')));
    G.stage.appendChild(card);
    const opts = seasonOptions(sn, d < 2 ? 3 : 4);
    return {
      text: 'Welche Jahreszeit ist das?',
      speech: ['Welche Jahreszeit ist das?', ...seasonList(opts)],
      after: sn.fact,
      lines: SEASONS.flatMap(x => [x.fact, `${x.n},`, `oder ${x.n}?`, `${x.n}.`]),
    };
  },
  // Was passt zum Winter?
  season_item(d) {
    const sn = pick(SEASONS), k = nOpts(d);
    const right = pick(sn.items);
    const wrong = sample(SEASONS.filter(x => x !== sn).map(x => pick(x.items)), k - 1);
    const row = h('div', 'row-opts'); G.stage.appendChild(row);
    const big = h('div', 'season-badge s-' + sn.id, `<span class="se">${sn.e}</span><span class="sl">${sn.n}</span>`); G.stage.prepend(big);
    const opts = shuffle([right, ...wrong]).map(x => ({ w: x[1], el: G.option(x[0], x === right, 'pic xl', row) }));
    const q = `Was passt zum ${sn.n}?`;
    return {
      text: q, speech: [q, ...listSpeech(opts)],
      after: sn.fact,
      lines: SEASONS.flatMap(x => x.items.flatMap(([, w]) => [`${w},`, `oder ${w}?`])),
    };
  },
  // Reihenfolge der Jahreszeiten
  season_next(d) {
    const i = rand(0, 3), sn = SEASONS[i], nx = SEASONS[(i + 1) % 4];
    const showCycle = d < 3.5;
    const row = h('div', 'story-row'); G.stage.appendChild(row);
    let speech;
    if (showCycle) {
      // vier Jahreszeiten im Kreis, eine fehlt
      const miss = (i + 1) % 4, cells = [];
      for (let k = 0; k < 4; k++) {
        const x = SEASONS[k], c = h('div', 'story-card' + (k === miss ? ' slot' : ' s-' + x.id), k === miss ? '?' : x.e);
        row.appendChild(c); if (k < 3) row.appendChild(h('span', 'story-arrow', '➜')); cells.push(c);
      }
      row.appendChild(h('span', 'story-arrow', '↩'));
      speech = [...SEASONS.map((x, k) => k === miss ? { pause: 900, el: cells[k] } : { t: k === 3 ? `${x.n}.` : `${x.n},`, el: cells[k] }), 'Welche Jahreszeit fehlt?'];
    } else {
      row.appendChild(storyCard(sn.e, 's-' + sn.id)); row.appendChild(h('span', 'story-arrow', '➜')); row.appendChild(storyCard('?', 'slot'));
      speech = [`Was kommt nach dem ${sn.n}?`];
    }
    const opts = seasonOptions(nx, d < 2.4 ? 3 : 4);
    return {
      text: showCycle ? 'Welche Jahreszeit fehlt?' : `Was kommt nach dem ${sn.n}?`,
      speech: [...speech, ...seasonList(opts)],
      hintSpeech: ['Die Jahreszeiten kommen immer im Kreis: Frühling, Sommer, Herbst und Winter. Dann wieder Frühling.'],
      after: `Nach dem ${sn.n} kommt der ${nx.n}.`,
      onRight() { const s = $('.slot', row); if (s) { s.textContent = nx.e; s.classList.remove('slot'); } },
      lines: SEASONS.map((x, k) => `Nach dem ${x.n} kommt der ${SEASONS[(k + 1) % 4].n}.`),
    };
  },
  // Monate mitsprechen: Januar, Februar, März … und dann?
  month_song(d) {
    const t = d < 3 ? rand(2, 6) : rand(3, 11);
    const els = monthWheel(t);
    return {
      text: 'Welcher Monat kommt dann?',
      speech: [...G.tip('months', 'Ein Jahr hat zwölf Monate. Hör mal:'), ...MONTHS.slice(0, t).map((m, i) => ({ t: `${m.n},`, el: els[i] })), 'Und dann?'],
      hintSpeech: () => [{ t: `Welcher Monat kommt nach dem ${MONTHS[t - 1].n}?`, el: els[t - 1] }],
      after: `Nach dem ${MONTHS[t - 1].n} kommt der ${MONTHS[t].n}.`,
      lines: MONTHS.flatMap((m, i) => [`${m.n},`, `Nach dem ${m.n} kommt der ${MONTHS[(i + 1) % 12].n}.`, `Vor dem ${m.n} kommt der ${MONTHS[(i + 11) % 12].n}.`, `${m.n}.`]),
    };
  },
  // Welcher Monat kommt nach dem Oktober? (ab Stufe 5 auch: vor dem …)
  month_next(d) {
    const before = d >= 5 && Math.random() < .45;
    const f = rand(0, 11), t = before ? (f + 11) % 12 : (f + 1) % 12;
    const els = monthWheel(t, d < 4.5 ? f : -1);
    const q = before ? `Welcher Monat kommt vor dem ${MONTHS[f].n}?` : `Welcher Monat kommt nach dem ${MONTHS[f].n}?`;
    return {
      text: q, speech: [q],
      hint() { els[f].classList.add('mark'); },
      hintSpeech: before ? ['Geh im Kreis einen Schritt zurück.'] : ['Geh im Kreis einen Schritt weiter.'],
      after: before ? `Vor dem ${MONTHS[f].n} kommt der ${MONTHS[t].n}.` : `Nach dem ${MONTHS[f].n} kommt der ${MONTHS[t].n}.`,
      lines: MONTHS.flatMap(m => [`Welcher Monat kommt vor dem ${m.n}?`, `Welcher Monat kommt nach dem ${m.n}?`]),
    };
  },
  // Welche Jahreszeit ist im Dezember?
  month_season(d) {
    const mi = rand(0, 11), m = MONTHS[mi], sn = SEASON_BY_ID[m.s];
    const card = h('div', 'card-big month-card s-' + m.s); card.appendChild(h('div', 'pic', m.e)); card.appendChild(h('div', 'word', m.n));
    G.stage.appendChild(card);
    const opts = seasonOptions(sn, 4);
    const q = `Welche Jahreszeit ist im ${m.n}?`;
    return {
      text: q, speech: [q, ...seasonList(opts)],
      after: `Im ${m.n} ist ${sn.n}.`,
      lines: MONTHS.flatMap(x => [`Welche Jahreszeit ist im ${x.n}?`, `Im ${x.n} ist ${SEASON_BY_ID[x.s].n}.`]),
    };
  },
  // Wie viele Monate hat ein Jahr?
  year_facts(d) {
    const F = [
      { q: 'Wie viele Jahreszeiten gibt es?', n: 4, a: 'Es gibt vier Jahreszeiten: Frühling, Sommer, Herbst und Winter.', show: SEASONS.map(x => x.e) },
      { q: 'Wie viele Monate hat ein Jahr?', n: 12, a: 'Ein Jahr hat zwölf Monate.', show: MONTHS.map(x => x.e) },
      { q: 'Wie viele Tage hat eine Woche?', n: 7, a: 'Eine Woche hat sieben Tage: Montag, Dienstag, Mittwoch, Donnerstag, Freitag, Samstag und Sonntag.', show: ['🎒', '🎒', '🎒', '🎒', '🎒', '🏡', '🏡'] },
    ];
    const f = pick(F);
    if (d < 4.5) { const ctr = makeCounter(), fld = h('div', 'fact-row' + (f.n > 7 ? ' many' : '')); f.show.forEach(e => { const o = h('span', 'obj', e); onTap(o, () => ctr.tap(o)); fld.appendChild(o); }); G.stage.appendChild(fld); }
    numOptions(f.n, nOpts(d), 2, 14).forEach(k => G.option(String(k), k === f.n, 'num'));
    return {
      text: f.q, speech: [f.q, ...(d < 4.5 ? G.tip('yearcount', 'Du kannst sie zählen.') : [])],
      after: f.a,
      lines: F.flatMap(x => [x.q, x.a]),
    };
  },
});

/* ================= Aufgabenmischung der neuen Bereiche ================= */
Object.assign(TYPES, {
  silben: [
    { syl_clap: 4, syl_join: 1 },
    { syl_clap: 3, syl_join: 2, syl_tap: 1 },
    { syl_clap: 1, syl_join: 2, syl_tap: 3, syl_find: 1 },
    { syl_join: 2, syl_tap: 3, syl_find: 2 },
    { syl_join: 2, syl_tap: 2, syl_find: 3 },
  ],
  raum: [
    { pos_place: 3, pos_who: 3 },
    { pos_place: 3, pos_who: 3, pos_move: 2 },
    { pos_place: 2, pos_who: 3, pos_move: 2, pos_grid: 2 },
    { pos_place: 3, pos_who: 3, pos_move: 1, pos_grid: 3 },
    { pos_place: 3, pos_who: 3, pos_move: 1, pos_grid: 3 },
  ],
  geschichten: [
    { story_next: 4, story_order: 1 },
    { story_next: 2, story_order: 3 },
    { story_next: 1, story_order: 4 },
    { story_next: 1, story_order: 4 },
    { story_next: 1, story_order: 4 },
  ],
  zeit: [
    { season_which: 3, season_item: 3 },
    { season_which: 2, season_item: 2, season_next: 2, month_song: 2 },
    { season_which: 1, season_item: 2, season_next: 2, month_song: 2, month_next: 1, year_facts: 1 },
    { season_item: 1, season_next: 1, month_song: 1, month_next: 3, month_season: 2, year_facts: 1 },
    { season_next: 1, month_next: 3, month_season: 3, year_facts: 1 },
  ],
});
