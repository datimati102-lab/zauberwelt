/* Zauberwelt – Aufgaben: Schwierigkeit und alle Aufgabentypen */
'use strict';

/* ================= Schwierigkeit ================= */
// Jeder Bereich hat einen Wert zwischen 1 und 5,99 (die ganze Zahl ist die „Stufe“).
// Innerhalb einer Runde mit 7 Sternen wird jede Aufgabe ein Stück schwerer als die vorige.
const RAMP = [-0.45, -0.3, -0.15, 0, 0.15, 0.3, 0.45];
const SKILL_MAX = 5.99;
const band = d => clamp(Math.floor(d), 1, 5);
const nOpts = d => d < 2.4 ? 3 : 4;
// Schwierigkeit einer Aufgabe: Grundwert + Steigerung in der Runde + Schwung aus den Antworten dieser Runde.
// Bei fester Stufe (Elternbereich) bleibt sie in dieser Stufe.
function taskD(a, idx) {
  const r = RAMP[clamp(idx, 0, RAMP.length - 1)];
  if (!S.auto[a]) { const lv = clamp(Math.round(S.fixed[a]) || 2, 1, 5); return clamp(lv + .5 + r, lv, Math.min(SKILL_MAX, lv + .99)); }
  return clamp(S.skill[a] + r + ((G.boost && G.boost[a]) || 0), 1, SKILL_MAX);
}
// Lernen: auf Anhieb richtig → schwerer (mehrmals hintereinander richtig → deutlich schwerer), Fehler oder Hilfe → leichter
function record(a, tries) {
  const st = S.stats[a]; st.n++; if (tries === 0) st.first++;
  if (S.auto[a]) {
    const old = S.skill[a], delta = tries === 0 ? 0.15 : tries === 1 ? -0.05 : -0.2;
    S.skill[a] = Math.round(clamp(old + delta, 1, SKILL_MAX) * 100) / 100;
    if (Math.floor(S.skill[a]) > Math.floor(old)) G.leveled = true;
    // Schwung nur für diese Runde
    const b = G.boost[a] || 0;
    if (tries === 0) { G.streak++; G.boost[a] = Math.min(1.2, b + (G.streak >= 3 ? .3 : .2)); }
    else { G.streak = 0; G.boost[a] = Math.max(-1.2, b - (tries === 1 ? .3 : .6)); }
  }
  save();
}

/* ================= Bausteine ================= */
const CHECK_SVG = '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M20 54 L42 74 L82 28" fill="none" stroke="currentColor" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const PLUS_THINGS = ['🐟', '🐞', '🌸', '🍓', '🐥', '🍎'].map(e => THINGS.find(t => t.e === e));
const HIDERS = [{ mama: '🐔', kid: '🐥', p: 'Küken' }, { mama: '🐇', kid: '🐰', p: 'Häschen' }];
const MEMO_YES = ['Ein Paar!', 'Super, ein Paar!', 'Gleich!'];
const SHAPE_KIN = [['kreis', 'oval'], ['quadrat', 'rechteck', 'raute']];
const shapeKin = (a, b) => SHAPE_KIN.some(g => g.includes(a) && g.includes(b));
const NUMLET_TWINS = [['0', 'O'], ['1', 'I'], ['5', 'S'], ['8', 'B'], ['2', 'Z'], ['6', 'G']];

function makeCounter() {
  let c = 0;
  return {
    tap(el) {
      if (el.classList.contains('counted') || G.busy) return;
      c++; el.classList.add('counted'); el.appendChild(h('span', 'badge', String(c)));
      Sfx.count(c); if (NUM[c]) Speech.say(NUM[c]); G.armNudge();
    },
  };
}
function objSize(n) { return n <= 5 ? 'min(13vmin, 120px)' : n <= 10 ? 'min(9.5vmin, 86px)' : 'min(7.4vmin, 66px)'; }
function objField(n, emoji, counter, opts = {}) {
  const per = opts.per || (n <= 5 ? 5 : 10);
  const f = h('div', 'field' + (opts.cls ? ' ' + opts.cls : ''));
  f.style.setProperty('--os', opts.size || objSize(n));
  f.style.setProperty('--gap', opts.gap || 'min(1.2vmin, 12px)');
  let left = n;
  while (left > 0) {
    const row = h('div', 'frow'), inRow = Math.min(per, left);
    let g = h('div', 'grp');
    for (let i = 0; i < inRow; i++) {
      if (i > 0 && i % 5 === 0) { row.appendChild(g); g = h('div', 'grp'); }
      const o = h('span', 'obj', emoji);
      if (counter) onTap(o, () => counter.tap(o));
      g.appendChild(o);
    }
    row.appendChild(g); f.appendChild(row); left -= inRow;
  }
  return f;
}
// Hilfe beim Zählen: jedes Ding leuchtet nacheinander auf und wird mitgezählt
// Eckpunkte der Formen (Koordinaten wie in SHAPES, 0–100), im Uhrzeigersinn ab oben links
const CORNER_PTS = {
  dreieck: [[50, 9], [93, 87], [7, 87]],
  quadrat: [[11, 11], [89, 11], [89, 89], [11, 89]],
  rechteck: [[4, 25], [96, 25], [96, 75], [4, 75]],
  raute: [[50, 4], [88, 50], [50, 96], [12, 50]],
  sechseck: [[27.5, 11], [72.5, 11], [95, 50], [72.5, 89], [27.5, 89], [5, 50]],
};
const countParts = objs => objs.slice(0, 20).map((o, i) => ({ t: NUM[i + 1], el: o }));
function numOptions(n, k, min, max) {
  const set = new Set([n]), near = [];
  for (let d = 1; d <= 4; d++) { if (n - d >= min) near.push(n - d); if (n + d <= max) near.push(n + d); }
  for (const x of shuffle(near.filter(x => Math.abs(x - n) <= 2))) { if (set.size >= k) break; set.add(x); }
  for (const x of near) { if (set.size >= k) break; set.add(x); }
  for (let x = min; set.size < k && x <= max; x++) set.add(x);
  return [...set].sort((a, b) => a - b);
}
function letterOpts(L, d, k, set) {
  const pool = (set || letterSet(band(d))).filter(x => x !== L);
  let picks = d >= 4.5 && SIMILAR[L] && pool.includes(SIMILAR[L]) ? [SIMILAR[L]] : [];
  picks = picks.concat(sample(pool.filter(x => !picks.includes(x)), k - 1 - picks.length));
  return shuffle([L, ...picks]);
}
function listSpeech(items) {
  return items.map((it, i) => {
    const last = i === items.length - 1;
    return { t: (last ? 'oder ' : '') + it.w + (last ? '?' : ','), el: it.el };
  });
}
function nameFirst() {
  const n = (S.name || '').trim(), F = n.charAt(0).toUpperCase();
  return n.length >= 2 && LN[F] ? F : null;
}
// verteilt k Dinge ohne Überlappung auf einer Fläche (Angaben in Prozent)
function scatterSpots(k, aspect = 2) {
  const cols = Math.max(2, Math.ceil(Math.sqrt(k * aspect))), rows = Math.ceil(k / cols);
  const cells = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) cells.push([r, c]);
  return sample(cells, k).map(([r, c]) => ({
    x: +((c + .5 + (Math.random() - .5) * .34) / cols * 100).toFixed(1),
    y: +((r + .5 + (Math.random() - .5) * .3) / rows * 100).toFixed(1),
  }));
}
function scatterField(k, aspect) {
  const field = h('div', 'scatter'), spots = scatterSpots(k, aspect);
  const put = (i, el) => { const s = h('span', 'spot'); s.style.left = spots[i].x + '%'; s.style.top = spots[i].y + '%'; s.appendChild(el); field.appendChild(s); return el; };
  return { field, put };
}
const still = task => G.active && G.task === task;

/* ================= Aufgaben ================= */
// Jede Aufgabe bekommt d (1 … 5,99) und baut Bühne und Antworten auf.
// Rückgabe: text/textHTML (Sprechblase), speech (wird vorgelesen), after (nach dem Lob),
// optional wrongSay, hint, hintSpeech, onRight, start (eigener Ablauf), onWrong, repeat, lines (weitere Sätze)
const GEN = {};

