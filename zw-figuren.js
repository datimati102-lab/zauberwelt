/* Zauberwelt – Figuren: gezeichnete Tiere der Zauberwelt (statt Emojis), mit beweglichen Beinen, Flügeln und Flossen */
'use strict';

// Jede Figur ist eine Zeichnung (viewBox w × h), die nach links schaut und unten auf dem Boden steht.
// Bewegliche Teile tragen data-k (Art der Bewegung), data-p (Drehpunkt), data-a (Ausschlag) und data-ph (Takt).
const FIG = {};
const fig = (id, o) => { FIG[id] = Object.assign({ hk: 1, flip: true, wf: 0, stride: 1 }, o); };
const R = n => Math.round(n * 10) / 10;

/* ---------- Bausteine ---------- */
// dunklere Farbe für die abgewandte Seite (hinteres Bein, hinterer Flügel)
function dk(c, f = .8) {
  const n = parseInt(c.slice(1), 16);
  const r = Math.round((n >> 16) * f), g = Math.round(((n >> 8) & 255) * f), b = Math.round((n & 255) * f);
  return '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1);
}
// Licht von oben und Schatten unten (gemeinsamer Verlauf, siehe figDefs)
const V = d => `<path d="${d}" fill="url(#fgv)"/>`;
const VR = d => `<path d="${d}" fill="url(#fgr)"/>`;
const vol = (d, c, round) => `<path d="${d}" fill="${c}"/>${round ? VR(d) : V(d)}`;
const volE = (cx, cy, rx, ry, c) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${c}"/><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#fgr)"/>`;
// Auge (blinzelt); sc: weißer Augapfel
function eye(x, y, r, o = {}) {
  const sc = o.sc ? `<ellipse cx="${x}" cy="${y}" rx="${R(o.sc)}" ry="${R(o.sc * 1.05)}" fill="#fff"/>` : '';
  const ir = o.iris ? `<circle cx="${x}" cy="${y}" r="${R(r * 1.5)}" fill="${o.iris}"/>` : '';
  return `<g data-k="eye" data-p="${x},${y}">${sc}${ir}<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${R(r * (o.slit ? 1.6 : 1.08))}" fill="${o.c || '#24170f'}"/><circle cx="${R(x - r * .35)}" cy="${R(y - r * .4)}" r="${R(Math.max(.8, r * .38))}" fill="#fff"/></g>`;
}
// Bein mit Knie: Oberschenkel dreht um die Hüfte (x, y), der Unterschenkel um das Knie. Der Fuß steht bei y + l.
function leg(x, y, l, o = {}) {
  const w = o.w || 10, w2 = o.w2 || w * .66, c = o.c || '#8b5a2b', lc = o.lc || c;
  const kn = y + l * (o.kr || .5), bot = y + l, fh = o.paw ? w2 * .4 : (o.fh || w2 * .85);
  const foot = o.paw
    ? `<ellipse cx="${R(x - w2 * .3)}" cy="${R(bot - w2 * .42)}" rx="${R(w2 * .8)}" ry="${R(w2 * .45)}" fill="${o.pc || lc}"/>`
    : `<path d="M${R(x - w2 * .55)},${R(bot - fh)} L${R(x + w2 * .55)},${R(bot - fh)} L${R(x + w2 * .68)},${R(bot)} L${R(x - w2 * .78)},${R(bot)} Z" fill="${o.hc || '#3b2a20'}"/>`;
  const up = `<path d="M${R(x - w / 2)},${R(y - w * .5)} L${R(x + w / 2)},${R(y - w * .5)} L${R(x + w2 / 2)},${R(kn)} L${R(x - w2 / 2)},${R(kn)} Z" fill="${c}"/>`;
  const low = `<circle cx="${x}" cy="${R(kn)}" r="${R(w2 * .52)}" fill="${lc}"/><path d="M${R(x - w2 / 2)},${R(kn)} L${R(x + w2 / 2)},${R(kn)} L${R(x + w2 * .42)},${R(bot - fh)} L${R(x - w2 * .42)},${R(bot - fh)} Z" fill="${lc}"/>`;
  return `<g data-k="leg" data-p="${x},${y}" data-ph="${o.ph || 0}" data-a="${o.a ?? 22}">${up}<g data-k="knee" data-p="${x},${R(kn)}" data-ph="${o.ph || 0}" data-a="${o.ka ?? 28}">${low}${foot}</g></g>`;
}
// beweglicher Teil
const part = (k, px, py, a, inner, ph = 0, f) => `<g data-k="${k}" data-p="${px},${py}" data-a="${a}" data-ph="${ph}"${f ? ` data-f="${f}"` : ''}>${inner}</g>`;
// Stern mit vier Zacken (Glitzer)
const star4 = (x, y, r, c) => `<path d="M${x},${R(y - r)} Q${x},${y} ${R(x + r)},${y} Q${x},${y} ${x},${R(y + r)} Q${x},${y} ${R(x - r)},${y} Q${x},${y} ${x},${R(y - r)} Z" fill="${c}"/>`;
// Stern mit fünf Zacken
function star5(x, y, r, c, ri = .45) {
  let d = '';
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * ri : r; d += (i ? 'L' : 'M') + R(x + Math.cos(a) * rr) + ',' + R(y + Math.sin(a) * rr); }
  return `<path d="${d}Z" fill="${c}" stroke-linejoin="round"/>`;
}

/* ---------- Pferd und Einhorn ---------- */
function horse(o) {
  const c = o.c, f = dk(c, .84), mane = o.mane, hoof = o.hoof || '#3b2a20', L = (x, ph, far) => leg(x, 104, 66, { w: 17, w2: 9, c: far ? f : c, hc: hoof, ph, a: 24, ka: 34 });
  const maneD = 'M54,18 C64,24 66,40 72,52 C76,60 84,64 94,66 L86,73 C74,69 63,61 57,51 C52,42 49,34 45,26 Z';
  const tailD = 'M172,74 C191,79 195,104 189,133 C187,143 176,145 175,135 C178,114 176,95 165,85 Z';
  const maneL = mane.map((m, i) => `<path d="${maneD}" fill="${m}" transform="translate(${i * -2.5},${i * 3})"/>`).join('');
  const tailL = mane.map((m, i) => `<path d="${tailD}" fill="${m}" transform="translate(${i * 3},${i * 2})"/>`).join('');
  const horn = o.horn ? `<path d="M41,22 L27,1 L48,18 Z" fill="#f6d365"/><path d="M33,9 L40,7 M36,14 L44,11 M30,4 L35,3" stroke="#d9a22c" stroke-width="1.6" stroke-linecap="round"/>` : '';
  const blush = o.horn ? `<ellipse cx="29" cy="50" rx="5" ry="3" fill="#f9a8d4" opacity=".6"/>` : '';
  const blaze = o.blaze ? `<path d="M33,27 C28,35 22,44 16,52 L19,55 C26,47 32,37 37,29 Z" fill="#fff" opacity=".9"/>` : '';
  return `${L(80, .5, 1)}${L(142, 0, 1)}
    ${part('tail', 168, 77, 7, tailL, 0, .55)}
    ${L(68, 0)}${L(154, .5)}
    ${part('bob', 0, 0, 2, `${vol('M53,88 C55,71 70,64 88,66 L136,66 C158,64 176,72 177,92 C178,108 168,118 152,118 L88,118 C70,118 56,112 53,100 Z', c)}
      ${part('head', 68, 92, 3, `${vol('M56,98 C46,80 42,60 40,44 L62,34 C64,50 72,64 90,70 Z', c)}
        <path d="M44,20 L46,6 L52,18 Z" fill="${f}"/>
        ${vol('M58,22 C60,32 56,40 50,46 L30,66 C24,72 12,72 9,64 C6,57 10,52 16,48 L34,24 C38,16 54,14 58,22 Z', c)}
        ${blaze}${horn}
        <path d="M50,20 L56,4 L61,21 Z" fill="${c}"/><path d="M53,17 L56,8 L58,18 Z" fill="${o.earIn || dk(c, .7)}"/>
        ${maneL}<path d="M40,21 C34,25 31,30 32,35 C36,31 41,28 46,26 Z" fill="${mane[0]}"/>
        ${eye(37, 34, 3.3)}${o.horn ? '<path d="M33,30 L31,28 M35,29.5 L34,27" stroke="#24170f" stroke-width="1.2" stroke-linecap="round"/>' : ''}
        <ellipse cx="14" cy="58" rx="2.3" ry="1.7" fill="#3b2a20"/><path d="M10,64 Q16,67 23,65" stroke="#3b2a20" stroke-width="1.4" fill="none" stroke-linecap="round"/>${blush}`)}`)}`;
}
fig('pferd', { w: 200, h: 170, stride: 1.1, s: horse({ c: '#9c5a33', mane: ['#3e2617'], blaze: true }) });
fig('einhorn', { w: 200, h: 170, stride: 1.1, s: horse({ c: '#fbf8ff', mane: ['#f9a8d4', '#c4b5fd', '#93c5fd'], hoof: '#e9b949', horn: true, earIn: '#f9c6e0' }) });