/* ---------- Zahlen ---------- */
Object.assign(GEN, {
  count(d) {
    const lo = lerpi(1, 10, d), hi = lerpi(4, 20, d);
    const n = rand(lo, hi), t = pick(THINGS);
    const field = objField(n, t.e, makeCounter());
    G.stage.appendChild(field);
    numOptions(n, nOpts(d), 1, Math.max(hi, 5)).forEach(k => G.option(String(k), k === n, 'num'));
    return {
      text: `Wie viele ${t.p}?`,
      speech: [`Wie viele ${t.p} siehst du?`, ...G.tip('count', 'Du kannst sie antippen und zählen.')],
      after: n === 1 ? `Es ist ${amount(1, t)}.` : `Es sind ${NUM[n]}.`,
      hintSpeech: () => ['Wir zählen zusammen.', ...countParts($$('.obj', field))],
    };
  },
  findnum(d) {
    const hi = lerpi(5, 20, d), n = rand(1, hi);
    const wrap = h('div', 'floaty'); G.stage.appendChild(wrap);
    const cols = shuffle(BALLOON_COLORS);
    shuffle(numOptions(n, nOpts(d), 1, hi)).forEach((k, i) => {
      const b = G.option(balloonSVG(cols[i % cols.length], String(k)), k === n, 'balloon', wrap);
      b.style.animationDelay = (-i * .7) + 's';
    });
    return {
      text: 'Finde die Zahl!',
      speech: [`Wo ist die Zahl ${NUM[n]}?`, ...G.tip('balloon', 'Tippe auf den richtigen Ballon!')],
      after: '',
    };
  },
  feed(d) {
    const n = rand(lerpi(1, 4, d), lerpi(4, 12, d)), F = pick(FEEDERS);
    const total = Math.min(15, Math.max(n + rand(2, 4), 6));
    const wrap = h('div', 'feed'), left = h('div', 'feed-left'), head = h('div', 'feed-head');
    const animal = h('div', 'feed-animal', F.a);
    head.append(animal, h('div', 'feed-sign', String(n)));
    const plate = h('div', 'plate'), pile = h('div', 'pile');
    left.append(head, plate);
    for (let i = 0; i < total; i++) {
      const f = h('span', 'food', F.f);
      onTap(f, () => {
        if (G.busy) return;
        if (f.parentElement === pile) {
          const slot = $$('.slot', plate).find(s => !s.firstChild);
          (slot || plate).appendChild(f);
          const c = $$('.food', plate).length;
          Sfx.count(c); if (NUM[c]) Speech.say(NUM[c]);
        } else { pile.appendChild(f); Sfx.tap(); }
        f.animate([{ transform: 'scale(.5)' }, { transform: 'scale(1.15)' }, { transform: 'scale(1)' }], { duration: 260, easing: 'ease-out' });
        G.armNudge();
      });
      pile.appendChild(f);
    }
    wrap.append(left, pile);
    G.stage.appendChild(wrap);
    const done = h('button', 'opt done', CHECK_SVG); done.type = 'button';
    onTap(done, () => { const k = $$('.food', plate).length; G.answer(k === n, done, { keep: true, k }); });
    G.answers.appendChild(done);
    const want = n === 1 ? `${einAkk(F.g)} ${F.sg}` : `${NUM[n]} ${F.pl}`;
    return {
      text: `Gib ${F.who} ${n === 1 ? einAkk(F.g) + ' ' + F.sg : n + ' ' + F.pl}!`,
      speech: [`Gib ${F.who} ${want}!`, ...G.tip('feed', 'Tippe auf das Futter. Wenn du fertig bist, tippe auf den grünen Haken.')],
      wrongSay: ({ k = $$('.food', plate).length }) => k === 0 ? ['Der Teller ist ja noch leer!', `Gib ${F.who} ${want}!`]
        : k < n ? [k === 1 ? 'Das ist erst eins.' : `Das sind erst ${NUM[k]}.`, 'Gib noch mehr!']
        : [`Das sind ${NUM[k]}.`, 'Das ist zu viel!', n === 1 ? 'Nur eins, bitte!' : `Es sollen nur ${NUM[n]} sein.`],
      hint() {
        $$('.food', plate).forEach(f => pile.appendChild(f));
        plate.innerHTML = '';
        for (let i = 0; i < n; i++) plate.appendChild(h('span', 'slot'));
      },
      hintSpeech: ['Lege in jeden Kreis auf dem Teller eins.'],
      after: 'Lecker! Danke schön!',
      onRight() { animal.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-25%) rotate(-8deg)' }, { transform: 'translateY(0)' }, { transform: 'translateY(-12%) rotate(8deg)' }, { transform: 'translateY(0)' }], { duration: 900 }); },
    };
  },
  compare(d) {
    const max = lerpi(5, 10, d), minD = d < 3 ? 2 : 1;
    let a, b; do { a = rand(1, max); b = rand(1, max); } while (Math.abs(a - b) < minD);
    const more = d < 2 || Math.random() < .6, t = pick(THINGS);
    const big = Math.max(a, b), small = Math.min(a, b);
    const box = h('div', 'cmp'); G.stage.appendChild(box);
    const base = max <= 5 ? 8.5 : 6.6;
    // Ab Stufe 3 sind die Dinge auf der Seite mit weniger größer: genau hinschauen!
    const size = x => { const s = d >= 3.5 && x === small ? base * 1.3 : base; return `min(${s.toFixed(1)}vmin, ${Math.round(s * 9.2)}px)`; };
    const fields = [];
    [a, b].forEach(x => {
      const ok = more ? x === big : x === small;
      const p = G.option('', ok, 'cpanel', box);
      const f = objField(x, t.e, null, { per: 5, size: size(x) });
      p.appendChild(f); fields.push(f);
    });
    return {
      text: more ? 'Wo sind mehr?' : 'Wo sind weniger?',
      speech: [more ? `Wo sind mehr ${t.p}?` : `Wo sind weniger ${t.p}?`],
      after: more ? `${cap(NUM[big])} ist mehr als ${NUM[small]}.` : `${cap(NUM[small])} ist weniger als ${NUM[big]}.`,
    };
  },
  seq(d) {
    const max = lerpi(8, 20, d), len = 5, back = d >= 4.6 && Math.random() < .35;
    const start = rand(1, max - len + 1), gap = d < 1.8 ? len - 1 : rand(1, len - 1);
    const nums = Array.from({ length: len }, (_, i) => start + i);
    if (back) nums.reverse();
    const miss = nums[gap], prev = nums[gap - 1];
    const path = h('div', 'stones');
    path.appendChild(h('span', 'frog', '🐸'));
    const stones = nums.map((x, i) => { const s = h('div', 'stone' + (i === gap ? ' q' : ''), i === gap ? '?' : String(x)); path.appendChild(s); return s; });
    G.stage.appendChild(path);
    numOptions(miss, nOpts(d), 1, 20).forEach(k => G.option(String(k), k === miss, 'num'));
    const parts = nums.map((x, i) => i === gap ? { pause: 650, el: stones[i] } : { t: NUM[x], el: stones[i] });
    if (gap === len - 1) parts.pop();
    return {
      text: back ? 'Rückwärts! Welche Zahl fehlt?' : 'Welche Zahl fehlt?',
      speech: [...(back ? ['Jetzt zählen wir rückwärts!'] : []), ...parts, gap === len - 1 ? 'Und dann?' : 'Welche Zahl fehlt?'],
      after: `Nach ${NUM[prev]} kommt ${NUM[miss]}.`,
      onRight() { stones[gap].textContent = miss; stones[gap].className = 'stone filled'; },
    };
  },
  neighbors(d) {
    const max = lerpi(6, 20, d), nach = d < 3.5 || Math.random() < .6;
    const n = nach ? rand(1, max - 1) : rand(2, max), ans = nach ? n + 1 : n - 1;
    const path = h('div', 'stones');
    const sN = h('div', 'stone focus', String(n)), sQ = h('div', 'stone q', '?');
    if (nach) path.append(sN, sQ); else path.append(sQ, sN);
    G.stage.appendChild(path);
    numOptions(ans, nOpts(d), 1, 20).forEach(k => G.option(String(k), k === ans, 'num'));
    return {
      text: nach ? `Was kommt nach ${n}?` : `Was kommt vor ${n}?`,
      speech: [nach ? `Welche Zahl kommt nach ${NUM[n]}?` : `Welche Zahl kommt vor ${NUM[n]}?`],
      after: nach ? `Nach ${NUM[n]} kommt ${NUM[ans]}.` : `Vor ${NUM[n]} kommt ${NUM[ans]}.`,
      onRight() { sQ.textContent = ans; sQ.className = 'stone filled'; },
    };
  },
  dice(d) {
    const n = rand(1, lerpi(3, 6, d));
    if (d < 2.6 || Math.random() < .5) {
      const box = h('div', 'dice'); box.innerHTML = dieHTML(n); G.stage.appendChild(box);
      numOptions(n, nOpts(d), 1, 6).forEach(k => G.option(String(k), k === n, 'num'));
      return {
        text: 'Wie viele Punkte?', speech: ['Wie viele Punkte hat der Würfel?'],
        after: n === 1 ? 'Es ist ein Punkt.' : `Es sind ${NUM[n]} Punkte.`,
        hintSpeech: () => ['Wir zählen zusammen.', ...countParts($$('.die i', box))],
      };
    }
    G.stage.appendChild(h('div', 'eqtext big', String(n)));
    shuffle(numOptions(n, nOpts(d), 1, 6)).forEach(k => G.option(dieHTML(k), k === n, 'diecard'));
    return { text: `Wo sind ${n} Punkte?`, speech: [n === 1 ? 'Wo ist ein Punkt?' : `Wo sind ${NUM[n]} Punkte?`], after: '' };
  },
  order(d) {
    const k = lerpi(3, 10, d), start = d < 4 ? 1 : rand(1, lerpi(1, 11, d));
    const nums = Array.from({ length: k }, (_, i) => start + i);
    const { field, put } = scatterField(k, 2.2);
    if (k > 6) field.style.setProperty('--opt', 'clamp(70px, 11vmin, 124px)');
    G.stage.appendChild(field);
    let next = 0, help = false;
    const btns = shuffle(nums).map((x, i) => {
      const b = h('button', 'opt bubble num', String(x)); b.type = 'button'; b.dataset.n = x;
      b.style.animationDelay = (-i * .55) + 's';
      onTap(b, () => tap(b, x));
      return put(i, b);
    });
    const byN = x => btns.find(b => +b.dataset.n === x);
    const mark = () => { btns.forEach(b => b.classList.remove('hint')); if (help && next < k) byN(nums[next]).classList.add('hint'); };
    function tap(b, x) {
      if (G.busy || !G.active || b.classList.contains('got')) return;
      if (x !== nums[next]) { G.answer(false, b, { keep: true }); return; }
      next++; b.classList.add('got'); b.classList.remove('hint'); Sfx.count(next); G.armNudge();
      if (next >= k) { G.answer(true, b); return; }
      Speech.say(NUM[x]); mark();
    }
    return {
      text: 'Tippe die Zahlen der Reihe nach an!',
      speech: ['Tippe die Zahlen der Reihe nach an!', start === 1 ? 'Fang bei eins an!' : `Fang bei ${NUM[start]} an!`],
      wrongSay: () => [`Wo ist die Zahl ${NUM[nums[next]]}?`],
      hint() { help = true; mark(); },
      hintSpeech: () => [`Wo ist die Zahl ${NUM[nums[next]]}?`],
      after: 'Du kannst schon toll zählen!',
    };
  },
});

/* ---------- Rechnen ---------- */
// Punkte als Rechenhilfe unter einer Rechnung (blau + rot, oder durchgestrichen beim Minus)
function dotHelp(a, b, minus) {
  const wrap = h('div', 'dothelp');
  const size = (minus ? a : a + b) <= 10 ? 'min(6vmin, 54px)' : 'min(4.4vmin, 40px)';
  const A = objField(a, '🔵', null, { per: 5, size }), objs = $$('.obj', A);
  wrap.appendChild(A);
  if (minus) objs.slice(a - b).forEach(o => o.classList.add('crossed'));
  else { const B = objField(b, '🔴', null, { per: 5, size }); wrap.append(h('span', 'sign', '+'), B); objs.push(...$$('.obj', B)); }
  G.stage.appendChild(wrap);
  wrap.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 400 });
  return minus ? objs.slice(0, a - b) : objs;
}
Object.assign(GEN, {
  plusobj(d) {
    const maxS = lerpi(4, 10, d), maxB = lerpi(2, 5, d);
    let a, b; do { b = rand(1, Math.min(maxB, maxS - 1)); a = rand(1, maxS - b); } while (d >= 3 && a + b < 4);
    const s = a + b, t = pick(PLUS_THINGS), ctr = makeCounter();
    const size = s <= 5 ? 'min(11vmin, 100px)' : 'min(7.6vmin, 70px)';
    const eq = h('div', 'eq');
    const A = h('div', 'blk'); A.appendChild(objField(a, t.e, ctr, { per: 5, size }));
    const B = h('div', 'blk'); B.appendChild(objField(b, t.e, ctr, { per: 5, size }));
    const qb = h('span', 'qbox', '?');
    eq.append(A, h('span', 'sign', '+'), B, h('span', 'sign', '='), qb);
    G.stage.appendChild(eq);
    const et = h('div', 'eqtext', `${a} + ${b} = <span class="qmark">?</span>`);
    G.stage.appendChild(et);
    B.animate([{ opacity: 0, transform: 'translateX(40%) scale(.5)' }, { opacity: 1, transform: 'none' }], { duration: 650, delay: 1100, fill: 'backwards', easing: 'cubic-bezier(.2,1.4,.4,1)' });
    numOptions(s, nOpts(d), 1, Math.max(maxS, 5)).forEach(k => G.option(String(k), k === s, 'num'));
    return {
      text: 'Wie viele sind es zusammen?',
      speech: [
        { t: a === 1 ? `Hier ist ${amount(1, t)}.` : `Hier sind ${NUM[a]} ${t.p}.`, el: A },
        { t: b === 1 ? `Dazu kommt noch ${amount(1, t)}.` : `Dazu kommen noch ${NUM[b]}.`, el: B },
        'Wie viele sind es zusammen?',
      ],
      after: `${cap(NUM[a])} plus ${NUM[b]} ist ${NUM[s]}.`,
      hint() {},
      hintSpeech: () => ['Wir zählen zusammen.', ...countParts($$('.obj', eq))],
      onRight() { [qb, $('.qmark', et)].forEach(q => { q.textContent = s; q.classList.add('filled'); }); },
    };
  },
  plusnum(d) {
    let a, b;
    const r = Math.random();
    if (d < 4.5 || r < .4) { const m = d < 3.8 ? 7 : 10; b = rand(1, Math.min(5, m - 1)); a = rand(1, m - b); }
    else if (r < .7) { a = 10; b = rand(1, 9); }
    else { a = rand(2, 10); b = a; }
    if (Math.random() < .5 && a !== 10) [a, b] = [b, a];
    const s = a + b;
    const et = h('div', 'eqtext big', `${a} + ${b} = <span class="qmark">?</span>`);
    G.stage.appendChild(et);
    numOptions(s, 4, 1, 20).forEach(k => G.option(String(k), k === s, 'num'));
    let dots = [];
    return {
      text: `${a} + ${b} = ?`,
      speech: [`Wie viel ist ${NUM[a]} plus ${NUM[b]}?`],
      after: `${cap(NUM[a])} plus ${NUM[b]} ist ${NUM[s]}.`,
      hint() { if (!dots.length) dots = dotHelp(a, b, false); },
      hintSpeech: () => ['Wir zählen die Punkte.', ...countParts(dots)],
      onRight() { const q = $('.qmark', et); q.textContent = s; q.classList.add('filled'); },
    };
  },
  minus(d) {
    const a = rand(lerpi(3, 6, d), lerpi(4, 10, d)), b = rand(1, Math.min(a - 1, lerpi(2, 5, d))), L = pick(LEAVERS);
    const scene = h('div', 'leave-scene ' + L.v);
    const row = objField(a, L.e, null, { per: 10, size: a <= 5 ? 'min(12vmin, 110px)' : 'min(8vmin, 76px)' });
    scene.append(row, h('div', 'branch'));
    G.stage.appendChild(scene);
    const objs = $$('.obj', row), leaving = objs.slice(a - b);
    const l1 = `Da sind ${NUM[a]} ${L.p}.`, l2 = `${b === 1 ? 'Einer' : cap(NUM[b])} ${LEAVE_VERB[L.v][b === 1 ? 0 : 1]}.`, l3 = 'Wie viele sind noch da?';
    const path = {
      fly: i => [{ transform: 'none' }, { transform: `translate(${8 + i * 3}vw, -18vh) scaleX(-1) rotate(-10deg)`, offset: .4 }, { transform: `translate(${30 + i * 4}vw, -60vh) scaleX(-1)`, opacity: 0 }],
      swim: i => [{ transform: 'none' }, { transform: `translate(${12 + i * 3}vw, 2vh) scaleX(-1)`, offset: .4 }, { transform: `translate(${55 + i * 4}vw, 0) scaleX(-1)`, opacity: 0 }],
      hop: i => [{ transform: 'none' }, { transform: `translate(${10 + i * 2}vw, -10vh)`, offset: .25 }, { transform: `translate(${20 + i * 3}vw, 0)`, offset: .5 }, { transform: `translate(${32 + i * 3}vw, -10vh)`, offset: .75 }, { transform: `translate(${48 + i * 4}vw, 0)`, opacity: 0 }],
    }[L.v];
    const task = {
      text: l3, speech: [l1, l2, l3], locked: true,
      after: `${cap(NUM[a])} minus ${NUM[b]} ist ${NUM[a - b]}.`,
      hint() {},
      hintSpeech: () => ['Wir zählen, wer noch da ist.', ...countParts(objs.slice(0, a - b))],
      async start(intro) {
        await Speech.say([...intro, l1]);
        if (!still(task)) return;
        leaving.forEach((o, i) => {
          const an = o.animate(path(i), { duration: 1500, delay: i * 180, easing: 'ease-in-out', fill: 'forwards' });
          an.onfinish = () => { o.classList.add('gone'); an.cancel(); };
        });
        if (L.v === 'swim') Sfx.splash(); else Sfx.whoosh();
        await Speech.say([l2]);
        await sleep(Math.max(300, 1500 + b * 180 - 1200));
        if (!still(task)) return;
        numOptions(a - b, nOpts(d), 0, a).forEach(k => G.option(String(k), k === a - b, 'num'));
        G.answers.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300 });
        task.locked = false;
        Speech.say([l3]); G.armNudge();
      },
    };
    return task;
  },
  minusnum(d) {
    const a = rand(3, 10), b = rand(1, Math.min(a - 1, lerpi(3, 7, d))), r = a - b;
    const et = h('div', 'eqtext big', `${a} − ${b} = <span class="qmark">?</span>`);
    G.stage.appendChild(et);
    numOptions(r, 4, 0, 10).forEach(k => G.option(String(k), k === r, 'num'));
    let dots = [];
    return {
      text: `${a} − ${b} = ?`,
      speech: [`Wie viel ist ${NUM[a]} minus ${NUM[b]}?`],
      after: `${cap(NUM[a])} minus ${NUM[b]} ist ${NUM[r]}.`,
      hint() { if (!dots.length) dots = dotHelp(a, b, true); },
      hintSpeech: () => ['Wir zählen die Punkte, die übrig bleiben.', ...countParts(dots)],
      onRight() { const q = $('.qmark', et); q.textContent = r; q.classList.add('filled'); },
    };
  },
  hide(d) {
    const K = pick(HIDERS), n = rand(lerpi(3, 5, d), lerpi(4, 10, d)), hid = rand(1, Math.min(n - 1, lerpi(2, 6, d))), v = n - hid;
    const scene = h('div', 'hide-scene');
    const mcol = h('div', 'hide-col');
    mcol.append(h('div', 'hide-total', String(n)), h('div', 'hide-mama', K.mama));
    const vis = h('div', 'hide-visible');
    const kids = Array.from({ length: v }, () => { const s = h('span', '', K.kid); vis.appendChild(s); return s; });
    const bush = h('div', 'hide-bush', '🌳'), peek = h('span', 'peek', '?');
    bush.appendChild(peek);
    const out = h('div', 'hide-out');
    scene.append(mcol, vis, bush, out);
    G.stage.appendChild(scene);
    numOptions(hid, nOpts(d), 1, Math.max(n, 4)).forEach(k => G.option(String(k), k === hid, 'num'));
    return {
      textHTML: `Zusammen sind es <b>${n}</b>. Wie viele sind im Busch?`,
      speech: [`${cap(NUM[n])} ${K.p} spielen Verstecken.`, 'Wie viele haben sich im Busch versteckt?'],
      after: `${cap(NUM[v])} und ${NUM[hid]} sind ${NUM[n]}.`,
      hint() {},
      hintSpeech: () => [...countParts(kids), `Zähl weiter bis ${NUM[n]}!`],
      onRight() {
        peek.textContent = hid; peek.classList.add('filled');
        for (let i = 0; i < hid; i++) setTimeout(() => out.appendChild(h('span', '', K.kid)), i * 160);
      },
    };
  },
  dice2(d) {
    const a = rand(1, lerpi(3, 6, d)), b = rand(1, lerpi(2, 6, d));
    const box = h('div', 'dice');
    box.innerHTML = dieHTML(a) + '<span class="sign">+</span>' + dieHTML(b);
    G.stage.appendChild(box);
    numOptions(a + b, nOpts(d), 2, 12).forEach(k => G.option(String(k), k === a + b, 'num'));
    return {
      text: 'Wie viele Punkte sind es zusammen?',
      speech: ['Wie viele Punkte sind es zusammen?'],
      after: `${cap(NUM[a])} und ${NUM[b]} sind ${NUM[a + b]}.`,
      hint() {},
      hintSpeech: () => ['Wir zählen zusammen.', ...countParts($$('.die i', box))],
    };
  },
});