/* ---------- Hund, Katze, Fuchs ---------- */
fig('hund', { w: 150, h: 110, stride: .9, s: (() => {
  const c = '#d9a066', f = dk(c, .84), L = (x, ph, far) => leg(x, 70, 40, { w: 13, w2: 8, c: far ? f : c, paw: 1, ph, a: 26, ka: 30 });
  return `${L(64, .5, 1)}${L(108, 0, 1)}
    ${part('wag', 134, 52, 14, `<path d="M134,54 C140,44 144,34 148,24 C149,20 145,18 143,22 C139,32 134,40 128,48 Z" fill="${c}"/>`, 0, 2.4)}
    ${L(54, 0)}${L(118, .5)}
    ${part('bob', 0, 0, 1.5, `${vol('M40,58 C42,46 56,42 72,43 L112,43 C128,42 138,50 138,62 C138,74 128,80 116,80 L60,80 C46,80 38,72 40,58 Z', c)}
      ${part('head', 52, 60, 4, `${vol('M40,62 C38,52 38,42 40,34 L60,32 C60,40 62,46 72,48 Z', c)}
        <path d="M38,64 C40,72 46,78 56,80 L62,62 C56,56 46,55 38,64 Z" fill="#fff3e0"/>
        ${vol('M22,14 C34,6 52,10 56,24 C58,34 54,44 46,48 L24,52 C14,54 6,50 5,43 C4,37 9,33 16,33 C15,26 17,19 22,14 Z', c, 1)}
        <path d="M6,42 C10,48 18,51 26,50 L24,52 C14,54 6,50 5,43 Z" fill="#fff3e0"/>
        ${part('tail', 42, 14, 6, `<path d="M40,12 C50,10 58,18 56,32 C55,42 47,44 45,36 C42,28 38,20 40,12 Z" fill="#a8743f"/>`, .3, .5)}
        <ellipse cx="7.5" cy="38" rx="4" ry="3.2" fill="#2a1b12"/><path d="M8,45 Q16,49 24,47" stroke="#2a1b12" stroke-width="1.5" fill="none" stroke-linecap="round"/>
        ${eye(27, 26, 3)}`)}`)}`;
})() });

fig('katze', { w: 140, h: 100, stride: .85, s: (() => {
  const c = '#f4a259', f = dk(c, .84), L = (x, ph, far) => leg(x, 64, 36, { w: 10, w2: 7, c: far ? f : c, pc: far ? f : '#fff4e6', paw: 1, ph, a: 24, ka: 28 });
  const stripes = [70, 84, 98].map(x => `<path d="M${x},45 C${x + 2},53 ${x},61 ${x - 4},68" stroke="#d9822b" stroke-width="4" fill="none" stroke-linecap="round"/>`).join('');
  return `${L(60, .5, 1)}${L(102, 0, 1)}
    ${part('tail', 124, 54, 10, `<path d="M124,56 C138,54 146,40 141,22 C139,15 132,15 133,22 C137,34 133,44 120,48 Z" fill="${c}"/>`, 0, .5)}
    ${L(50, 0)}${L(112, .5)}
    ${part('bob', 0, 0, 1.2, `${vol('M38,54 C40,44 54,42 70,43 L106,44 C120,44 128,50 128,60 C128,70 120,74 108,74 L56,74 C44,74 37,66 38,54 Z', c)}${stripes}
      ${part('head', 44, 56, 3, `<path d="M36,48 L52,46 L58,62 L42,64 Z" fill="${c}"/>
        <path d="M34,18 L42,2 L48,24 Z" fill="${f}"/>
        ${vol('M12,34 C12,22 22,16 32,16 C42,16 50,24 50,35 C50,46 42,54 31,54 C20,54 12,46 12,34 Z', c, 1)}
        <path d="M16,24 L18,4 L32,16 Z" fill="${c}"/><path d="M20,19 L21,9 L28,15 Z" fill="#f5a5b8"/>
        <path d="M30,18 C32,22 34,24 38,24 M36,17 C38,21 40,22 44,23" stroke="#d9822b" stroke-width="2.5" fill="none" stroke-linecap="round"/>
        <path d="M12,40 C16,48 24,52 30,50 C24,46 18,42 12,40 Z" fill="#fff4e6"/>
        <g data-k="eye" data-p="24,32"><ellipse cx="24" cy="32" rx="3.8" ry="4.4" fill="#7cc35a"/><ellipse cx="23.6" cy="32" rx="1.3" ry="3.4" fill="#1c140e"/><circle cx="22.8" cy="30.4" r="1" fill="#fff"/></g>
        <path d="M11.5,37.5 L16,37.5 L13.8,40.5 Z" fill="#e88a9a"/><path d="M13.8,40.5 Q14,44 18,44.5 M13.8,40.5 Q13,44 9.5,43.5" stroke="#8a5a3a" stroke-width="1.2" fill="none" stroke-linecap="round"/>
        <path d="M12,41 L1,38 M12,42.5 L1,44 M16,42 L5,47" stroke="#fff" stroke-width=".9" stroke-linecap="round" opacity=".9"/>`)}`)}`;
})() });

fig('fuchs', { w: 165, h: 100, stride: .95, s: (() => {
  const c = '#e8742a', f = dk(c, .84), L = (x, ph, far) => leg(x, 64, 36, { w: 10, w2: 6, c: far ? f : c, lc: '#3a2418', paw: 1, ph, a: 24, ka: 30 });
  return `${L(60, .5, 1)}${L(106, 0, 1)}
    ${part('tail', 128, 54, 5, `${vol('M128,52 C146,45 162,50 164,62 C165,70 156,74 148,72 C140,70 133,64 125,62 Z', c)}<path d="M152,52 C160,54 165,60 164,66 C162,72 156,73 151,72 C156,66 156,58 152,52 Z" fill="#fff8ee"/>`, 0, .6)}
    ${L(50, 0)}${L(116, .5)}
    ${part('bob', 0, 0, 1.2, `${vol('M38,54 C40,44 54,41 70,42 L110,42 C124,42 132,48 132,58 C132,68 124,73 112,73 L56,73 C44,73 37,66 38,54 Z', c)}
      <path d="M38,56 C40,64 46,70 54,72 L58,58 C52,52 44,50 38,56 Z" fill="#fff8ee"/>
      ${part('head', 46, 56, 3, `<path d="M36,46 L54,44 L58,58 L40,60 Z" fill="${c}"/>
        <path d="M38,18 L44,2 L50,20 Z" fill="${f}"/>
        ${vol('M24,18 C34,12 48,16 52,26 C54,34 50,42 42,46 L8,46 C4,46 2,43 4,41 L22,32 C20,26 20,22 24,18 Z', c, 1)}
        <path d="M5,44 L40,44 C36,49 26,51 16,49 C10,48 7,46 5,44 Z" fill="#fff8ee"/>
        <path d="M27,21 L30,2 L42,16 Z" fill="${c}"/><path d="M29,8 L30,2 L34.5,7 Z" fill="#3a2418"/>
        <circle cx="4.5" cy="42" r="3" fill="#2a1b12"/>${eye(28, 28, 2.6, { c: '#3a2418' })}`)}`)}`;
})() });

fig('reh', { w: 150, h: 150, stride: 1, s: (() => {
  const c = '#a8693a', f = dk(c, .84), L = (x, ph, far) => leg(x, 92, 58, { w: 11, w2: 5, c: far ? f : c, hc: '#2e2018', ph, a: 24, ka: 34 });
  return `${L(60, .5, 1)}${L(102, 0, 1)}${L(50, 0)}${L(112, .5)}
    ${part('bob', 0, 0, 1.5, `${vol('M40,80 C42,68 56,64 72,65 L108,65 C124,64 132,72 132,84 C132,96 124,102 112,102 L58,102 C46,102 38,94 40,80 Z', c)}
      <path d="M124,70 C132,74 134,86 130,95 C126,90 123,80 124,70 Z" fill="#f5efe6"/>
      ${part('head', 52, 84, 3, `${vol('M42,86 C38,70 36,54 34,40 L52,36 C54,50 58,64 70,70 Z', c)}
        <path d="M40,82 C38,70 37,60 37,52 L42,52 C42,62 44,72 46,80 Z" fill="#f5efe6" opacity=".8"/>
        ${part('tail', 42, 24, 6, `<path d="M38,20 C38,8 46,2 52,6 C50,14 46,20 40,24 Z" fill="${f}"/>`, .4, .3)}
        ${vol('M30,20 C40,14 54,20 56,32 C56,40 50,44 44,46 L20,54 C14,56 8,54 8,48 C8,42 12,40 18,38 L26,26 C27,23 28,21 30,20 Z', c, 1)}
        ${part('tail', 46, 26, 6, `<path d="M44,22 C48,8 60,4 64,10 C62,20 54,26 46,28 Z" fill="${c}"/><path d="M47,21 C50,12 57,9 60,12 C58,18 53,22 48,24 Z" fill="#e8c9a8"/>`, 0, .3)}
        <path d="M9,48 C12,52 18,53 24,51 L20,54 C14,56 8,54 8,48 Z" fill="#f5efe6"/>
        <ellipse cx="10.5" cy="47" rx="3" ry="2.4" fill="#1f1510"/>${eye(31, 32, 3.6)}`)}`)}`;
})() });

fig('schaf', { w: 140, h: 110, stride: .8, s: (() => {
  const c = '#3a3330', L = (x, ph, far) => leg(x, 74, 36, { w: 8, w2: 6, c: far ? '#2a2422' : c, hc: '#1c1716', ph, a: 22, ka: 26 });
  const wool = [[40, 50, 16], [56, 38, 18], [76, 34, 19], [96, 36, 18], [114, 46, 16], [124, 60, 14], [110, 74, 15], [86, 78, 16], [62, 78, 16], [42, 70, 15]]
    .map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#f6f2ea"/>`).join('');
  return `${L(56, .5, 1)}${L(98, 0, 1)}${L(46, 0)}${L(108, .5)}
    ${part('bob', 0, 0, 1, `<ellipse cx="80" cy="58" rx="48" ry="26" fill="#f6f2ea"/>${wool}<ellipse cx="80" cy="56" rx="56" ry="36" fill="url(#fgr)"/>
      ${part('head', 44, 50, 5, `${vol('M14,40 C14,30 24,24 34,26 C42,28 46,36 44,46 C42,56 32,62 22,60 C14,58 12,50 14,40 Z', c, 1)}
        <path d="M32,31 C40,26 48,26 52,30 C48,35 40,37 33,35 Z" fill="#4a423e"/>
        <circle cx="30" cy="25" r="8" fill="#f6f2ea"/><circle cx="38" cy="28" r="7" fill="#f6f2ea"/>
        <circle cx="22" cy="40" r="3.2" fill="#fff"/>${eye(21.6, 40.2, 1.9)}
        <path d="M15,52 Q18,55 22,53" stroke="#6b605a" stroke-width="1.3" fill="none" stroke-linecap="round"/>`, 0)}`)}`;
})() });

/* ---------- Hüpfer: Hase, Frosch, Eichhörnchen, Küken ---------- */
fig('hase', { w: 110, h: 98, hk: .85, s: (() => {
  const c = '#c8a98a', f = dk(c, .84);
  const hind = col => `<ellipse cx="80" cy="78" rx="16" ry="14" fill="${col}"/><path d="M70,88 L100,92 C104,93 104,98 100,98 L68,98 C63,98 63,90 70,88 Z" fill="${col}"/>`;
  const front = col => `<path d="M42,72 L50,72 L48,95 L40,95 Z" fill="${col}"/><ellipse cx="42" cy="95" rx="5.5" ry="3" fill="${col}"/>`;
  return `${part('hop', 74, 78, -36, hind(f))}${part('hop', 52, 74, 30, front(f))}
    ${part('tail', 38, 26, 5, `<path d="M38,24 C38,8 44,1 50,4 C55,8 49,18 44,26 Z" fill="${f}"/>`, .4, .4)}
    <circle cx="100" cy="70" r="9" fill="#fff"/><circle cx="100" cy="70" r="9" fill="url(#fgr)"/>
    ${vol('M34,60 C36,46 50,40 66,42 C84,44 98,56 98,72 C98,86 88,94 74,94 L50,94 C38,94 32,82 34,60 Z', c)}
    <path d="M40,74 C44,86 52,92 62,92 L66,80 C58,76 48,72 40,74 Z" fill="#efe2d2"/>
    ${part('hop', 80, 78, -36, hind(c))}${part('hop', 46, 74, 30, front(c))}
    ${part('head', 40, 56, 3, `${vol('M14,38 C14,26 26,20 38,22 C50,24 56,34 54,46 C52,56 42,62 30,62 C20,62 14,52 14,38 Z', c, 1)}
      ${part('tail', 34, 26, 5, `<path d="M29,26 C25,11 27,2 33,2 C39,3 40,14 38,26 Z" fill="${c}"/><path d="M31,22 C29,12 30,6 33,6 C36,7 36,14 35.5,22 Z" fill="#f2b6c4"/>`, 0, .4)}
      ${eye(26, 37, 3.2)}<circle cx="14.5" cy="44" r="2.2" fill="#e88a9a"/>
      <path d="M15,46 Q17,50 21,49" stroke="#7a5a44" stroke-width="1.2" fill="none" stroke-linecap="round"/>
      <path d="M16,45 L4,42 M16,46.5 L5,49" stroke="#fff" stroke-width=".8" opacity=".9"/>`)}`;
})() });

fig('frosch', { w: 100, h: 78, s: (() => {
  const c = '#5cb85c', f = dk(c, .82);
  const hind = col => `<ellipse cx="70" cy="58" rx="16" ry="11" fill="${col}" transform="rotate(-20 70 58)"/><path d="M56,70 L86,72 C91,73 91,78 86,78 L56,78 C50,78 50,70 56,70 Z" fill="${col}"/>`;
  return `${part('hop', 66, 58, -42, hind(f))}
    ${vol('M22,44 C22,30 36,22 52,22 C70,22 84,32 86,48 C88,62 78,72 62,72 L40,72 C28,72 22,58 22,44 Z', c)}
    <path d="M24,52 C30,64 42,70 56,70 C50,62 40,56 24,52 Z" fill="#d4f1a8"/>
    <circle cx="60" cy="36" r="3.5" fill="${f}" opacity=".6"/><circle cx="72" cy="44" r="3" fill="${f}" opacity=".6"/><circle cx="50" cy="30" r="2.5" fill="${f}" opacity=".6"/>
    ${part('hop', 70, 58, -42, hind(c))}
    ${part('hop', 34, 62, 24, `<path d="M31,60 L38,60 L36,76 L29,76 Z" fill="${c}"/><path d="M24,77 L40,77 L38,74 L26,74 Z" fill="${c}"/>`)}
    <circle cx="32" cy="24" r="10" fill="${c}"/><circle cx="48" cy="20" r="10" fill="${c}"/>
    ${eye(32, 23, 3.4, { sc: 6.5 })}${eye(48, 19, 3.4, { sc: 6.5 })}
    <path d="M18,44 Q32,54 50,50" stroke="#2f6b2f" stroke-width="2" fill="none" stroke-linecap="round"/>
    <circle cx="20" cy="34" r="1.2" fill="#2f6b2f"/>`;
})() });

fig('eichhoernchen', { w: 110, h: 100, hk: .9, s: (() => {
  const c = '#c0612b', f = dk(c, .84);
  return `${part('tail', 76, 84, 6, `${vol('M76,90 C96,88 108,72 104,50 C102,30 88,18 76,22 C66,25 66,36 73,40 C85,40 92,52 88,66 C86,76 80,80 70,80 Z', c)}<path d="M84,34 C92,40 96,52 94,64 M78,28 C84,30 88,34 90,40" stroke="#e08a52" stroke-width="3" fill="none" stroke-linecap="round" opacity=".7"/>`, 0, .45)}
    ${part('hop', 60, 82, -34, `<ellipse cx="60" cy="82" rx="12" ry="10" fill="${f}"/><path d="M50,92 L74,95 C78,96 78,100 74,100 L50,100 Z" fill="${f}"/>`)}
    ${vol('M40,70 C38,56 48,46 62,48 C74,50 82,60 82,74 C82,88 74,96 62,96 L48,96 C40,96 38,84 40,70 Z', c)}
    <path d="M42,72 C42,84 48,94 58,94 C56,84 52,76 42,72 Z" fill="#f4dfc0"/>
    ${part('hop', 66, 82, -34, `<ellipse cx="66" cy="82" rx="13" ry="11" fill="${c}"/><path d="M55,92 L80,95 C84,96 84,100 80,100 L54,100 Z" fill="${c}"/>`)}
    ${part('hop', 44, 72, 26, `<path d="M40,70 L47,70 L46,86 L39,86 Z" fill="${c}"/><ellipse cx="41" cy="86" rx="4.5" ry="3" fill="${c}"/><circle cx="38" cy="83" r="4" fill="#9b6a3a"/>`)}
    ${part('head', 46, 64, 4, `${vol('M22,46 C22,34 32,28 42,30 C52,32 56,42 54,52 C52,60 44,64 36,64 C28,64 22,56 22,46 Z', c, 1)}
      <path d="M38,32 L42,15 L48,30 Z" fill="${c}"/><path d="M41,16 L42,10 L44,17 Z" fill="${f}"/>
      <path d="M23,50 C26,58 32,62 40,62 C36,56 30,52 23,50 Z" fill="#f4dfc0"/>
      ${eye(34, 44, 3.3)}<circle cx="23" cy="50" r="2.1" fill="#2a1b12"/>`)}`;
})() });

fig('kueken', { w: 62, h: 64, stride: .6, s: (() => {
  const c = '#ffd84d', L = (x, ph) => part('leg', x, 56, 26, `<path d="M${x - 1.2},56 L${x + 1.2},56 L${x + 1},63 L${x - 1},63 Z" fill="#f08a24"/><path d="M${x - 5},64 L${x + 3},64 L${x + 1},61.5 L${x - 3},61.5 Z" fill="#f08a24"/>`, ph);
  return `${L(36, .5)}${L(28, 0)}
    ${volE(34, 42, 19, 17, c)}
    <circle cx="22" cy="24" r="13" fill="${c}"/><circle cx="22" cy="24" r="13" fill="url(#fgr)"/>
    <ellipse cx="20" cy="9" rx="2.2" ry="4.5" fill="${c}" transform="rotate(-25 20 9)"/><ellipse cx="24" cy="8" rx="2.2" ry="5" fill="${c}" transform="rotate(10 24 8)"/>
    ${part('wing', 38, 38, 14, `<ellipse cx="42" cy="44" rx="11" ry="7" fill="#f2c230" transform="rotate(-25 42 44)"/>`, 0)}
    <path d="M8,24 L15,20 L15,28 Z" fill="#f08a24"/>${eye(18, 20, 2.4)}
    <ellipse cx="17" cy="28" rx="3" ry="2" fill="#f7a8a8" opacity=".6"/>`;
})() });

/* ---------- Krabbeltiere ---------- */
function spikes(cx, cy, rx, ry, n, len, c, tip) {
  let s = '';
  for (let i = 0; i <= n; i++) {
    const a = Math.PI + i / n * Math.PI, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry, nx = Math.cos(a), ny = Math.sin(a);
    const tx = x + nx * len + (i % 2 ? 4 : -4), ty = y + ny * len, b = 5;
    s += `<path d="M${R(x - ny * b)},${R(y + nx * b)} L${R(tx)},${R(ty)} L${R(x + ny * b)},${R(y - nx * b)} Z" fill="${c}"/><circle cx="${R(tx)}" cy="${R(ty)}" r="1.3" fill="${tip}"/>`;
  }
  return s;
}
fig('igel', { w: 112, h: 72, hk: .9, stride: .5, s: (() => {
  const L = (x, ph, far) => leg(x, 58, 14, { w: 7, w2: 5, c: far ? '#4a3020' : '#5a3b22', paw: 1, ph, a: 30, ka: 18 });
  return `${L(42, .5, 1)}${L(84, 0, 1)}${L(36, 0)}${L(92, .5)}
    ${part('bob', 0, 0, 1, `${spikes(66, 56, 38, 34, 22, 12, '#5a3b22', '#d9b98a')}
      ${vol('M28,58 C28,34 46,20 66,20 C88,20 104,36 104,58 Z', '#7a5233')}
      ${spikes(70, 56, 26, 22, 12, 9, '#4a3020', '#e8cfa6')}
      ${vol('M8,52 C10,40 22,34 34,36 L42,56 C32,60 18,60 8,56 Z', '#e8cfa6', 1)}
      <circle cx="6.5" cy="53" r="3.2" fill="#1f140d"/>${eye(22, 44, 2.6)}
      <path d="M30,37 C32,32 37,31 38,36 Z" fill="#c9a27a"/>`)}`;
})() });