/* ---------- Buchstaben ---------- */
Object.assign(GEN, {
  findletter(d) {
    const L = pick(letterSet(band(d))), w = pick(WORDS[L]);
    G.stage.appendChild(h('div', 'mini-pic', w[1]));
    const wrap = h('div', 'floaty'); G.stage.appendChild(wrap);
    letterOpts(L, d, nOpts(d)).forEach((x, i) => {
      const b = G.option(x, x === L, 'bubble', wrap);
      b.style.animationDelay = (-i * .8) + 's';
    });
    return { text: 'Finde den Buchstaben!', speech: [`Wo ist das ${LN[L]}?`, `${LN[L]} wie ${w[0]}.`], after: '' };
  },
  anlaut(d) {
    const L = pick(letterSet(band(d))), w = pick(WORDS[L]);
    const card = h('div', 'card-big');
    card.appendChild(h('div', 'pic', w[1]));
    const word = h('div', 'word', `<span class="gap">?</span>${esc(w[0].slice(1))}`);
    card.appendChild(word);
    onTap(card, () => Speech.say(`${w[0]}.`));
    G.stage.appendChild(card);
    letterOpts(L, d, nOpts(d)).forEach(x => G.option(x, x === L, 'letter'));
    return {
      text: 'Mit welchem Buchstaben fängt es an?',
      speech: [`${w[0]}.`, `Mit welchem Buchstaben fängt ${w[0]} an?`],
      after: `${w[0]} fängt mit ${LN[L]} an.`,
      onRight() { const g = $('.gap', word); g.textContent = L; g.classList.add('filled'); },
    };
  },
  picword(d) {
    const L = pick(letterSet(band(d))), w = pick(WORDS[L]), k = nOpts(d);
    const others = sample(Object.keys(WORDS).filter(x => x !== L), k - 1).map(x => pick(WORDS[x]));
    const card = h('div', 'card-big');
    card.appendChild(h('div', 'letter', d >= 4 ? `${L}<span class="lc">${L.toLowerCase()}</span>` : L));
    onTap(card, () => Speech.say(`${LN[L]}.`));
    G.stage.appendChild(card);
    const items = shuffle([w, ...others]).map(x => ({ w: x[0], el: G.option(x[1], x === w, 'pic') }));
    return {
      text: `Was fängt mit ${L} an?`,
      speech: [`Was fängt mit ${LN[L]} an?`, ...listSpeech(items)],
      after: `${w[0]} fängt mit ${LN[L]} an.`,
    };
  },
  rhyme(d) {
    const idx = rand(0, RHYMES.length - 1), [a, b] = shuffle(RHYMES[idx]), k = nOpts(d);
    const others = sample(RHYMES.filter((_, i) => i !== idx), k - 1).map(p => pick(p));
    const card = h('div', 'card-big');
    card.appendChild(h('div', 'pic', a[1])); card.appendChild(h('div', 'word', esc(a[0])));
    onTap(card, () => Speech.say(`${a[0]}.`));
    G.stage.appendChild(card);
    const items = shuffle([b, ...others]).map(x => ({ w: x[0], el: G.option(x[1], x === b, 'pic') }));
    return {
      text: `Was reimt sich auf ${a[0]}?`,
      speech: [`Was reimt sich auf ${a[0]}?`, ...listSpeech(items)],
      after: `${a[0]}, ${b[0]}. Das reimt sich!`,
    };
  },
  lower(d) {
    const up = d < 4.5 || Math.random() < .6;
    const set = letterSet(band(d)).filter(x => !'IL'.includes(x)), L = pick(set), lc = L.toLowerCase();
    const conf = { B: 'dpq', D: 'bpq', P: 'bdq', N: 'mu', M: 'nw', U: 'nv', E: 'ac', A: 'oe', O: 'ac', H: 'nk', T: 'fj', F: 't', G: 'q', J: 'g' };
    const card = h('div', 'card-big');
    if (up) {
      let opts = d >= 5 && conf[L] ? conf[L].split('').slice(0, 2) : [];
      const pool = set.map(x => x.toLowerCase()).filter(x => x !== lc && !opts.includes(x));
      opts = opts.concat(sample(pool, nOpts(d) - 1 - opts.length));
      card.appendChild(h('div', 'letter', L)); G.stage.appendChild(card);
      shuffle([lc, ...opts]).forEach(x => G.option(x, x === lc, 'letter lower'));
      return { text: `Groß ${L} und klein …?`, speech: [`Das ist ein großes ${LN[L]}.`, `Wo ist das kleine ${LN[L]}?`], after: '' };
    }
    card.appendChild(h('div', 'letter', lc)); G.stage.appendChild(card);
    letterOpts(L, d, nOpts(d), set).forEach(x => G.option(x, x === L, 'letter'));
    return { text: `Klein ${lc} und groß …?`, speech: [`Das ist ein kleines ${LN[L]}.`, `Wo ist das große ${LN[L]}?`], after: '' };
  },
  namefirst(d) {
    const N = S.name.trim(), F = nameFirst();
    const card = h('div', 'card-big');
    const word = h('div', 'word big', `<span class="gap">?</span>${esc(N.slice(1))}`);
    card.appendChild(word); G.stage.appendChild(card);
    const pool = letterSet(Math.max(band(d), 2)).filter(x => x !== F);
    shuffle([F, ...sample(pool, nOpts(d) - 1)]).forEach(x => G.option(x, x === F, 'letter'));
    return {
      text: 'Das ist dein Name!',
      speech: [...(canName() ? [{ name: true }] : []), 'Das ist dein Name!', 'Mit welchem Buchstaben fängt dein Name an?'],
      after: `Dein Name fängt mit ${LN[F]} an.`,
      onRight() { const g = $('.gap', word); g.textContent = F; g.classList.add('filled'); },
    };
  },
});

/* ---------- Formen & Farben ---------- */
Object.assign(GEN, {
  color(d) {
    const cols = sample(COLORS.slice(0, COLOR_COUNT[band(d) - 1]), nOpts(d)), target = cols[0];
    const kind = pick([{ k: 'ballon', n: 'Luftballon', q: 'Welcher' }, { k: 'stern', n: 'Stern', q: 'Welcher' }, { k: 'herz', n: 'Herz', q: 'Welches' }]);
    if (kind.k === 'ballon') {
      const wrap = h('div', 'floaty'); G.stage.appendChild(wrap);
      shuffle(cols).forEach((c, i) => { const b = G.option(balloonSVG(c.c), c === target, 'balloon', wrap); b.style.animationDelay = (-i * .6) + 's'; });
    } else {
      const row = h('div', 'row-opts'); G.stage.appendChild(row);
      shuffle(cols).forEach(c => G.option(shapeSVG(kind.k, c.c), c === target, 'shape xl', row));
    }
    return { textHTML: `${kind.q} ${kind.n} ist ${colorTag(target, target.n)}?`, speech: [`${kind.q} ${kind.n} ist ${target.n}?`], after: '' };
  },
  shape(d) {
    const ks = sample(SHAPESETS[band(d) - 1], nOpts(d)), target = ks[0];
    const cols = sample(COLORS.slice(0, 7), ks.length);
    const row = h('div', 'row-opts'); G.stage.appendChild(row);
    shuffle(ks).forEach((k, i) => G.option(shapeSVG(k, cols[i].c), k === target, 'shape xl', row));
    const s = SHAPES[target];
    return { text: `Wo ist ${ART[s.g]} ${s.n}?`, speech: [`Wo ist ${ART[s.g]} ${s.n}?`], after: Math.random() < .6 ? s.fact : '' };
  },
  colorshape(d) {
    const set = SHAPESETS[band(d) - 1], cols = COLORS.slice(0, COLOR_COUNT[band(d) - 1]);
    const ts = pick(set), tc = pick(cols), items = [[ts, tc]];
    const has = (s, c) => items.some(([a, b]) => a === s && b === c);
    sample(cols.filter(c => c !== tc), 2).forEach(c => items.push([ts, c]));
    sample(set.filter(s => s !== ts), 2).forEach(s => items.push([s, tc]));
    while (items.length < 6) { const s = pick(set), c = pick(cols); if (!has(s, c)) items.push([s, c]); }
    const grid = h('div', 'grid6'); G.stage.appendChild(grid);
    shuffle(items).forEach(([s, c]) => G.option(shapeSVG(s, c.c), s === ts && c === tc, 'shape sm', grid));
    const sh = SHAPES[ts];
    return { textHTML: `Wo ist ${ART[sh.g]} ${colorTag(tc, adj(tc))} ${sh.n}?`, speech: [`Wo ist ${ART[sh.g]} ${adj(tc)} ${sh.n}?`], after: '' };
  },
  pattern(d) {
    const units = [['AB'], ['AB', 'AAB', 'ABB'], ['ABC', 'AAB', 'ABB'], ['AABB', 'ABC', 'ABCC', 'AABC'], ['ABCD', 'AABB', 'ABAC', 'ABCC']][band(d) - 1];
    const u = pick(units), letters = [...new Set(u)], nItems = letters.length + 1;
    let items;
    if (Math.random() < .5) items = sample(PAT_EMOJI, nItems).map(e => ({ html: e, emo: true }));
    else {
      const ks = sample(['kreis', 'dreieck', 'quadrat', 'stern', 'herz'], nItems), cs = sample(COLORS.slice(0, 7), nItems);
      items = ks.map((k, i) => ({ html: shapeSVG(k, cs[i].c), emo: false }));
    }
    const map = {}; letters.forEach((L, i) => { map[L] = items[i]; });
    const shown = Math.min(8, u.length * 2 + (u.length <= 2 ? 1 : rand(0, u.length - 1)));
    const seq = Array.from({ length: shown + 1 }, (_, i) => u[i % u.length]);
    const answer = map[seq[shown]];
    const chain = h('div', 'chain');
    chain.style.setProperty('--bd', `min(10.5vmin, calc(${(84 / (shown + 1)).toFixed(2)}vw - 1.6vmin))`);
    const beads = seq.slice(0, shown).map(L => { const b = h('div', 'bead' + (map[L].emo ? ' emo' : ''), map[L].html); chain.appendChild(b); return b; });
    const q = h('div', 'bead q', '?'); chain.appendChild(q);
    G.stage.appendChild(chain);
    shuffle([answer, ...sample(items.filter(x => x !== answer), Math.min(nOpts(d) - 1, items.length - 1))])
      .forEach(it => G.option(it.html, it === answer, it.emo ? 'pic' : 'shape'));
    return {
      text: 'Was kommt als Nächstes?',
      speech: ['Was kommt als Nächstes?', ...G.tip('pattern', 'Schau dir die Kette genau an.')],
      after: '',
      hintSpeech: () => ['Schau, die Kette fängt immer wieder von vorne an.', ...beads.slice(0, u.length).map(b => ({ pause: 450, el: b }))],
      onRight() { q.innerHTML = answer.html; q.className = 'bead filled' + (answer.emo ? ' emo' : ''); },
    };
  },
  size(d) {
    const e = pick(['🐘', '🐢', '🐰', '🐟', '🦄', '🐻', '🐥', '🐳', '🐞', '🐱']);
    const sizes = shuffle([[.38, .66, 1], [.4, .6, .8, 1], [.55, .7, .85, 1]][Math.min(band(d), 3) - 1]);
    const big = Math.random() < .5, target = big ? Math.max(...sizes) : Math.min(...sizes);
    const row = h('div', 'sizes'); G.stage.appendChild(row);
    sizes.forEach(s => G.option(`<span style="font-size:calc(min(24vmin, 210px) * ${s})">${e}</span>`, s === target, 'sz', row));
    return { text: big ? 'Wer ist am größten?' : 'Wer ist am kleinsten?', speech: [big ? 'Wer ist am größten?' : 'Wer ist am kleinsten?'], after: '' };
  },
  shadow(d) {
    const gi = rand(0, SHADOW_GROUPS.length - 1), target = pick(SHADOW_GROUPS[gi]), k = nOpts(d);
    const same = SHADOW_GROUPS[gi].filter(e => e !== target), other = SHADOW_GROUPS.filter((_, i) => i !== gi).flat();
    const wrong = d < 3 ? sample(other, k - 1) : d < 4.5 ? [...sample(same, 1), ...sample(other, k - 2)] : sample(same, k - 1);
    const card = h('div', 'card-big'); card.appendChild(h('div', 'pic', target)); G.stage.appendChild(card);
    const row = h('div', 'row-opts'); G.answers.appendChild(row);
    shuffle([target, ...wrong]).forEach(e => G.option(`<span class="sil">${e}</span>`, e === target, 'shadow', row));
    return { text: 'Welcher Schatten passt dazu?', speech: ['Welcher Schatten passt dazu?'], after: 'Genau, das ist der richtige Schatten!' };
  },
  corners(d) {
    const set = SHAPESETS[band(d) - 1].filter(k => SHAPES[k].c >= 0), k = pick(set), s = SHAPES[k];
    const card = h('div', 'card-big'); card.appendChild(h('div', 'shp', shapeSVG(k, pick(COLORS.slice(0, 7)).c))); G.stage.appendChild(card);
    const opts = shuffle([s.c, ...sample([0, 3, 4, 5, 6].filter(x => x !== s.c), nOpts(d) - 1)]).sort((a, b) => a - b);
    opts.forEach(x => G.option(String(x), x === s.c, 'num'));
    let dots = [];
    return {
      text: `Wie viele Ecken hat ${ART[s.g]} ${s.n}?`,
      speech: [`Wie viele Ecken hat ${ART[s.g]} ${s.n}?`, ...G.tip('corners', 'Eine Ecke ist da, wo es spitz wird.')],
      after: s.c === 0 ? `${cap(ein(s.g))} ${s.n} hat keine Ecken.` : `${cap(ein(s.g))} ${s.n} hat ${NUM[s.c]} Ecken.`,
      // Tipp: an jede Ecke kommt ein Punkt mit Zahl, Lotta zählt mit
      hint() {
        if (!CORNER_PTS[k]) { if (G.correctEl) G.correctEl.classList.add('hint'); return; }
        if (dots.length) return;
        const layer = h('div', 'clayer'); $('.shp', card).appendChild(layer);
        dots = CORNER_PTS[k].map(([x, y], i) => {
          const dt = h('span', 'cdot', String(i + 1));
          dt.style.left = x + '%'; dt.style.top = y + '%'; dt.style.animationDelay = (i * .12) + 's';
          layer.appendChild(dt); return dt;
        });
      },
      hintSpeech: () => s.c === 0 ? [`${cap(ART[s.g])} ${s.n} ist ganz rund.`, 'Da ist nichts spitz.'] : ['Wir zählen die Ecken.', ...countParts(dots)],
    };
  },
  countshape(d) {
    const set = SHAPESETS[band(d) - 1], ts = pick(set);
    const n = rand(lerpi(2, 3, d), lerpi(4, 8, d)), m = lerpi(2, 6, d);
    const others = set.filter(s => s !== ts && (d >= 4.5 || !shapeKin(s, ts)));
    const list = shuffle([...Array(n).fill(ts), ...Array.from({ length: m }, () => pick(others))]);
    const { field, put } = scatterField(list.length, 2.4);
    field.style.setProperty('--os', list.length > 9 ? 'min(9vmin, 84px)' : 'min(11vmin, 104px)');
    const ctr = makeCounter(), cols = COLORS.slice(0, 7);
    list.forEach((s, i) => { const o = h('span', 'obj shp', shapeSVG(s, pick(cols).c)); onTap(o, () => ctr.tap(o)); put(i, o); });
    G.stage.appendChild(field);
    numOptions(n, nOpts(d), 1, 10).forEach(k => G.option(String(k), k === n, 'num'));
    return {
      text: `Wie viele ${SHAPES[ts].pl}?`,
      speech: [`Wie viele ${SHAPES[ts].pl} siehst du?`, ...G.tip('countshape', 'Du kannst sie antippen und zählen.')],
      after: `Es sind ${NUM[n]}.`,
    };
  },
});