fig('schildkroete', { w: 130, h: 76, hk: .85, stride: .45, s: (() => {
  const c = '#8fb35e', f = dk(c, .84), L = (x, ph, far) => leg(x, 54, 22, { w: 14, w2: 12, c: far ? f : c, paw: 1, ph, a: 16, ka: 8 });
  return `${L(50, .5, 1)}${L(92, 0, 1)}
    <path d="M114,52 L126,56 L114,58 Z" fill="${c}"/>
    ${L(40, 0)}${L(102, .5)}
    ${part('head', 32, 50, 4, `${vol('M32,46 L14,40 C8,38 2,42 2,48 C2,54 8,58 16,56 L34,54 Z', c, 1)}${eye(10, 46, 2.6)}
      <path d="M3,50 Q7,53 12,52" stroke="#4a6b2a" stroke-width="1.3" fill="none" stroke-linecap="round"/>`)}
    ${vol('M30,50 C32,24 54,12 74,12 C96,12 114,26 116,50 Z', '#5d8c3a', 1)}
    <path d="M58,22 L74,17 L90,22 L92,36 L74,42 L56,36 Z M40,44 L56,36 M108,44 L92,36 M74,42 L74,50 M58,22 L48,30 M90,22 L100,30" fill="#6f9f46" stroke="#3f6326" stroke-width="2.4" stroke-linejoin="round"/>
    <path d="M26,50 L120,50 C118,56 112,58 106,58 L38,58 C32,58 28,56 26,50 Z" fill="#4b7530"/>`;
})() });

fig('marienkaefer', { w: 72, h: 46, hk: .8, stride: .35, s: (() => {
  const L = (x, ph) => leg(x, 37, 9, { w: 3.2, w2: 2.4, c: '#1c1714', paw: 1, ph, a: 30, ka: 18 });
  return `${L(30, .5)}${L(44, 0)}${L(56, .5)}
    <path d="M8,26 C4,20 2,16 1,12 M12,24 C10,18 10,14 11,10" stroke="#1c1714" stroke-width="1.5" fill="none" stroke-linecap="round"/>
    ${vol('M6,36 C6,27 12,22 19,24 L21,37 L6,37 Z', '#1c1714', 1)}<circle cx="13" cy="27" r="2" fill="#fff"/>
    ${vol('M14,38 C14,20 26,10 42,10 C58,10 68,22 68,38 Z', '#e2231a', 1)}
    <circle cx="30" cy="22" r="4" fill="#1c1714"/><circle cx="46" cy="17" r="4.5" fill="#1c1714"/><circle cx="58" cy="28" r="4" fill="#1c1714"/><circle cx="38" cy="32" r="3.5" fill="#1c1714"/>
    <ellipse cx="34" cy="16" rx="6" ry="3" fill="#fff" opacity=".35" transform="rotate(-20 34 16)"/>`;
})() });

fig('schnecke', { w: 104, h: 70, hk: .8, stride: .5, s: `
    ${part('sx', 96, 66, .06, `${vol('M10,62 C10,50 18,44 26,44 L84,52 C92,54 100,58 100,64 C100,68 96,70 90,70 L16,70 C12,70 10,66 10,62 Z', '#d9c09a')}`)}
    ${part('tail', 18, 42, 8, `<path d="M17,42 L11,22 M22,43 L25,23" stroke="#c9ac82" stroke-width="3" stroke-linecap="round"/><circle cx="11" cy="21" r="3" fill="#3a2a1a"/><circle cx="25" cy="22" r="3" fill="#3a2a1a"/>`, 0, .5)}
    ${vol('M10,62 C8,50 12,40 20,38 C28,36 32,44 30,52 Z', '#d9c09a', 1)}
    ${eye(17, 46, 1.6)}<path d="M12,54 Q15,57 19,55" stroke="#8a6a44" stroke-width="1.1" fill="none" stroke-linecap="round"/>
    ${volE(62, 38, 25, 24, '#c98a3d')}
    <path d="M63,39 m-3,0 a4,4 0 1,1 4,4 a8,8 0 1,1 -10,-10 a14,14 0 1,1 18,18 a19,19 0 0,1 -24,-6" stroke="#8a5521" stroke-width="3" fill="none" stroke-linecap="round"/>` });

fig('krabbe', { w: 120, h: 78, hk: .8, flip: false, stride: .5, s: (() => {
  const c = '#e4572e', d = '#c4431f';
  const legs = [[38, 50, -1, 0], [36, 56, -1, .5], [38, 62, -1, 0], [82, 50, 1, .5], [84, 56, 1, 0], [82, 62, 1, .5]]
    .map(([x, y, s, ph]) => part('leg', x, y, 12, `<path d="M${x},${y} L${x + s * 14},${y + 8} L${x + s * 20},${R(78 - (y - 50) * .2)}" stroke="${d}" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`, ph)).join('');
  const claw = (x, s, ph) => part('tail', x, 40, 10, `<path d="M${x},42 C${x + s * 10},36 ${x + s * 16},30 ${x + s * 18},24" stroke="${c}" stroke-width="7" fill="none" stroke-linecap="round"/>
      <path d="M${x + s * 18},28 C${x + s * 30},26 ${x + s * 30},12 ${x + s * 22},8 C${x + s * 22},14 ${x + s * 20},18 ${x + s * 14},20 Z" fill="${c}"/>
      <path d="M${x + s * 16},22 C${x + s * 16},12 ${x + s * 12},6 ${x + s * 6},8 C${x + s * 10},12 ${x + s * 12},18 ${x + s * 12},24 Z" fill="${d}"/>`, ph, .7);
  return `${legs}${claw(36, -1, 0)}${claw(84, 1, .5)}
    <path d="M52,28 L48,14 M68,28 L72,14" stroke="${d}" stroke-width="3" stroke-linecap="round"/>
    ${eye(48, 13, 2.4, { sc: 4.6 })}${eye(72, 13, 2.4, { sc: 4.6 })}
    ${volE(60, 46, 30, 20, c)}
    <path d="M50,52 Q60,58 70,52" stroke="#7a2410" stroke-width="2" fill="none" stroke-linecap="round"/>
    <circle cx="44" cy="40" r="2" fill="#f08a6a"/><circle cx="76" cy="40" r="2" fill="#f08a6a"/>`;
})() });

/* ---------- Vögel ---------- */
fig('vogel', { w: 84, h: 58, wf: 4, s: (() => {
  const wing = col => `<path d="M40,24 C46,8 58,2 72,4 C66,12 60,20 48,28 Z" fill="${col}"/><path d="M46,20 C52,12 60,8 68,7" stroke="#fff" stroke-width="1.2" opacity=".5" fill="none"/>`;
  return `${part('wing', 42, 25, 45, wing('#2b5fae'))}
    <path d="M60,30 L82,26 L80,37 L62,38 Z" fill="#3b6db3"/>
    ${vol('M18,26 C20,16 32,12 44,14 C58,16 66,26 64,34 C62,42 50,46 38,44 C28,44 18,38 18,26 Z', '#8aa35a')}
    <path d="M20,32 C28,42 42,46 56,42 C46,36 34,34 20,32 Z" fill="#f5d33f"/>
    <circle cx="22" cy="24" r="11" fill="#f5d33f"/>
    <path d="M12,20 C14,12 24,10 32,15 C30,18 22,19 12,20 Z" fill="#2f7fd0"/>
    <ellipse cx="25" cy="29.5" rx="6" ry="3.8" fill="#fff"/>
    ${eye(18, 22.5, 2.3)}<path d="M9,24 L13.5,22 L13.5,26.5 Z" fill="#2a2a2a"/>
    ${part('wing', 42, 25, 45, wing('#3b7ad1'))}`;
})() });