/* ---------- Was passt nicht? ---------- */
function oddRound(items, nMain, after, cls, extra = []) {
  const row = h('div', 'row-opts'); G.stage.appendChild(row);
  const els = shuffle(items).map(it => ({ it, el: G.option(it.html, it.ok, cls, row) }));
  return {
    els,
    task: {
      text: 'Was passt nicht dazu?',
      speech: ['Was passt nicht dazu?', ...extra, ...G.tip('odd', `${cap(NUM[nMain])} gehören zusammen. Eins passt nicht.`)],
      after,
    },
  };
}
Object.assign(GEN, {
  odd_cat(d) {
    const keys = Object.keys(CATS);
    let main, odd;
    if (d >= 3 && Math.random() < .5) [main, odd] = shuffle(pick(CLOSE));
    else {
      main = pick(keys);
      const close = k => CLOSE.some(p => p.includes(main) && p.includes(k));
      odd = pick(keys.filter(k => k !== main && !close(k)));
    }
    const nMain = d < 3.5 ? 3 : 4;
    const items = sample(CATS[main].e, nMain).map(e => ({ html: e, ok: false }));
    items.push({ html: pick(CATS[odd].e), ok: true });
    return oddRound(items, nMain, CATS[main].after, 'pic xl').task;
  },
  odd_color(d) {
    const [c1, c2] = sample(COLORS.slice(0, COLOR_COUNT[band(d) - 1]), 2), nMain = d < 3.5 ? 3 : 4;
    const basic = ['kreis', 'dreieck', 'quadrat', 'stern', 'herz'];
    let items;
    if (d < 2.5) { const s = pick(basic); items = [...Array(nMain).fill(0).map(() => ({ html: shapeSVG(s, c1.c), ok: false })), { html: shapeSVG(s, c2.c), ok: true }]; }
    else items = [...sample(SHAPESETS[band(d) - 1], nMain).map(s => ({ html: shapeSVG(s, c1.c), ok: false })), { html: shapeSVG(pick(basic), c2.c), ok: true }];
    return oddRound(items, nMain, `Die anderen sind alle ${c1.n}.`, 'shape xl').task;
  },
  odd_shape(d) {
    const set = SHAPESETS[band(d) - 1], s1 = pick(set), s2 = pick(set.filter(s => s !== s1 && (d >= 4 || !shapeKin(s, s1))));
    const nMain = d < 3.5 ? 3 : 4, cols = COLORS.slice(0, 7);
    let items;
    if (d < 2.5) { const c = pick(cols); items = [...Array(nMain).fill(0).map(() => ({ html: shapeSVG(s1, c.c), ok: false })), { html: shapeSVG(s2, c.c), ok: true }]; }
    else { const cs = sample(cols, nMain + 1); items = [...cs.slice(0, nMain).map(c => ({ html: shapeSVG(s1, c.c), ok: false })), { html: shapeSVG(s2, pick(cs).c), ok: true }]; }
    return oddRound(items, nMain, `Die anderen sind alle ${SHAPES[s1].pl}.`, 'shape xl').task;
  },
  odd_numlet(d) {
    const numMain = Math.random() < .5, nMain = d < 3.5 ? 3 : 4;
    const digits = '123456789'.split(''), letters = letterSet(band(d));
    let main, odd;
    if (d >= 4 && Math.random() < .6) {
      const [dg, lt] = pick(NUMLET_TWINS);
      main = numMain ? [dg, ...sample(digits.filter(x => x !== dg), nMain - 1)] : [lt, ...sample(letters.filter(x => x !== lt), nMain - 1)];
      odd = numMain ? lt : dg;
    } else {
      main = numMain ? sample(digits, nMain) : sample(letters, nMain);
      odd = numMain ? pick(letters) : pick(digits);
    }
    const col = ch => d < 2.5 ? (/\d/.test(ch) ? '#e11d48' : '#7c3aed') : '#5b4a9e';
    const items = [...main.map(c => ({ html: `<span style="color:${col(c)}">${c}</span>`, ok: false })), { html: `<span style="color:${col(odd)}">${odd}</span>`, ok: true }];
    return oddRound(items, nMain, numMain ? 'Die anderen sind alle Zahlen.' : 'Die anderen sind alle Buchstaben.', 'chr').task;
  },
  odd_count(d) {
    const n = rand(1, lerpi(3, 6, d));
    let m; do { m = rand(1, 6); } while (m === n || (d < 4 ? Math.abs(m - n) < 2 : Math.abs(m - n) !== 1));
    const e = pick(PAT_EMOJI);
    const forms = {
      dg: x => `<span class="dg">${x}</span>`,
      die: x => dieHTML(x),
      mini: x => `<span class="mini">${e.repeat(x)}</span>`,
    };
    const items = Object.values(forms).map(f => ({ html: f(n), ok: false }));
    items.push({ html: pick(Object.values(forms))(m), ok: true });
    return oddRound(items, 3, `Die anderen zeigen alle ${NUM[n]}.`, 'ocard xl').task;
  },
  odd_letter(d) {
    const keys = Object.keys(WORDS).filter(k => WORDS[k].length >= 3 && letterSet(band(d)).includes(k));
    const L = pick(keys), mains = sample(WORDS[L], 3);
    const ow = pick(WORDS[pick(Object.keys(WORDS).filter(k => k !== L))]);
    const items = [...mains.map(w => ({ html: w[1], ok: false, w: w[0] })), { html: ow[1], ok: true, w: ow[0] }];
    const r = oddRound(items, 3, `Die anderen fangen alle mit ${LN[L]} an.`, 'pic xl');
    r.task.speech = ['Was passt nicht dazu?', ...G.tip('oddletter', 'Hör genau auf den Anfang!'), ...listSpeech(r.els.map(x => ({ w: x.it.w, el: x.el })))];
    return r.task;
  },
});