fig('papagei', { w: 140, h: 84, wf: 2.8, s: (() => {
  const wing = (a, b, c) => `<path d="M44,28 C50,10 70,3 94,6 C84,12 76,20 62,32 Z" fill="${a}"/><path d="M50,24 C58,12 72,8 88,8 C80,13 72,19 62,28 Z" fill="${b}"/><path d="M48,27 C54,20 60,16 68,13" stroke="${c}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  return `${part('wing', 46, 28, 40, wing('#1f55a8', '#2a6fd1', '#d9a72a'))}
    <path d="M72,38 L138,46 L136,52 L72,48 Z" fill="#e0312f"/><path d="M110,43 L138,46 L136,52 L110,50 Z" fill="#2a6fd1"/>
    ${vol('M22,32 C24,20 36,16 50,18 C66,20 78,30 78,40 C78,50 66,54 54,52 C38,52 22,46 22,32 Z', '#e0312f')}
    <circle cx="26" cy="28" r="12" fill="#e0312f"/>
    <ellipse cx="24" cy="29" rx="7" ry="6" fill="#f4efe7"/><path d="M19,27 L28,27 M20,31 L28,31" stroke="#c9b9a6" stroke-width=".8"/>
    <path d="M8,30 C8,22 16,18 22,22 L22,34 C18,38 12,38 8,30 Z" fill="#efe4d0"/><path d="M12,33 C14,37 19,37 22,34 L20,31 Z" fill="#2a2420"/>
    ${eye(24, 26, 2.2, { iris: '#f6e7a8' })}
    ${part('wing', 46, 28, 40, wing('#2a6fd1', '#3b82f6', '#f6c23e'))}`;
})() });

fig('eule', { w: 84, h: 104, flip: false, s: `
    <path d="M30,96 L28,104 M34,96 L34,104 M50,96 L50,104 M54,96 L56,104" stroke="#e0a43a" stroke-width="3" stroke-linecap="round"/>
    ${part('wing', 18, 52, -6, `<path d="M14,50 C6,62 8,84 22,92 C18,78 18,62 20,52 Z" fill="#6f5236"/>`)}
    ${part('wing', 66, 52, 6, `<path d="M70,50 C78,62 76,84 62,92 C66,78 66,62 64,52 Z" fill="#6f5236"/>`)}
    ${vol('M14,60 C14,34 26,22 42,22 C58,22 70,34 70,60 C70,84 58,98 42,98 C26,98 14,84 14,60 Z', '#8a6a48', 1)}
    <ellipse cx="42" cy="72" rx="18" ry="22" fill="#d9c3a0"/>
    <path d="M34,62 l4,4 4,-4 4,4 4,-4 M32,72 l4,4 4,-4 4,4 4,-4 4,4 M34,82 l4,4 4,-4 4,4 4,-4" stroke="#8a6a48" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    ${part('head', 42, 60, 8, `<path d="M20,28 L18,10 L32,22 Z M64,28 L66,10 L52,22 Z" fill="#8a6a48"/>
      <circle cx="31" cy="40" r="13" fill="#eadcc4"/><circle cx="53" cy="40" r="13" fill="#eadcc4"/>
      ${eye(31, 40, 4.4, { iris: '#f6c23e' })}${eye(53, 40, 4.4, { iris: '#f6c23e' })}
      <path d="M42,46 L38,52 L42,58 L46,52 Z" fill="#e0a43a"/>`)}` });

fig('ente', { w: 104, h: 72, hk: .9, s: `
    <ellipse cx="56" cy="66" rx="48" ry="5" fill="#fff" opacity=".35"/>
    ${vol('M22,46 C24,34 40,30 58,32 L84,32 C96,32 102,40 98,48 C94,58 80,62 64,62 L34,62 C26,62 20,56 22,46 Z', '#bcae98')}
    <path d="M92,36 L104,28 L100,42 Z" fill="#2e2a26"/><path d="M96,32 C98,26 102,26 101,30" stroke="#fff" stroke-width="1.5" fill="none"/>
    <path d="M22,46 C24,38 32,34 40,34 L44,60 L34,62 C26,62 20,56 22,46 Z" fill="#7b4a2e"/>
    <path d="M46,38 C60,34 78,36 88,42 C80,48 64,50 50,48 Z" fill="#8d7f6a"/><path d="M70,44 L82,44 L80,48 L68,48 Z" fill="#4b4fbf"/>
    ${part('head', 32, 40, 6, `${vol('M26,40 C24,30 26,22 30,18 L38,20 C36,28 36,36 38,40 Z', '#2e7d4f')}
      <circle cx="30" cy="16" r="11" fill="#2e7d4f"/><circle cx="30" cy="16" r="11" fill="url(#fgr)"/>
      <path d="M25,34 L38,32" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M20,16 C14,16 6,18 6,22 C10,24 18,24 22,22 Z" fill="#f2c230"/>${eye(27, 12, 2)}`)}` });

fig('schwan', { w: 124, h: 104, hk: .9, s: `
    <ellipse cx="68" cy="98" rx="56" ry="5" fill="#fff" opacity=".35"/>
    ${vol('M18,70 C22,56 44,50 70,52 C92,54 112,62 116,74 C116,86 100,94 80,94 L40,94 C26,94 16,84 18,70 Z', '#fbfbf8')}
    <path d="M48,62 C64,46 92,44 114,56 C102,66 82,70 60,70 Z" fill="#f0f0ea"/>
    <path d="M62,60 C76,54 92,54 106,58 M60,65 C74,61 90,61 102,63" stroke="#d9d9d0" stroke-width="1.5" fill="none"/>
    ${part('head', 38, 70, 4, `<path d="M40,72 C24,62 22,44 30,32 C36,22 34,14 26,13" stroke="#fbfbf8" stroke-width="12" fill="none" stroke-linecap="round"/>
      <ellipse cx="22" cy="14" rx="9" ry="7" fill="#fbfbf8"/>
      <path d="M14,12 L2,18 L14,20 Z" fill="#f08a24"/><circle cx="15" cy="13.5" r="3" fill="#1c1714"/>${eye(21, 11.5, 1.8)}`)}` });

fig('flamingo', { w: 100, h: 176, stride: .8, s: (() => {
  const c = '#ef7aa5', L = (x, ph, far) => leg(x, 96, 80, { w: 6, w2: 4.4, c: far ? dk(c, .85) : c, paw: 1, pc: '#d65f8a', ph, a: 20, ka: 30 });
  return `${L(64, .5, 1)}${L(56, 0)}
    ${part('bob', 0, 0, 1.2, `${vol('M40,84 C44,70 60,64 76,66 C90,68 98,78 96,90 C94,100 82,104 70,102 L54,100 C44,98 38,92 40,84 Z', '#f7a1c0')}
      <path d="M78,72 C88,72 96,78 98,86 L88,88 Z" fill="#2a2025"/><path d="M60,76 C70,74 82,78 88,86 C78,90 66,88 58,84 Z" fill="#f48fb1"/>
      ${part('head', 46, 82, 3, `<path d="M44,82 C30,74 30,56 40,44 C48,34 46,20 34,16" stroke="#f7a1c0" stroke-width="9" fill="none" stroke-linecap="round"/>
        <circle cx="30" cy="16" r="8" fill="#f7a1c0"/>
        <path d="M24,14 C16,12 8,16 6,24 C8,28 12,26 14,22 C16,20 20,20 24,20 Z" fill="#f3e4dc"/><path d="M6,24 C8,28 12,26 13.5,23 L9,21 Z" fill="#1d1a1a"/>
        ${eye(31, 14, 1.8)}`)}`)}`;
})() });

fig('pfau', { w: 230, h: 144, stride: .9, s: (() => {
  const c = '#1f6fb2', L = (x, ph, far) => leg(x, 104, 40, { w: 6, w2: 4.5, c: far ? '#6b6b6b' : '#8b8b8b', paw: 1, pc: '#6b6b6b', ph, a: 22, ka: 26 });
  const eyes = [[120, 100], [140, 104], [160, 108], [180, 111], [200, 113], [218, 114], [150, 96], [175, 100], [198, 104]]
    .map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="6" ry="4.5" fill="#d8b23f"/><ellipse cx="${x}" cy="${y}" rx="3.6" ry="2.7" fill="#1d4fa0"/><ellipse cx="${x - .6}" cy="${y}" rx="1.6" ry="1.3" fill="#0b1f45"/>`).join('');
  return `${L(70, .5, 1)}
    ${part('tail', 90, 96, 2, `${vol('M88,92 C120,84 170,88 226,112 C214,122 170,124 120,118 C104,116 94,108 88,100 Z', '#2f8f5b')}${eyes}`, 0, .3)}
    ${L(62, 0)}
    ${part('bob', 0, 0, 1.2, `${vol('M40,96 C40,80 50,70 64,70 C80,70 92,82 92,96 C92,108 80,114 66,114 C52,114 40,108 40,96 Z', c, 1)}
      <path d="M60,82 C74,78 92,84 98,96 C88,102 74,102 64,98 Z" fill="#9c8456"/><path d="M68,86 L72,96 M78,86 L80,98 M88,90 L88,99" stroke="#6e5a35" stroke-width="1.4"/>
      ${part('head', 56, 90, 4, `${vol('M44,90 C40,76 40,60 44,48 L56,48 C56,62 58,74 64,84 Z', c)}
        <circle cx="46" cy="42" r="9" fill="${c}"/>
        <path d="M48,34 L44,18 M50,34 L50,16 M52,34 L56,18" stroke="#2a6f6a" stroke-width="1.2"/>
        <circle cx="44" cy="17" r="2.4" fill="#2fb3a0"/><circle cx="50" cy="15" r="2.4" fill="#2fb3a0"/><circle cx="56" cy="17" r="2.4" fill="#2fb3a0"/>
        <path d="M37,40 L28,43 L37,45 Z" fill="#9a9a9a"/><path d="M41,37 C44,35 48,36 49,39" stroke="#fff" stroke-width="2" fill="none"/>${eye(44, 41, 1.8)}`)}`)}`;
})() });

/* ---------- Fantasie: Drache, Fee, Meerjungfrau, Glitzer ---------- */
fig('drache', { w: 210, h: 150, wf: 1.6, s: (() => {
  const c = '#5cb85c', f = dk(c, .82);
  const wing = (m, r) => `<path d="M92,60 C96,30 120,8 150,4 C146,16 148,24 156,30 C146,34 144,44 150,52 C136,52 122,56 110,64 Z" fill="${m}"/><path d="M96,58 C108,40 128,20 150,6 M102,60 C118,46 136,36 154,30 M108,62 C122,56 136,52 150,52" stroke="${r}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
  const legs = (col) => `${leg(76, 94, 24, { w: 12, w2: 9, c: col, paw: 1, a: 6, ka: 8 })}${leg(132, 96, 24, { w: 13, w2: 9, c: col, paw: 1, a: 6, ka: 8, ph: .5 })}`;
  return `${part('wing', 94, 60, 30, wing('#4aa64a', '#2f7d32'))}${legs(f)}
    ${part('tail', 154, 84, 8, `<path d="M152,82 C172,86 186,100 192,118" stroke="${c}" stroke-width="12" fill="none" stroke-linecap="round"/><path d="M184,114 L204,114 L194,134 Z" fill="#3f8f41"/>`, 0, .5)}
    ${[76, 90, 104, 118, 132, 146].map((x, i) => `<path d="M${x},${R(58 + i * .8)} L${x + 6},${R(46 + i)} L${x + 12},${R(60 + i * .8)} Z" fill="#f5a623"/>`).join('')}
    ${vol('M50,80 C52,62 70,54 92,56 L130,60 C150,62 162,72 160,86 C158,100 142,106 124,104 L80,102 C62,100 50,94 50,80 Z', c)}
    <path d="M56,88 C64,100 84,104 104,104 L124,104 C110,98 86,94 66,88 Z" fill="#f1e39b"/>
    <path d="M70,94 L72,101 M84,97 L85,103 M98,99 L98,104 M112,100 L111,104" stroke="#d6c070" stroke-width="1.5"/>
    ${legs(c)}
    ${part('head', 62, 72, 4, `${vol('M56,78 C48,66 44,54 44,44 L62,42 C62,52 66,62 74,68 Z', c)}
      <path d="M50,22 L56,6 L60,24 Z M58,26 L67,13 L67,28 Z" fill="#f3e6b5"/>
      ${vol('M30,30 C34,20 50,18 60,26 C66,32 66,42 60,46 L26,50 C18,52 10,48 10,42 C10,36 16,32 24,32 Z', c, 1)}
      ${eye(40, 34, 3.6, { sc: 6.2 })}<ellipse cx="14" cy="38" rx="1.6" ry="1.2" fill="#2f6b2f"/>
      <path d="M16,46 Q26,50 34,46" stroke="#2f6b2f" stroke-width="1.6" fill="none" stroke-linecap="round"/>
      <ellipse cx="32" cy="43" rx="4" ry="2.4" fill="#f9a8a8" opacity=".55"/>`)}
    ${part('wing', 94, 60, 30, wing('#8fd77f', '#4aa64a'))}`;
})() });

fig('fee', { w: 110, h: 140, flip: false, wf: 5, s: (() => {
  const skin = '#f7d2bd';
  const wings = `<path d="M55,60 C40,34 14,28 8,44 C4,58 26,66 55,64 Z M55,66 C38,70 22,86 30,96 C40,104 50,84 55,70 Z M55,60 C70,34 96,28 102,44 C106,58 84,66 55,64 Z M55,66 C72,70 88,86 80,96 C70,104 60,84 55,70 Z" fill="#c8ecff" opacity=".8" stroke="#8fd0f5" stroke-width="1.5"/>`;
  return `${part('flap', 55, 62, 0, wings)}
    ${part('tail', 48, 110, 8, `<path d="M48,108 L46,130" stroke="${skin}" stroke-width="5" stroke-linecap="round"/><ellipse cx="45" cy="132" rx="4" ry="2.6" fill="#f06fa8"/>`, 0, .6)}
    ${part('tail', 62, 110, 8, `<path d="M62,108 L66,128" stroke="${skin}" stroke-width="5" stroke-linecap="round"/><ellipse cx="67" cy="130" rx="4" ry="2.6" fill="#f06fa8"/>`, .5, .6)}
    ${vol('M44,64 C40,80 32,98 28,112 C40,118 70,118 82,112 C78,98 70,80 66,64 Z', '#f49ac1')}
    <path d="M30,108 C40,114 70,114 80,108" stroke="#fff" stroke-width="2" fill="none" opacity=".7"/>
    <path d="M46,60 C46,54 64,54 64,60 L66,66 L44,66 Z" fill="#f06fa8"/>
    <path d="M46,62 C38,70 34,78 32,86" stroke="${skin}" stroke-width="5.5" fill="none" stroke-linecap="round"/>
    ${part('tail', 64, 62, 12, `<path d="M64,62 C74,56 80,48 84,40" stroke="${skin}" stroke-width="5.5" fill="none" stroke-linecap="round"/><path d="M84,40 L95,21" stroke="#c79a3b" stroke-width="3" stroke-linecap="round"/>${star5(96, 17, 8, '#ffd54a')}`, 0, .5)}
    <circle cx="55" cy="40" r="16" fill="${skin}"/><circle cx="55" cy="40" r="16" fill="url(#fgr)"/>
    <path d="M38,42 C35,22 48,14 58,16 C70,18 77,30 72,46 C70,36 64,30 56,30 C48,30 42,34 38,42 Z" fill="#f2c14e"/>
    <path d="M38,40 C36,50 38,58 42,62 C42,54 41,46 40,40 Z M72,42 C74,52 72,58 68,62 C68,54 69,48 70,42 Z" fill="#f2c14e"/>
    <circle cx="56" cy="15" r="7" fill="#f2c14e"/><circle cx="66" cy="24" r="3.5" fill="#f06fa8"/>
    ${eye(49, 41, 2.3)}${eye(61, 41, 2.3)}
    <path d="M51,48 Q55,51.5 59,48" stroke="#b5654a" stroke-width="1.4" fill="none" stroke-linecap="round"/>
    <circle cx="45" cy="46" r="3" fill="#f7a1b5" opacity=".55"/><circle cx="65" cy="46" r="3" fill="#f7a1b5" opacity=".55"/>`;
})() });

fig('meerjungfrau', { w: 180, h: 110, s: (() => {
  const skin = '#f7d2bd', hair = '#e0592f';
  return `${part('tail', 58, 52, 14, `<path d="M58,52 C66,46 72,40 80,38" stroke="${dk(skin, .9)}" stroke-width="6" fill="none" stroke-linecap="round"/>`, .5, .5)}
    ${part('tail', 58, 30, 6, `<path d="M50,22 C62,22 66,32 72,40 C80,48 92,50 104,48 C96,58 80,60 68,56 C60,52 56,46 52,40 Z" fill="${hair}"/><path d="M64,38 C72,46 82,50 94,51" stroke="#c4441f" stroke-width="2" fill="none" opacity=".7"/>`, 0, .35)}
    ${part('fin', 150, 60, 14, `<path d="M148,56 C156,40 166,32 176,30 C170,42 168,50 170,57 C172,64 174,72 179,82 C168,80 157,73 150,65 Z" fill="#5fd3c4"/><path d="M152,58 L170,40 M153,61 L174,60 M152,64 L172,78" stroke="#2bb5a6" stroke-width="1.6"/>`)}
    ${vol('M62,64 C86,64 108,78 128,70 C136,66 142,60 148,55 L154,64 C146,71 138,79 130,85 C108,99 90,99 74,95 C66,90 60,78 62,64 Z', '#2bb5a6')}
    <path d="M78,74 q5,6 10,0 q5,6 10,0 q5,6 10,0 M84,86 q5,6 10,0 q5,6 10,0 q5,6 10,0 M114,76 q4,5 8,0 q4,5 8,0" stroke="#1f8f84" stroke-width="1.5" fill="none" opacity=".75"/>
    ${vol('M36,50 C42,44 54,43 61,49 L76,70 C74,80 64,84 56,80 L44,64 C40,60 36,56 36,50 Z', skin)}
    <path d="M44,56 C46,52 52,51 54,55 C53,60 47,61 44,58 Z M54,54 C56,50 62,50 63,54 C62,59 57,60 54,57 Z" fill="#b58cf0"/>
    <path d="M59,74 C64,70 72,68 77,70 L76,76 C70,76 64,78 60,80 Z" fill="#ffd54a" opacity=".85"/>
    <circle cx="40" cy="32" r="15" fill="${skin}"/><circle cx="40" cy="32" r="15" fill="url(#fgr)"/>
    <path d="M25,32 C23,16 38,10 50,15 C57,19 59,26 57,32 C52,25 44,22 36,24 C31,26 27,29 25,32 Z" fill="${hair}"/>
    ${star5(51, 17, 5, '#ffd54a')}
    ${eye(33, 33, 2.2)}${eye(42.5, 33, 2.2)}
    <path d="M34,40 Q38,43 42,40" stroke="#b5654a" stroke-width="1.4" fill="none" stroke-linecap="round"/>
    <circle cx="30" cy="38" r="2.6" fill="#f7a1b5" opacity=".55"/><circle cx="46" cy="38" r="2.6" fill="#f7a1b5" opacity=".55"/>
    ${part('tail', 40, 52, 16, `<path d="M40,52 C32,58 24,62 15,60" stroke="${skin}" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="14" cy="60" r="3.4" fill="${skin}"/>`, 0, .5)}`;
})() });

fig('glitzer', { w: 90, h: 90, flip: false, s: [[45, 42, 22, '#fff6b0', 0], [20, 20, 10, '#ffd1f0', .3], [70, 18, 12, '#c7f0ff', .6], [22, 68, 12, '#ffffff', .15], [70, 66, 9, '#ffe08a', .8]]
  .map(([x, y, r, c, ph]) => part('tw', x, y, 0, star4(x, y, r, c), ph)).join('') });

fig('ballon', { w: 64, h: 112, flip: false, s: `
    ${part('tail', 32, 68, 10, `<path d="M32,68 C26,80 38,90 32,100 C28,106 34,110 32,112" stroke="#8a8a8a" stroke-width="1.6" fill="none"/>`, 0, .4)}
    ${volE(32, 34, 26, 30, '#ef4444')}
    <ellipse cx="22" cy="22" rx="6" ry="10" fill="#fff" opacity=".45" transform="rotate(20 22 22)"/>
    <path d="M28,63 L36,63 L32,69 Z" fill="#c62828"/>` });

fig('schmetterling', { w: 90, h: 72, flip: false, wf: 2.2, s: `
    ${part('flap', 45, 38, 0, `<path d="M45,34 C30,10 8,8 6,22 C4,36 22,42 45,40 Z M45,34 C60,10 82,8 84,22 C86,36 68,42 45,40 Z" fill="#8b6cf6" stroke="#3a2a6a" stroke-width="1.6"/>
      <path d="M45,42 C28,44 16,56 22,64 C28,70 40,60 45,46 Z M45,42 C62,44 74,56 68,64 C62,70 50,60 45,46 Z" fill="#f472b6" stroke="#6a2a4a" stroke-width="1.6"/>
      <circle cx="20" cy="22" r="4" fill="#fff" opacity=".85"/><circle cx="70" cy="22" r="4" fill="#fff" opacity=".85"/><circle cx="28" cy="56" r="3" fill="#ffe08a"/><circle cx="62" cy="56" r="3" fill="#ffe08a"/>`)}
    <ellipse cx="45" cy="40" rx="3.2" ry="16" fill="#3a2a35"/><circle cx="45" cy="21" r="4" fill="#3a2a35"/>
    <path d="M44,18 C40,10 36,7 33,6 M46,18 C50,10 54,7 57,6" stroke="#3a2a35" stroke-width="1.4" fill="none" stroke-linecap="round"/>` });

fig('biene', { w: 72, h: 50, wf: 9, s: `
    <path d="M28,40 L26,48 M38,42 L37,49 M48,40 L49,48" stroke="#2b2420" stroke-width="1.6" stroke-linecap="round"/>
    ${volE(40, 30, 20, 13, '#f8c630')}
    <path d="M34,18 C30,24 30,36 34,42 L40,43 C36,36 36,24 40,17 Z M46,18 C42,24 42,36 46,42 L51,41 C48,36 48,24 51,19 Z" fill="#2b2420"/>
    <path d="M59,28 L69,30 L59,33 Z" fill="#2b2420"/>
    ${volE(18, 28, 9, 9, '#2b2420')}<circle cx="15" cy="26" r="2.2" fill="#fff"/>
    <path d="M14,20 C12,14 9,12 6,12 M18,20 C18,14 16,10 14,9" stroke="#2b2420" stroke-width="1.3" fill="none"/>
    ${part('wing', 40, 19, 25, `<ellipse cx="46" cy="9" rx="10" ry="7" fill="#e6f6ff" opacity=".8" stroke="#a9dcff" transform="rotate(20 46 9)"/><ellipse cx="35" cy="9" rx="8" ry="6" fill="#e6f6ff" opacity=".8" stroke="#a9dcff" transform="rotate(-10 35 9)"/>`)}` });

/* ---------- Meer ---------- */
fig('fisch', { w: 104, h: 64, s: `
    ${part('fin', 82, 32, 16, `<path d="M82,32 C90,20 98,16 104,16 C100,26 100,38 104,48 C98,48 90,44 82,32 Z" fill="#f47a20" stroke="#1a1a1a" stroke-width="1.4"/>`)}
    <path d="M44,13 C52,4 64,6 70,14 Z" fill="#f47a20" stroke="#1a1a1a" stroke-width="1.2"/>
    ${vol('M14,32 C18,16 40,8 60,12 C74,14 82,22 84,32 C82,42 74,50 60,52 C40,56 18,48 14,32 Z', '#f47a20')}
    <path d="M34,12 C30,22 30,42 34,52 L44,53 C40,42 40,22 44,11 Z M60,12 C57,22 57,42 60,52 L67,50 C64,42 64,22 67,14 Z" fill="#fff" stroke="#1a1a1a" stroke-width="1.6"/>
    ${part('fin', 42, 36, 20, `<path d="M42,36 C46,42 52,46 58,46 C54,40 50,36 42,36 Z" fill="#f99a4a" stroke="#1a1a1a" stroke-width="1"/>`, .3, 1.2)}
    ${eye(24, 28, 3, { sc: 4.6 })}<path d="M14,34 Q17,36 20,35" stroke="#7a3a10" stroke-width="1.2" fill="none" stroke-linecap="round"/>` });

fig('kugelfisch', { w: 94, h: 84, s: (() => {
  let sp = '';
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, x = 46 + Math.cos(a) * 32, y = 42 + Math.sin(a) * 32; sp += `<path d="M${R(x - Math.sin(a) * 3)},${R(y + Math.cos(a) * 3)} L${R(46 + Math.cos(a) * 40)},${R(42 + Math.sin(a) * 40)} L${R(x + Math.sin(a) * 3)},${R(y - Math.cos(a) * 3)} Z" fill="#c9a23e"/>`; }
  return `${part('fin', 78, 44, 14, `<path d="M76,44 C84,34 90,32 94,34 C92,40 92,48 94,54 C90,56 84,54 76,46 Z" fill="#e8c25a"/>`)}
    ${sp}${volE(46, 42, 32, 32, '#f2d36b')}
    <path d="M22,54 C30,68 56,74 70,60 C58,66 36,64 22,54 Z" fill="#fbecc0"/>
    <circle cx="56" cy="24" r="3" fill="#b88a3a"/><circle cx="66" cy="34" r="2.6" fill="#b88a3a"/><circle cx="48" cy="18" r="2.2" fill="#b88a3a"/><circle cx="64" cy="48" r="2.4" fill="#b88a3a"/>
    ${part('fin', 50, 46, 24, `<ellipse cx="56" cy="50" rx="9" ry="5" fill="#e8c25a" transform="rotate(30 56 50)"/>`, .2, 1.4)}
    ${eye(30, 34, 4, { sc: 7 })}<ellipse cx="14" cy="46" rx="3" ry="3.4" fill="#c0705a"/>`;
})() });

fig('delfin', { w: 180, h: 84, s: `
    ${part('fin', 154, 42, 12, `<path d="M152,42 C160,34 170,26 180,24 C176,34 174,40 176,44 C174,48 176,54 180,62 C170,60 160,52 152,46 Z" fill="#6f8fae"/>`)}
    <path d="M62,54 C60,64 66,72 74,74 C74,66 72,60 70,54 Z" fill="#6f8fae"/>
    <path d="M92,26 C96,14 104,6 112,4 C110,14 110,22 114,28 Z" fill="#6f8fae"/>
    ${vol('M8,46 C10,42 20,40 30,38 C48,26 80,22 110,26 C130,28 146,34 156,42 C150,50 130,56 110,58 C80,62 50,60 30,54 C20,52 12,50 8,46 Z', '#7f9fbd')}
    <path d="M30,52 C50,58 80,60 110,56 C120,54 128,52 136,50 C110,54 70,54 30,50 Z" fill="#dde7ef"/>
    ${eye(28, 40, 2.4)}<path d="M10,47 Q20,50 30,47" stroke="#4a6580" stroke-width="1.4" fill="none" stroke-linecap="round"/>` });

fig('wal', { w: 270, h: 124, s: `
    ${part('fin', 238, 58, 8, `<path d="M236,58 C246,44 258,36 270,34 C266,44 264,52 266,58 C264,64 266,72 270,82 C258,80 246,72 236,62 Z" fill="#33609e"/>`)}
    ${vol('M10,64 C10,40 40,22 90,20 C150,18 210,30 236,50 C244,56 246,62 240,66 C220,80 170,92 120,94 C70,96 30,90 16,80 C12,76 10,70 10,64 Z', '#3f74c0')}
    <path d="M16,78 C40,90 80,94 120,92 C150,90 180,84 200,78 C170,82 120,86 80,84 C50,82 30,78 16,74 Z" fill="#c9dcf2"/>
    <path d="M30,80 C50,86 80,88 110,88 M40,84 C60,89 90,90 120,90" stroke="#a8c2e3" stroke-width="1.5" fill="none"/>
    <path d="M90,84 C88,98 96,110 110,114 C112,104 106,92 102,84 Z" fill="#33609e"/>
    ${eye(52, 56, 3.6)}<path d="M12,66 C30,74 60,76 84,72" stroke="#26487a" stroke-width="2" fill="none" stroke-linecap="round"/>
    <ellipse cx="70" cy="23" rx="5" ry="1.8" fill="#26487a"/>` });

fig('krake', { w: 120, h: 124, flip: false, stride: .6, s: (() => {
  const c = '#d9629b', d = dk(c, .82);
  const xs = [34, 42, 50, 58, 64, 72, 80, 88], back = [1, 3, 5, 7], front = [0, 2, 4, 6];
  const ten = (i, col) => { const x = xs[i], s = x < 60 ? -1 : 1, ex = x + s * (8 + (i % 3) * 4); return part('tent', x, 72, 10, `<path d="M${x},70 C${x},90 ${ex - s * 10},100 ${ex},108 C${ex + s * 6},114 ${ex + s * 12},110 ${ex + s * 10},104" stroke="${col}" stroke-width="9" fill="none" stroke-linecap="round"/><circle cx="${R(x + (ex - x) * .3)}" cy="88" r="1.6" fill="#f7c1d9"/><circle cx="${R(x + (ex - x) * .6)}" cy="98" r="1.5" fill="#f7c1d9"/>`, i / 8); };
  return `${back.map(i => ten(i, d)).join('')}${front.map(i => ten(i, c)).join('')}
    ${vol('M30,58 C26,30 40,10 60,10 C80,10 94,30 90,58 C88,70 76,78 60,78 C44,78 32,70 30,58 Z', c, 1)}
    <circle cx="48" cy="26" r="3" fill="#f7c1d9"/><circle cx="72" cy="22" r="4" fill="#f7c1d9"/><circle cx="62" cy="34" r="2.4" fill="#f7c1d9"/>
    ${eye(48, 52, 3.6, { sc: 7 })}${eye(72, 52, 3.6, { sc: 7 })}
    <path d="M52,66 Q60,72 68,66" stroke="#7a2650" stroke-width="2" fill="none" stroke-linecap="round"/>
    <ellipse cx="40" cy="62" rx="4" ry="2.4" fill="#f9a8c8" opacity=".7"/><ellipse cx="80" cy="62" rx="4" ry="2.4" fill="#f9a8c8" opacity=".7"/>`;
})() });

fig('otter', { w: 150, h: 70, s: (() => {
  const c = '#7b5236', f = dk(c, .84), L = (x, ph, far) => leg(x, 52, 14, { w: 10, w2: 8, c: far ? f : '#6a4530', paw: 1, ph, a: 34, ka: 20 });
  return `${L(58, .5, 1)}${L(110, 0, 1)}
    ${part('tail', 128, 46, 8, `<path d="M128,42 C140,42 150,48 150,54 C146,57 138,55 126,52 Z" fill="${f}"/>`, 0, .7)}
    ${vol('M24,40 C28,30 44,26 64,28 L112,32 C126,34 134,40 132,48 C130,56 118,58 104,58 L60,58 C40,58 24,52 24,40 Z', c)}
    <path d="M30,48 C40,56 60,58 80,58 L60,50 C48,50 38,48 30,48 Z" fill="#b98b62"/>
    ${L(48, 0)}${L(100, .5)}
    ${part('head', 30, 40, 4, `${vol('M6,34 C6,24 16,18 26,20 C36,22 40,30 38,40 C36,48 28,52 18,50 C10,48 6,42 6,34 Z', c, 1)}
      <path d="M6,37 C8,46 16,51 25,49 C20,44 12,40 6,37 Z" fill="#d6b48f"/><circle cx="27" cy="21" r="3.5" fill="${f}"/>
      <ellipse cx="7" cy="32" rx="3.2" ry="2.6" fill="#2a1b12"/>${eye(18, 30, 2.6)}
      <path d="M8,36 L-2,34 M8,38 L-1,40" stroke="#e8d8c0" stroke-width=".8"/>`)}`;
})() });

fig('segelboot', { w: 150, h: 160, flip: true, s: `
    <ellipse cx="75" cy="155" rx="70" ry="5" fill="#fff" opacity=".4"/>
    <rect x="78" y="18" width="4" height="110" rx="2" fill="#8a5a2b"/>
    ${part('tail', 80, 18, 12, `<path d="M80,8 L101,13 L80,19 Z" fill="#3b82f6"/>`, 0, 1)}
    ${vol('M85,22 C110,50 124,90 126,120 L85,120 Z', '#fbfbf7')}
    ${vol('M76,32 C60,60 48,90 44,120 L76,120 Z', '#f8e3a3')}
    ${vol('M10,126 L140,126 C134,144 120,152 100,152 L44,152 C26,152 16,142 10,126 Z', '#d94848')}
    <path d="M14,133 L136,133 L134,138 L16,138 Z" fill="#fff"/><circle cx="40" cy="143" r="3.5" fill="#fff" stroke="#9a3030" stroke-width="1.5"/>` });

/* ---------- Bewegung ---------- */
const TAU = Math.PI * 2;
const Fig = {
  has: id => !!FIG[id],
  // SVG-Text einer Figur: passt in ein Quadrat von hk em (wie früher ein Emoji), Größe kommt über die Schriftgröße
  html(id, cls = '') {
    const f = FIG[id] || FIG.margerite, m = Math.max(f.w, f.h);
    return `<svg class="fig${cls ? ' ' + cls : ''}" viewBox="0 0 ${f.w} ${f.h}" style="width:${(f.hk * f.w / m).toFixed(3)}em;height:${(f.hk * f.h / m).toFixed(3)}em" aria-hidden="true">${f.s}</svg>`;
  },
  // SVG-Text, der seinen Kasten ganz ausfüllt (Belohnung, Suchspiel)
  svg(id) {
    const f = FIG[id] || FIG.margerite;
    return `<svg class="fig fill" viewBox="0 0 ${f.w} ${f.h}" preserveAspectRatio="xMidYMax meet" aria-hidden="true">${f.s}</svg>`;
  },
  // die beweglichen Teile einer Figur einsammeln
  parts(root) {
    if (!root) return [];
    return [...root.querySelectorAll('[data-k]')].map(el => {
      const [px, py] = (el.getAttribute('data-p') || '0,0').split(',').map(Number);
      return { el, k: el.getAttribute('data-k'), px, py, a: +(el.getAttribute('data-a') || 0), ph: +(el.getAttribute('data-ph') || 0), f: +(el.getAttribute('data-f') || 0), last: '' };
    });
  },
  // st: gp (Schrittphase), amp (0 steht … 1 läuft), t (Zeit), hop (0 Boden … 1 Luft), fly (Flügelschlag), wf (Flügeltakt), sleep, blink
  pose(parts, st) {
    for (const p of parts) {
      let tr = '';
      const rot = a => Math.abs(a) < .05 ? '' : `rotate(${a.toFixed(1)} ${p.px} ${p.py})`;
      const th = TAU * (st.gp + p.ph);
      switch (p.k) {
        case 'leg': tr = rot(p.a * st.amp * Math.sin(th)); break;
        case 'knee': tr = rot(-p.a * st.amp * Math.max(0, Math.cos(th))); break;
        case 'bob': { const y = -p.a * st.amp * Math.abs(Math.sin(th)); tr = Math.abs(y) < .05 ? '' : `translate(0 ${y.toFixed(1)})`; break; }
        case 'head': tr = rot(p.a * (st.amp * Math.sin(2 * th) + (1 - st.amp) * .6 * Math.sin(TAU * (st.t * .15 + p.ph)))); break;
        case 'tail': tr = rot(p.a * Math.sin(TAU * (st.t * (p.f || .8) + p.ph)) * (.55 + .45 * st.amp)); break;
        case 'wag': tr = rot(p.a * Math.sin(TAU * (st.t * (p.f || 2.4) + p.ph))); break;
        case 'hop': tr = rot(p.a * st.hop); break;
        case 'wing': tr = rot(p.a * (st.fly ? Math.sin(TAU * (st.t * (st.wf || 3) + p.ph)) : .15)); break;
        case 'flap': { const s = st.fly ? .22 + .78 * Math.abs(Math.cos(Math.PI * (st.t * (st.wf || 3) + p.ph))) : 1; tr = s > .99 ? '' : `translate(${p.px} 0) scale(${s.toFixed(2)} 1) translate(${-p.px} 0)`; break; }
        case 'fin': tr = rot(p.a * Math.sin(TAU * (st.t * ((p.f || .9) + 1.4 * st.amp) + p.ph))); break;
        case 'tent': tr = rot(p.a * Math.sin(TAU * (st.t * .55 + p.ph))); break;
        case 'sway': tr = rot(p.a * Math.sin(TAU * (st.t * (p.f || .22) + p.ph))); break;
        case 'sx': { const s = p.a * st.amp * Math.sin(th); tr = Math.abs(s) < .002 ? '' : `translate(${p.px} ${p.py}) scale(${(1 + s).toFixed(3)} ${(1 - s * .6).toFixed(3)}) translate(${-p.px} ${-p.py})`; break; }
        case 'tw': { const s = .55 + .45 * (.5 + .5 * Math.sin(TAU * (st.t * .9 + p.ph))); tr = `translate(${p.px} ${p.py}) scale(${s.toFixed(2)}) translate(${-p.px} ${-p.py})`; break; }
        case 'eye': { const s = st.sleep || st.blink ? .12 : 1; tr = s === 1 ? '' : `translate(0 ${p.py}) scale(1 ${s}) translate(0 ${-p.py})`; break; }
      }
      if (tr !== p.last) { if (tr) p.el.setAttribute('transform', tr); else p.el.removeAttribute('transform'); p.last = tr; }
    }
  },
};
// Figuren außerhalb der Welt (Begleiter, Belohnung) bewegen sich im Stand: atmen, blinzeln, mit dem Schwanz wedeln, flattern
const FigLive = {
  list: new Set(), raf: 0, idle: 0,
  add(host, id) {
    const svg = host && host.querySelector('svg.fig');
    if (!svg) return;
    const parts = Fig.parts(svg);
    if (!parts.length) return;
    this.list.add({ host, svg, parts, fly: (FIG[id] || {}).wf ? 1 : 0, wf: (FIG[id] || {}).wf || 0, ph: Math.random() * 9, bt: 1 + Math.random() * 3, last: 0 });
    this.kick();
  },
  kick() { if (!this.raf && !this.idle) this.raf = requestAnimationFrame(t => this.tick(t)); },
  tick(now) {
    this.raf = 0;
    let shown = 0;
    for (const o of this.list) {
      if (!o.svg.isConnected) { this.list.delete(o); continue; }
      if (!o.host.offsetParent) continue;
      shown++;
      const dt = o.last ? Math.min(.1, (now - o.last) / 1000) : 0;
      if (dt && dt < 1 / 32) continue;
      o.last = now; o.bt -= dt; if (o.bt < -.13) o.bt = 2 + Math.random() * 4;
      Fig.pose(o.parts, { gp: 0, amp: 0, t: now / 1000 + o.ph, hop: 0, fly: o.fly, wf: o.wf, sleep: false, blink: o.bt < 0 });
    }
    if (!this.list.size) return;
    if (shown && !document.hidden) this.raf = requestAnimationFrame(t => this.tick(t));
    else this.idle = setTimeout(() => { this.idle = 0; this.kick(); }, 700);
  },
};
// gemeinsame Verläufe für Licht und Schatten (einmal im Dokument)
function figDefs() {
  if (document.getElementById('fig-defs')) return;
  const d = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  d.id = 'fig-defs'; d.setAttribute('aria-hidden', 'true');
  d.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;pointer-events:none';
  d.innerHTML = `<defs>
    <linearGradient id="fgv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".3"/><stop offset=".42" stop-color="#fff" stop-opacity="0"/><stop offset=".62" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".2"/></linearGradient>
    <radialGradient id="fgr" cx=".36" cy=".3" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".42"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".18"/></radialGradient>
  </defs>`;
  document.body.prepend(d);
}
figDefs();