/* ---------- Gedächtnis ---------- */
Object.assign(GEN, {
  memo(d) {
    const pairs = d < 2 ? 3 : d < 3 ? 4 : d < 4 ? 5 : 6;
    const emos = sample(d >= 4.8 ? MEMO_HARD : MEMO_EASY, pairs), cards = shuffle([...emos, ...emos]);
    const N = cards.length, cols = N <= 6 ? 3 : N <= 8 ? 4 : N <= 10 ? 5 : 4, rows = Math.ceil(N / cols);
    const grid = h('div', 'memo');
    grid.style.gridTemplateColumns = `repeat(${cols}, auto)`;
    grid.style.setProperty('--mc', `min(calc(${(90 / cols).toFixed(1)}vw - 2.4vmin), calc((100vh - 250px) / ${rows} - 2.4vmin), 170px)`);
    let open = [], found = 0, miss = 0, lock = false, helpAt = pairs + 4;
    const els = cards.map(e => {
      const b = h('button', 'mcard', `<div class="in"><div class="bk"></div><div class="fr">${e}</div></div>`);
      b.type = 'button'; b.dataset.e = e; onTap(b, () => flip(b)); grid.appendChild(b); return b;
    });
    G.stage.appendChild(grid);
    function flip(b) {
      if (lock || G.busy || !G.active || task.locked || b.classList.contains('open') || b.classList.contains('done')) return;
      b.classList.add('open'); Sfx.flip(); open.push(b); G.armNudge();
      if (open.length < 2) return;
      const [x, y] = open; open = [];
      if (x.dataset.e === y.dataset.e) {
        found++;
        setTimeout(() => { x.classList.add('done'); y.classList.add('done'); x.classList.remove('open'); y.classList.remove('open'); burst(y, 8); }, 380);
        if (found === pairs) {
          const extra = miss - pairs;
          lock = true;
          setTimeout(() => G.answer(true, null, { tries: extra <= 0 ? 0 : extra <= pairs ? 1 : 2 }), 650);
        } else { Sfx.chime(true); Speech.say(pick(MEMO_YES)); }
      } else {
        miss++; lock = true;
        setTimeout(() => {
          x.classList.remove('open'); y.classList.remove('open'); lock = false;
          if (miss >= helpAt && still(task)) help();
        }, 1050);
      }
    }
    // Hilfe: ein noch nicht gefundenes Paar kurz aufdecken
    function help() {
      helpAt += pairs;
      const rest = els.filter(e => !e.classList.contains('done')), e0 = rest[0];
      if (!e0) return;
      const pair = rest.filter(e => e.dataset.e === e0.dataset.e);
      lock = true; pair.forEach(e => e.classList.add('open'));
      Speech.say('Schau mal, ich helfe dir!');
      setTimeout(() => { pair.forEach(e => e.classList.remove('open')); lock = false; }, 1600);
    }
    const task = {
      text: 'Finde die Paare!',
      speech: ['Finde die Paare!', ...G.tip('memo', 'Tippe zwei Karten an. Sind sie gleich, bleiben sie offen.')],
      after: 'Alle Paare gefunden!', locked: true,
      lines: [...MEMO_YES, 'Schau dir die Karten gut an!', 'Schau mal, ich helfe dir!', 'Tippe zwei Karten an. Sind sie gleich, bleiben sie offen.'],
      async start(intro) {
        if (d < 3) {
          els.forEach(e => e.classList.add('open'));
          await Speech.say([...intro, 'Schau dir die Karten gut an!']);
          await sleep(900 + pairs * 450);
          if (!still(task)) return;
          els.forEach(e => e.classList.remove('open')); Sfx.whoosh();
          await sleep(550);
          if (!still(task)) return;
          task.locked = false; Speech.say(task.speech);
        } else { task.locked = false; Speech.say([...intro, ...task.speech]); }
        G.armNudge();
      },
    };
    return task;
  },
  kim(d) {
    const n = lerpi(3, 6, d), items = sample(KIM_ITEMS, n), mi = rand(0, n - 1), miss = items[mi], k = nOpts(d);
    const box = h('div', 'kim');
    const spans = items.map(e => { const s = h('span', '', e); box.appendChild(s); return s; });
    const cur = h('div', 'curtain', '🙈'); box.appendChild(cur);
    G.stage.appendChild(box);
    const task = {
      text: 'Was fehlt?', speech: ['Schau dir alles gut an!'], locked: true, after: '',
      lines: ['Schau dir alles gut an!', 'Augen zu!', 'Was fehlt?'],
      async start(intro) {
        await Speech.say([...intro, 'Schau dir alles gut an!']);
        await sleep(1000 + n * 700);
        if (!still(task)) return;
        Speech.say('Augen zu!'); Sfx.whoosh(); cur.classList.add('down');
        await sleep(1400);
        if (!still(task)) return;
        const slot = h('span', 'slotq', '?');
        spans[mi].replaceWith(slot);
        if (d >= 4.5) { slot.remove(); shuffle($$('span', box).filter(s => !s.classList.contains('curtain'))).forEach(s => box.insertBefore(s, cur)); }
        cur.classList.remove('down'); Sfx.pop();
        await sleep(700);
        if (!still(task)) return;
        const visible = items.filter(e => e !== miss), unseen = KIM_ITEMS.filter(e => !items.includes(e));
        const wrong = d < 3.5 ? sample(visible, k - 1) : [...sample(visible, Math.ceil((k - 1) / 2)), ...sample(unseen, Math.floor((k - 1) / 2))];
        shuffle([miss, ...wrong]).forEach(e => G.option(e, e === miss, 'pic'));
        G.answers.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300 });
        task.onRight = () => { const s = spans[mi]; if (slot.isConnected) slot.replaceWith(s); else box.insertBefore(s, cur); s.animate([{ transform: 'scale(0)' }, { transform: 'scale(1.3)' }, { transform: 'scale(1)' }], { duration: 500 }); };
        task.speech = ['Was fehlt?']; task.locked = false;
        Speech.say('Was fehlt?'); G.armNudge();
      },
    };
    return task;
  },
  simon(d) {
    const len = lerpi(2, 5, d), speed = d < 3 ? 700 : d < 4.5 ? 560 : 460;
    let seq; do { seq = Array.from({ length: len }, () => rand(0, 3)); } while (seq.some((x, i) => i >= 2 && x === seq[i - 1] && x === seq[i - 2]));
    const grid = h('div', 'simon'), dots = h('div', 'simon-dots');
    const pads = SIMON_PADS.map((p, i) => {
      const b = h('button', 'pad', p.e); b.type = 'button'; b.style.background = p.c; b.disabled = true;
      onTap(b, () => tap(i)); grid.appendChild(b); return b;
    });
    seq.forEach(() => dots.appendChild(h('i')));
    G.stage.append(grid, dots);
    let pos = 0, help = false, playing = true;
    const renderDots = () => $$('i', dots).forEach((x, i) => x.classList.toggle('on', i < pos));
    const light = async (i, ms) => { pads[i].classList.add('lit'); Sfx.pad(i); await sleep(ms); pads[i].classList.remove('lit'); };
    const mark = () => { pads.forEach(p => p.classList.remove('hint')); if (help && pos < len) pads[seq[pos]].classList.add('hint'); };
    async function play() {
      playing = true; pads.forEach(p => { p.disabled = true; p.classList.remove('hint'); }); pos = 0; renderDots();
      await sleep(450);
      for (const i of seq) { if (!still(task)) return; await light(i, help ? speed + 200 : speed); await sleep(speed * .35); }
      if (!still(task)) return;
      playing = false; pads.forEach(p => { p.disabled = false; }); mark(); task.locked = false;
      Speech.say('Jetzt du!'); G.armNudge();
    }
    function tap(i) {
      if (playing || G.busy || !G.active) return;
      G.armNudge();
      if (i !== seq[pos]) { G.answer(false, pads[i], { keep: true }); return; }
      light(i, 320); pos++; renderDots();
      if (pos >= len) { playing = true; pads.forEach(p => { p.disabled = true; }); setTimeout(() => G.answer(true, pads[i]), 350); }
      else mark();
    }
    const task = {
      text: 'Mach es nach!', speech: ['Hör gut zu und schau genau hin!'], locked: true,
      lines: ['Hör gut zu und schau genau hin!', 'Jetzt du!', 'Hoppla! Ich zeige es dir nochmal.', 'Ich zeige dir, wo du tippen musst.'],
      wrongSay: () => ['Hoppla! Ich zeige es dir nochmal.'],
      hint() { help = true; },
      hintSpeech: ['Ich zeige dir, wo du tippen musst.'],
      after: 'Du hast gut aufgepasst!',
      repeat() { if (!playing) { task.locked = true; Speech.say('Hör gut zu und schau genau hin!').then(() => still(task) && play()); } },
      async start(intro) {
        await Speech.say([...intro, 'Hör gut zu und schau genau hin!']);
        if (still(task)) play();
      },
      async onWrong(info, p) {
        playing = true; task.locked = true; pads.forEach(b => { b.disabled = true; });
        await p; await sleep(250);
        if (still(task)) play();
      },
    };
    return task;
  },
  cups(d) {
    const n = d < 4 ? 3 : 4, swaps = lerpi(2, 7, d), dur = Math.round(720 - (d - 1) * 60);
    const field = h('div', 'cups'); field.style.setProperty('--n', n); field.style.setProperty('--dur', dur + 'ms');
    const slot = [...Array(n).keys()], star = rand(0, n - 1);
    const place = i => { wraps[i].style.left = ((slot[i] + .5) / n * 100) + '%'; };
    const hats = [], wraps = [];
    for (let i = 0; i < n; i++) {
      const w = h('div', 'cupw');
      if (i === star) w.appendChild(h('span', 'cup-star', '⭐'));
      const b = h('button', 'cup', '🎩'); b.type = 'button'; b.disabled = true;
      onTap(b, () => choose(i));
      w.appendChild(b); field.appendChild(w); hats.push(b); wraps.push(w);
    }
    wraps.forEach((_, i) => place(i));
    G.stage.appendChild(field);
    G.correctEl = hats[star];
    let ready = false;
    function choose(i) {
      if (!ready || G.busy || !G.active) return;
      hats[i].classList.add('lift'); G.armNudge();
      if (i === star) G.answer(true, hats[i]);
      else { hats[i].classList.add('empty'); G.answer(false, hats[i]); }
    }
    const task = {
      text: 'Wo ist der Stern?', speech: ['Unter welchem Hut ist der Stern?'], locked: true, after: '',
      lines: ['Pass gut auf, wo der Stern ist!', 'Unter welchem Hut ist der Stern?', 'Da ist er nicht. Probier es nochmal!'],
      wrongSay: () => ['Da ist er nicht. Probier es nochmal!'],
      hint() { hats[star].classList.add('hint'); },
      onRight() { burst(wraps[star], 12); },
      async start(intro) {
        hats[star].classList.add('lift');
        await Speech.say([...intro, 'Pass gut auf, wo der Stern ist!']);
        await sleep(500);
        if (!still(task)) return;
        hats[star].classList.remove('lift'); Sfx.pop();
        await sleep(700);
        for (let s = 0; s < swaps; s++) {
          if (!still(task)) return;
          const [a, b] = sample([...Array(n).keys()], 2);
          [slot[a], slot[b]] = [slot[b], slot[a]];
          wraps.forEach(w => w.classList.remove('front'));
          wraps[a].classList.add('front'); place(a); place(b);
          Sfx.note(520 + s * 40, 0, .12, 'sine', .06);
          await sleep(dur + 90);
        }
        if (!still(task)) return;
        ready = true; task.locked = false; hats.forEach(b => { b.disabled = false; });
        Speech.say('Unter welchem Hut ist der Stern?'); G.armNudge();
      },
    };
    return task;
  },
});

/* ================= Auswahl der Aufgaben ================= */
// Gewichte je Stufe (1 … 5): neue, schwerere Aufgabentypen kommen nach und nach dazu
const TYPES = {
  zahlen: [
    { count: 3, findnum: 2, feed: 2, compare: 2, dice: 2, order: 1, seq: 1 },
    { count: 2, findnum: 2, feed: 2, compare: 2, dice: 1, order: 2, seq: 2 },
    { count: 2, findnum: 1, feed: 2, compare: 1, dice: 1, order: 2, seq: 2, neighbors: 2 },
    { count: 2, findnum: 1, feed: 1, compare: 1, order: 2, seq: 3, neighbors: 3 },
    { count: 1, findnum: 1, feed: 1, compare: 1, order: 2, seq: 3, neighbors: 3 },
  ],
  rechnen: [
    { plusobj: 3, minus: 2, hide: 2, dice2: 1 },
    { plusobj: 3, minus: 3, hide: 2, dice2: 2 },
    { plusobj: 2, minus: 3, hide: 2, dice2: 2, plusnum: 2 },
    { plusobj: 1, minus: 2, hide: 2, dice2: 1, plusnum: 3, minusnum: 1 },
    { minus: 1, hide: 2, dice2: 1, plusnum: 4, minusnum: 3 },
  ],
  // Buchstaben und Silben (seit Version 2.2 ein Bereich)
  buchstaben: [
    { findletter: 3, anlaut: 3, picword: 1, namefirst: 1, syl_clap: 3, syl_join: 1 },
    { findletter: 2, anlaut: 3, picword: 2, rhyme: 2, namefirst: 1, syl_clap: 2, syl_join: 1, syl_tap: 1 },
    { findletter: 1, anlaut: 3, picword: 2, rhyme: 2, lower: 1, namefirst: 1, syl_clap: 1, syl_join: 1, syl_tap: 2, syl_find: 1 },
    { findletter: 1, anlaut: 2, picword: 3, rhyme: 2, lower: 2, namefirst: 1, syl_join: 1, syl_tap: 2, syl_find: 2 },
    { findletter: 1, anlaut: 2, picword: 3, rhyme: 2, lower: 3, syl_join: 1, syl_tap: 1, syl_find: 2 },
  ],
  formen: [
    { color: 3, shape: 3, pattern: 1, size: 2, shadow: 2 },
    { color: 2, shape: 3, pattern: 2, size: 1, shadow: 2, colorshape: 1 },
    { color: 1, shape: 2, colorshape: 2, pattern: 3, shadow: 2, corners: 1, countshape: 1 },
    { shape: 1, colorshape: 2, pattern: 3, shadow: 1, corners: 2, countshape: 2 },
    { colorshape: 2, pattern: 4, shadow: 1, corners: 2, countshape: 2 },
  ],
  passt: [
    { odd_cat: 3, odd_color: 2, odd_shape: 2, odd_numlet: 1 },
    { odd_cat: 3, odd_color: 2, odd_shape: 2, odd_numlet: 2, odd_count: 1 },
    { odd_cat: 3, odd_color: 1, odd_shape: 1, odd_numlet: 1, odd_count: 2, odd_letter: 2 },
    { odd_cat: 3, odd_color: 1, odd_shape: 1, odd_numlet: 1, odd_count: 2, odd_letter: 3 },
    { odd_cat: 3, odd_color: 1, odd_shape: 1, odd_numlet: 1, odd_count: 2, odd_letter: 3 },
  ],
  gedaechtnis: Array(5).fill({ memo: 3, kim: 2, simon: 2, cups: 2 }),
};
function chooseType(area, d, last) {
  const base = TYPES[area][band(d) - 1], w = Object.assign({}, base);
  if (!nameFirst() || last.includes('namefirst')) delete w.namefirst;
  const l1 = last[last.length - 1], l2 = last[last.length - 2];
  if (l1 && l1 === l2) delete w[l1];
  else if (l1 && w[l1]) w[l1] = w[l1] / 3;
  if (!Object.keys(w).length) return Object.keys(base)[0];
  return weighted(w);
}
// Für den Überraschungs-Modus: abwechselnd aus allen Bereichen
function mixArea(lastAreas) {
  const l = lastAreas[lastAreas.length - 1];
  return pick(AREAS.filter(a => a !== l));
}
