/* Zauberwelt – Figuren: Pflanzen, Schloss, Insel und der Schmuck der Jahreszeiten */
'use strict';

const leafPath = (x, y, len, ang, wid, col) => {
  const a = ang * Math.PI / 180, ex = x + Math.cos(a) * len, ey = y + Math.sin(a) * len, nx = -Math.sin(a) * wid, ny = Math.cos(a) * wid;
  const mx = (x + ex) / 2, my = (y + ey) / 2;
  return `<path d="M${R(x)},${R(y)} Q${R(mx + nx)},${R(my + ny)} ${R(ex)},${R(ey)} Q${R(mx - nx)},${R(my - ny)} ${R(x)},${R(y)} Z" fill="${col}"/>`;
};
function daisy(x, y, r, c = '#fff', mid = '#f6c23e') {
  let p = '';
  for (let i = 0; i < 12; i++) { const a = i * 30; p += `<ellipse cx="${R(x + Math.cos(a * Math.PI / 180) * r * .62)}" cy="${R(y + Math.sin(a * Math.PI / 180) * r * .62)}" rx="${R(r * .52)}" ry="${R(r * .2)}" fill="${c}" transform="rotate(${a} ${R(x + Math.cos(a * Math.PI / 180) * r * .62)} ${R(y + Math.sin(a * Math.PI / 180) * r * .62)})"/>`; }
  return `${p}<circle cx="${x}" cy="${y}" r="${R(r * .32)}" fill="${mid}"/><circle cx="${x}" cy="${y}" r="${R(r * .32)}" fill="url(#fgr)"/>`;
}
function petals5(x, y, r, c, mid) {
  let p = '';
  for (let i = 0; i < 5; i++) { const a = -90 + i * 72, cx = x + Math.cos(a * Math.PI / 180) * r * .55, cy = y + Math.sin(a * Math.PI / 180) * r * .55; p += `<ellipse cx="${R(cx)}" cy="${R(cy)}" rx="${R(r * .5)}" ry="${R(r * .42)}" fill="${c}" transform="rotate(${a + 90} ${R(cx)} ${R(cy)})"/>`; }
  return `${p}<circle cx="${x}" cy="${y}" r="${R(r * .26)}" fill="${mid}"/>`;
}
const stem = (d, w = 4, c = '#4f9a3a') => `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;

/* ---------- Blumen ---------- */
fig('tulpe', { w: 44, h: 100, flip: false, s: `${stem('M22,100 C22,80 20,60 22,40')}
  <path d="M22,96 C10,84 8,66 12,54 C18,66 22,80 22,96 Z" fill="#5fb04a"/><path d="M22,90 C32,80 36,66 34,56 C28,66 24,78 22,90 Z" fill="#4f9a3a"/>
  ${vol('M10,20 C9,36 15,45 22,45 C29,45 35,36 34,20 C31,25 28,25 26,21 L22,11 L18,21 C16,25 13,25 10,20 Z', '#e53e5a')}
  <path d="M22,13 L22,40" stroke="#c42c48" stroke-width="1.5" opacity=".6"/>` });

fig('sonnenblume', { w: 80, h: 170, flip: false, s: (() => {
  let pet = '';
  for (let i = 0; i < 22; i++) { const a = i * 360 / 22, r = a * Math.PI / 180, cx = 40 + Math.cos(r) * 22, cy = 42 + Math.sin(r) * 22; pet += `<ellipse cx="${R(cx)}" cy="${R(cy)}" rx="11" ry="4.5" fill="${i % 2 ? '#f7c21b' : '#f2b10c'}" transform="rotate(${R(a)} ${R(cx)} ${R(cy)})"/>`; }
  let seeds = '';
  for (let i = 0; i < 24; i++) { const r = Math.sqrt(i / 24) * 12, a = i * 2.4; seeds += `<circle cx="${R(40 + Math.cos(a) * r)}" cy="${R(42 + Math.sin(a) * r)}" r="1.2" fill="#3f2410"/>`; }
  return `${stem('M40,170 C40,130 43,92 40,56', 6)}
    ${leafPath(41, 122, 30, 200, 11, '#4f9a3a')}${leafPath(40, 96, 28, -20, 10, '#5fb04a')}${leafPath(41, 142, 26, -30, 9, '#5fb04a')}
    ${pet}<circle cx="40" cy="42" r="15" fill="#6b3f1d"/>${seeds}<circle cx="40" cy="42" r="15" fill="url(#fgr)"/>`;
})() });

fig('bluete', { w: 60, h: 80, flip: false, s: `${stem('M30,80 C30,64 28,50 30,34', 3.5)}
  ${leafPath(30, 64, 18, 200, 6, '#5fb04a')}${leafPath(30, 56, 16, -25, 6, '#4f9a3a')}
  ${stem('M30,50 C38,44 44,40 48,32', 2.5)}<ellipse cx="49" cy="29" rx="5" ry="7" fill="#f8a5c2" transform="rotate(30 49 29)"/>
  ${petals5(30, 26, 22, '#f8a5c2', '#f6c23e')}<circle cx="30" cy="26" r="14" fill="url(#fgr)"/>
  <path d="M30,20 L30,24 M24,24 L27,25 M36,24 L33,25 M26,31 L28,29 M34,31 L32,29" stroke="#e57a9e" stroke-width="1.2" stroke-linecap="round"/>` });

fig('margerite', { w: 40, h: 84, flip: false, s: `${stem('M20,84 C20,64 19,46 20,28', 3)}${leafPath(20, 68, 14, 205, 5, '#5fb04a')}${leafPath(20, 58, 13, -25, 5, '#4f9a3a')}${daisy(20, 20, 18)}` });

fig('zauberbluete', { w: 64, h: 92, flip: false, s: `${stem('M32,92 C32,72 30,56 32,40', 4)}${leafPath(32, 74, 20, 200, 7, '#5fb04a')}${leafPath(32, 64, 18, -25, 7, '#4f9a3a')}
  ${petals5(32, 30, 34, '#c084fc', '#fde047')}${petals5(32, 30, 20, '#f9a8d4', '#fde047')}<circle cx="32" cy="30" r="20" fill="url(#fgr)"/>
  ${part('tw', 52, 10, 0, star4(52, 10, 7, '#fff6b0'), .2)}${part('tw', 10, 22, 0, star4(10, 22, 5, '#ffffff'), .7)}` });

fig('klee', { w: 56, h: 66, flip: false, s: `${stem('M28,66 C28,54 27,44 28,30', 3)}
  ${[-90, 0, 90, 180].map(a => { const r = a * Math.PI / 180, x = 28 + Math.cos(r) * 10, y = 28 + Math.sin(r) * 10, px = -Math.sin(r) * 4.6, py = Math.cos(r) * 4.6;
    return `<circle cx="${R(x + px)}" cy="${R(y + py)}" r="6.6" fill="#3cae4a"/><circle cx="${R(x - px)}" cy="${R(y - py)}" r="6.6" fill="#3cae4a"/><path d="M28,28 L${R(x + px * 1.3)},${R(y + py * 1.3)} L${R(x - px * 1.3)},${R(y - py * 1.3)} Z" fill="#3cae4a"/><path d="M28,28 L${R(x)},${R(y)}" stroke="#8fd68f" stroke-width="1.2"/>`; }).join('')}
  <circle cx="28" cy="28" r="22" fill="url(#fgr)"/>` });

fig('pilz', { w: 70, h: 84, flip: false, s: `
  <path d="M10,84 C16,78 22,80 26,84 M44,84 C48,78 56,78 62,84" stroke="#4f9a3a" stroke-width="3" fill="none" stroke-linecap="round"/>
  ${vol('M26,84 C26,64 28,50 30,44 L42,44 C44,50 46,64 46,84 Z', '#f4ecdc')}
  <path d="M27,58 C32,62 40,62 45,58 L44,64 C38,67 32,67 27,64 Z" fill="#fff"/>
  ${vol('M4,46 C4,20 20,6 36,6 C54,6 68,20 68,46 C58,50 14,50 4,46 Z', '#e03b2f', 1)}
  <circle cx="24" cy="22" r="5" fill="#fff"/><circle cx="44" cy="16" r="4" fill="#fff"/><circle cx="54" cy="32" r="5" fill="#fff"/><circle cx="16" cy="38" r="3.5" fill="#fff"/><circle cx="36" cy="34" r="3" fill="#fff"/>` });

/* ---------- Bäume ---------- */
fig('baum', { w: 300, h: 330, flip: false, s: (() => {
  const blobs = [[150, 112, 78, 'lvA'], [92, 142, 56, 'lvB'], [210, 140, 58, 'lvB'], [110, 82, 50, 'lvC'], [196, 84, 52, 'lvC'], [150, 58, 56, 'lvA'], [70, 172, 40, 'lvC'], [232, 172, 40, 'lvA']];
  const col = { lvA: '#4caf50', lvB: '#3f9a46', lvC: '#62bb5c' };
  const crown = blobs.map(([x, y, r, k]) => `<circle class="${k}" cx="${x}" cy="${y}" r="${r}" fill="${col[k]}"/>`).join('')
    + blobs.map(([x, y, r]) => `<circle cx="${x - r * .25}" cy="${y - r * .3}" r="${r * .55}" fill="#fff" opacity=".08"/>`).join('');
  const blossoms = [[110, 70], [170, 50], [200, 100], [90, 130], [140, 140], [230, 160], [60, 168], [180, 150], [130, 90], [210, 60]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#fbcfe8"/><circle cx="${x}" cy="${y}" r="1.8" fill="#f9a8d4"/>`).join('');
  const apples = [[118, 120], [176, 96], [204, 156], [96, 162], [150, 150]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="#e53935"/><circle cx="${x - 2}" cy="${y - 2}" r="2" fill="#fff" opacity=".5"/>`).join('');
  return `<path d="M120,330 C132,300 136,250 134,196 L166,196 C164,250 168,300 182,330 Z" fill="#7c4a26"/>
    <path d="M150,330 C146,300 146,260 148,200" stroke="#9a6236" stroke-width="5" fill="none" opacity=".6"/>
    <path d="M150,212 C130,182 110,162 90,142 M150,206 C170,176 196,152 214,134 M150,204 L150,110 M118,174 C110,168 96,170 84,176 M184,168 C196,160 212,160 226,168" stroke="#7c4a26" stroke-width="11" fill="none" stroke-linecap="round"/>
    <path d="M150,330 C150,330 120,330 104,330 C116,324 124,318 128,310 M150,330 C170,330 186,330 198,330 C186,324 178,318 174,310" fill="#6a3f20"/>
    ${part('sway', 150, 230, 1.3, `<g class="crown">${crown}</g><g class="bl">${blossoms}</g><g class="ap">${apples}</g>`, 0, .13)}
    <g class="sn"><path d="M90,140 C108,134 124,150 136,170 M214,132 C200,140 188,150 176,168 M84,174 C96,166 108,168 116,172 M226,166 C214,160 198,160 186,166 M148,112 L152,112" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/></g>
    <path d="M196,170 C214,166 236,162 262,160" stroke="#7c4a26" stroke-width="9" fill="none" stroke-linecap="round"/>
    <g class="crown">${leafPath(262, 160, 22, -40, 8, '#62bb5c')}${leafPath(250, 160, 18, -120, 7, '#4caf50')}</g>`;
})() });

fig('tanne', { w: 160, h: 300, flip: false, s: (() => {
  let tiers = '', snow = '';
  for (let i = 0; i < 6; i++) {
    const by = 268 - i * 40, w = 150 - i * 22, top = by - 78, cx = 80;
    let edge = '';
    for (let k = 0; k <= 8; k++) { const x = cx - w / 2 + k * w / 8; edge += ` L${R(x)},${R(by + (k % 2 ? 6 : 0))}`; }
    tiers += `<path d="M${cx},${top}${edge.replace(' L', ' L')} Z" fill="${i % 2 ? '#2f7d46' : '#36894f'}"/><path d="M${cx},${top} L${R(cx - w * .18)},${R(by - 6)} L${cx},${R(by - 12)} Z" fill="#fff" opacity=".07"/>`;
    snow += `<path d="M${cx},${top} L${R(cx - w * .22)},${R(top + 28)} Q${R(cx - w * .1)},${R(top + 22)} ${cx},${R(top + 30)} Q${R(cx + w * .1)},${R(top + 22)} ${R(cx + w * .22)},${R(top + 28)} Z" fill="#fff"/>`;
  }
  return `<rect x="71" y="262" width="18" height="38" rx="4" fill="#7c4a26"/>${tiers}<g class="sn">${snow}</g>`;
})() });

fig('palme', { w: 200, h: 260, s: (() => {
  let rings = '';
  for (let i = 1; i < 10; i++) { const t = i / 10, x = 100 + 24 * t * t + 6 * Math.sin(t * 3), y = 260 - 190 * t; rings += `<path d="M${R(x - 9)},${R(y + 2)} Q${R(x)},${R(y - 3)} ${R(x + 9)},${R(y + 2)}" stroke="#8a5f2b" stroke-width="2.5" fill="none"/>`; }
  const fr = [[-150, '#3f9a4a'], [-110, '#4fb35a'], [-60, '#3f9a4a'], [-20, '#4fb35a'], [20, '#3f9a4a'], [-175, '#4fb35a'], [-5, '#2f8a3d']]
    .map(([a, c]) => { const r = a * Math.PI / 180, ex = 124 + Math.cos(r) * 86, ey = 66 + Math.sin(r) * 50 + 30; return `<path d="M124,66 Q${R(124 + Math.cos(r) * 46)},${R(66 + Math.sin(r) * 46 - 18)} ${R(ex)},${R(ey)} Q${R(124 + Math.cos(r) * 40)},${R(66 + Math.sin(r) * 40)} 124,70 Z" fill="${c}"/><path d="M124,67 Q${R(124 + Math.cos(r) * 46)},${R(66 + Math.sin(r) * 46 - 16)} ${R(ex)},${R(ey)}" stroke="#2a6b32" stroke-width="1.4" fill="none"/>`; }).join('');
  return `<path d="M100,260 C104,190 112,120 124,70" stroke="#a7793f" stroke-width="18" fill="none" stroke-linecap="round"/>${rings}
    ${part('sway', 124, 68, 3, fr)}
    <circle cx="117" cy="76" r="7" fill="#7a4a24"/><circle cx="130" cy="78" r="7" fill="#6a3f1e"/><circle cx="123" cy="86" r="7" fill="#7a4a24"/>`;
})() });

fig('insel', { w: 240, h: 150, s: `
  <ellipse cx="120" cy="138" rx="118" ry="12" fill="#e0f6ff" opacity=".7"/>
  ${vol('M10,138 C40,110 90,98 130,98 C180,98 214,116 232,138 Z', '#f1d58a')}
  <path d="M120,104 C124,80 130,52 138,30" stroke="#a7793f" stroke-width="9" fill="none" stroke-linecap="round"/>
  ${part('sway', 138, 30, 3, [-160, -120, -70, -25, 15].map((a, i) => { const r = a * Math.PI / 180, ex = 138 + Math.cos(r) * 52, ey = 30 + Math.sin(r) * 30 + 18; return `<path d="M138,30 Q${R(138 + Math.cos(r) * 28)},${R(30 + Math.sin(r) * 28 - 10)} ${R(ex)},${R(ey)} Q${R(138 + Math.cos(r) * 24)},${R(30 + Math.sin(r) * 24)} 138,33 Z" fill="${i % 2 ? '#4fb35a' : '#3f9a4a'}"/>`; }).join(''))}
  <circle cx="134" cy="36" r="4.5" fill="#7a4a24"/><circle cx="142" cy="37" r="4.5" fill="#6a3f1e"/>
  <path d="M60,118 l4,-12 4,12 M74,112 l3,-10 3,10 M180,118 l4,-12 4,12" stroke="#5fb04a" stroke-width="3" fill="none" stroke-linecap="round"/>
  ${daisy(96, 112, 9, '#fff')}<path d="M196,124 C198,118 206,118 208,124 Z" fill="#f7c9b6"/>` });

fig('muschel', { w: 60, h: 52, s: (() => {
  let ribs = '';
  for (let i = 0; i < 7; i++) { const a = Math.PI + (i + .5) / 7 * Math.PI; ribs += `<path d="M30,48 L${R(30 + Math.cos(a) * 26)},${R(26 + Math.sin(a) * 24)}" stroke="#e89a84" stroke-width="2" stroke-linecap="round"/>`; }
  return `${vol('M30,50 L5,24 C8,8 20,2 30,2 C40,2 52,8 55,24 Z', '#f7c9b6', 1)}${ribs}<path d="M22,46 L38,46 L35,51 L25,51 Z" fill="#eab3a0"/>`;
})() });

/* ---------- Zauberschloss ---------- */
fig('schloss', { w: 270, h: 300, flip: false, s: (() => {
  const wall = '#efe7ff', wall2 = '#e2d7fb';
  const flag = (x, y, c, ph) => `<path d="M${x},${y} L${x},${y - 22}" stroke="#7a6a9a" stroke-width="2"/>${part('tail', x, y - 22, 10, `<path d="M${x},${y - 22} L${x + 18},${y - 17} L${x},${y - 12} Z" fill="${c}"/>`, ph, 1)}`;
  const win = (x, y, w, h) => `<path class="win" d="M${x},${y + h} L${x},${y + w / 2} A${w / 2},${w / 2} 0 0 1 ${x + w},${y + w / 2} L${x + w},${y + h} Z" fill="#4c5fa8"/>`;
  const merl = (x0, x1, y) => { let s = ''; for (let x = x0; x < x1 - 4; x += 14) s += `<rect x="${x}" y="${y - 10}" width="9" height="11" fill="${wall}"/>`; return s; };
  return `${vol('M70,150 L200,150 L200,300 L70,300 Z', wall)}${merl(70, 204, 150)}
    ${vol('M28,112 L82,112 L82,300 L28,300 Z', wall2)}${vol('M188,112 L242,112 L242,300 L188,300 Z', wall2)}
    ${vol('M110,62 L160,62 L160,152 L110,152 Z', wall)}
    <path d="M22,114 L55,36 L88,114 Z" fill="#f472b6"/><path d="M182,114 L215,36 L248,114 Z" fill="#f472b6"/><path d="M104,64 L135,0 L166,64 Z" fill="#a78bfa"/>
    <path d="M55,36 L40,114 L22,114 Z M215,36 L200,114 L182,114 Z M135,0 L122,64 L104,64 Z" fill="#000" opacity=".1"/>
    ${flag(55, 38, '#fde047', 0)}${flag(215, 38, '#60a5fa', .4)}
    ${win(46, 150, 16, 28)}${win(206, 150, 16, 28)}${win(46, 210, 16, 28)}${win(206, 210, 16, 28)}${win(127, 84, 16, 30)}${win(92, 182, 14, 24)}${win(164, 182, 14, 24)}
    <path d="M112,300 L112,252 A23,23 0 0 1 158,252 L158,300 Z" fill="#8a5a2b"/><path d="M124,300 L124,240 M135,300 L135,232 M146,300 L146,240" stroke="#6e4520" stroke-width="2"/>
    <path d="M135,216 C129,208 120,212 124,220 L135,230 L146,220 C150,212 141,208 135,216 Z" fill="#f472b6"/>
    <path d="M70,190 L200,190 M70,240 L110,240 M160,240 L200,240 M28,170 L82,170 M28,240 L82,240 M188,170 L242,170 M188,240 L242,240" stroke="#d6caf2" stroke-width="2"/>
    ${part('tw', 92, 120, 0, star4(92, 120, 7, '#fff6b0'), .1)}${part('tw', 182, 96, 0, star4(182, 96, 6, '#fff'), .6)}`;
})() });

/* ---------- Schmuck der Jahreszeiten ---------- */
fig('schneemann', { w: 90, h: 124, flip: false, s: `
  <path d="M28,62 L8,44 M14,50 L6,48 M62,62 L84,46 M77,51 L86,50" stroke="#6e4520" stroke-width="3" stroke-linecap="round"/>
  ${volE(45, 98, 28, 25, '#fbfdff')}${volE(45, 60, 20, 18, '#fbfdff')}${volE(45, 30, 15, 14, '#fbfdff')}
  <path d="M28,44 C38,50 52,50 62,44 L62,51 C52,56 38,56 28,51 Z" fill="#e53935"/><path d="M54,50 L58,66 L64,64 L60,49 Z" fill="#c62828"/>
  <rect x="31" y="2" width="28" height="18" rx="2" fill="#2b2b2b"/><rect x="25" y="18" width="40" height="5" rx="2" fill="#2b2b2b"/><rect x="31" y="13" width="28" height="4" fill="#c62828"/>
  ${eye(39, 27, 2)}${eye(51, 27, 2)}<path d="M44,31 L26,35 L44,35 Z" fill="#f08a24"/>
  <circle cx="38" cy="38" r="1.2" fill="#2b2b2b"/><circle cx="42" cy="40" r="1.2" fill="#2b2b2b"/><circle cx="47" cy="40" r="1.2" fill="#2b2b2b"/><circle cx="51" cy="38" r="1.2" fill="#2b2b2b"/>
  <circle cx="45" cy="64" r="2.3" fill="#2b2b2b"/><circle cx="45" cy="74" r="2.3" fill="#2b2b2b"/><circle cx="45" cy="92" r="2.5" fill="#2b2b2b"/>` });

fig('schlitten', { w: 110, h: 52, s: `
  <path d="M6,30 C4,40 10,48 20,48 L104,48" stroke="#9aa4b2" stroke-width="4" fill="none" stroke-linecap="round"/>
  <path d="M30,30 L28,46 M84,30 L86,46" stroke="#8a5a2b" stroke-width="4" stroke-linecap="round"/>
  ${vol('M14,20 L100,20 L100,31 L14,31 Z', '#b5651d')}<path d="M14,25 L100,25" stroke="#8a4a14" stroke-width="1.5"/>
  <path d="M6,30 C2,24 6,18 12,20" stroke="#8a4a14" stroke-width="4" fill="none" stroke-linecap="round"/>` });

fig('weihnachtsbaum', { w: 110, h: 154, flip: false, s: (() => {
  const tier = (by, w, h) => `<path d="M55,${by - h} L${55 - w / 2},${by} Q55,${by + 6} ${55 + w / 2},${by} Z" fill="#2f7d46"/>`;
  const balls = [[40, 112, '#e53935'], [72, 104, '#f6c23e'], [56, 88, '#3b82f6'], [36, 78, '#f6c23e'], [68, 70, '#e53935'], [52, 52, '#f472b6'], [62, 120, '#3b82f6']]
    .map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="4.5" fill="${c}"/><circle cx="${x - 1.4}" cy="${y - 1.4}" r="1.4" fill="#fff" opacity=".7"/>`).join('');
  return `<rect x="49" y="124" width="12" height="12" fill="#7c4a26"/>${tier(126, 96, 44)}${tier(100, 76, 40)}${tier(74, 56, 36)}${tier(48, 36, 30)}
    <path d="M28,110 Q55,118 84,100 M34,86 Q55,92 76,78 M40,62 Q55,66 68,56" stroke="#f6c23e" stroke-width="2" fill="none"/>${balls}
    ${part('tw', 55, 14, 0, star5(55, 14, 11, '#ffd54a'), 0)}
    ${vol('M14,130 L40,130 L40,154 L14,154 Z', '#e53935')}<path d="M27,130 L27,154 M14,141 L40,141" stroke="#f6c23e" stroke-width="3"/>
    ${vol('M70,138 L96,138 L96,154 L70,154 Z', '#3b82f6')}<path d="M83,138 L83,154" stroke="#fff" stroke-width="3"/>`;
})() });

fig('kuerbis', { w: 84, h: 66, s: `
  ${volE(42, 42, 38, 24, '#f08c24')}<ellipse cx="28" cy="42" rx="16" ry="23" fill="#f59e3a"/><ellipse cx="56" cy="42" rx="16" ry="23" fill="#f59e3a"/><ellipse cx="42" cy="42" rx="12" ry="24" fill="#f7a94a"/>
  <ellipse cx="42" cy="42" rx="38" ry="24" fill="url(#fgr)"/>
  <path d="M40,20 C40,12 44,7 49,7 L49,11 C46,13 46,17 46,21 Z" fill="#6b8e23"/>
  ${leafPath(48, 16, 18, -15, 6, '#7cb342')}<path d="M44,14 C40,8 34,10 36,14" stroke="#7cb342" stroke-width="1.5" fill="none"/>` });

fig('pilze', { w: 70, h: 60, s: `
  ${vol('M30,60 C28,48 30,38 34,34 L44,34 C48,38 50,48 48,60 Z', '#efe3c8')}
  ${vol('M14,38 C14,20 28,12 40,12 C54,12 66,20 66,38 C52,42 28,42 14,38 Z', '#8b5a2b', 1)}
  ${vol('M8,60 C7,54 8,50 10,48 L16,48 C18,50 19,54 19,60 Z', '#efe3c8')}
  ${vol('M2,50 C2,42 8,38 13,38 C19,38 26,42 26,50 C18,52 8,52 2,50 Z', '#9a6534', 1)}
  <path d="M4,60 L66,60" stroke="#5fb04a" stroke-width="3" stroke-linecap="round"/>` });

fig('kastanie', { w: 64, h: 46, s: (() => {
  let sp = '';
  for (let i = 0; i < 9; i++) { const a = Math.PI + i / 8 * Math.PI * .9, x = 22 + Math.cos(a) * 16, y = 40 + Math.sin(a) * 18; sp += `<path d="M${R(x)},${R(y)} L${R(22 + Math.cos(a) * 24)},${R(40 + Math.sin(a) * 26)}" stroke="#7a9a4a" stroke-width="1.5"/>`; }
  return `${sp}<path d="M6,40 C6,26 14,20 24,22 L34,40 Z" fill="#8fb35e"/><path d="M10,40 C10,30 16,26 23,27 L30,40 Z" fill="#f2ead0"/>
    ${vol('M24,42 C20,30 28,18 40,18 C54,18 61,28 59,38 C57,45 30,47 24,42 Z', '#7a3d16', 1)}
    <path d="M26,42 C32,38 50,38 58,40 C56,45 32,47 26,42 Z" fill="#d9b48a"/><ellipse cx="36" cy="26" rx="6" ry="3" fill="#fff" opacity=".35" transform="rotate(-20 36 26)"/>`;
})() });

fig('drachen', { w: 90, h: 150, flip: false, s: `
  ${part('tail', 45, 92, 10, `<path d="M45,92 C38,106 52,118 44,132 C40,140 46,146 44,150" stroke="#7a6a9a" stroke-width="1.6" fill="none"/>
    <path d="M38,104 L46,108 L38,112 Z M52,104 L44,108 L52,112 Z" fill="#f472b6"/><path d="M40,124 L48,128 L40,132 Z M54,124 L46,128 L54,132 Z" fill="#60a5fa"/>`, 0, .5)}
  <path d="M45,6 L76,40 L45,40 Z" fill="#e53935"/><path d="M45,6 L14,40 L45,40 Z" fill="#f6c23e"/><path d="M14,40 L45,92 L45,40 Z" fill="#3b82f6"/><path d="M76,40 L45,92 L45,40 Z" fill="#43a047"/>
  <path d="M45,6 L45,92 M14,40 L76,40" stroke="#8a5a2b" stroke-width="2"/>
  <path d="M45,6 L76,40 L45,92 L14,40 Z" fill="url(#fgr)"/>` });

fig('kueken_ei', { w: 64, h: 62, s: `
  <circle cx="32" cy="32" r="14" fill="#ffd84d"/><circle cx="32" cy="32" r="14" fill="url(#fgr)"/>
  <path d="M19,33 L13,30 L19,28 Z" fill="#f08a24"/>${eye(25, 29, 2.2)}
  ${vol('M10,40 C10,54 22,62 32,62 C44,62 54,54 54,40 L48,34 L42,40 L36,32 L30,40 L24,33 L18,40 L14,34 Z', '#f8f1e4')}
  <path d="M20,22 L24,16 L30,22 L36,13 L42,22 L46,16 C44,8 38,4 32,4 C24,4 20,10 20,22 Z" fill="#f8f1e4" transform="rotate(-12 32 14)"/>` });

fig('spross', { w: 50, h: 54, flip: false, s: `<ellipse cx="25" cy="52" rx="18" ry="4" fill="#8a5a2b"/>${stem('M25,52 C25,40 24,30 25,22', 3)}
  <path d="M25,26 C16,14 4,16 2,22 C10,30 20,30 25,26 Z" fill="#6cc04a"/><path d="M25,24 C32,12 44,12 48,18 C40,26 30,28 25,24 Z" fill="#5fb04a"/>` });

fig('margeriten', { w: 84, h: 60, s: `${stem('M20,60 C20,48 18,38 20,28', 2.5)}${stem('M44,60 C44,44 44,32 45,18', 2.5)}${stem('M66,60 C66,50 64,44 66,36', 2.5)}
  ${leafPath(30, 58, 14, -40, 5, '#5fb04a')}${leafPath(56, 58, 14, 220, 5, '#4f9a3a')}
  ${daisy(20, 24, 14)}${daisy(45, 14, 15)}${daisy(66, 32, 13)}` });

fig('schirm', { w: 120, h: 150, flip: false, s: (() => {
  let seg = '';
  for (let i = 0; i < 6; i++) { const a0 = Math.PI + i / 6 * Math.PI, a1 = Math.PI + (i + 1) / 6 * Math.PI; seg += `<path d="M60,40 L${R(60 + Math.cos(a0) * 54)},${R(40 + Math.sin(a0) * 36)} A54,36 0 0 1 ${R(60 + Math.cos(a1) * 54)},${R(40 + Math.sin(a1) * 36)} Z" fill="${i % 2 ? '#fff' : '#e53935'}"/>`; }
  return `<path d="M60,30 L60,146" stroke="#d8cfb4" stroke-width="4" stroke-linecap="round"/>${seg}<path d="M6,40 A54,36 0 0 1 114,40 Z" fill="url(#fgr)"/>
    <circle cx="60" cy="4" r="3" fill="#e53935"/><path d="M6,40 q9,6 18,0 q9,6 18,0 q9,6 18,0 q9,6 18,0 q9,6 18,0 q9,6 18,0" stroke="#c62828" stroke-width="2" fill="none"/>
    <path d="M8,146 L96,146 L112,150 L0,150 Z" fill="#60a5fa"/><path d="M30,146 L28,150 M56,146 L56,150 M82,146 L86,150" stroke="#fff" stroke-width="3"/>`;
})() });

fig('erdbeeren', { w: 74, h: 52, s: (() => {
  const berry = (x, y) => `<path d="M${x - 8},${y - 6} C${x - 8},${y + 6} ${x - 2},${y + 12} ${x},${y + 12} C${x + 2},${y + 12} ${x + 8},${y + 6} ${x + 8},${y - 6} C${x + 4},${y - 9} ${x - 4},${y - 9} ${x - 8},${y - 6} Z" fill="#e53935"/><path d="M${x - 6},${y - 7} L${x},${y - 12} L${x + 6},${y - 7} L${x},${y - 5} Z" fill="#43a047"/><circle cx="${x - 3}" cy="${y}" r=".9" fill="#ffe08a"/><circle cx="${x + 3}" cy="${y + 2}" r=".9" fill="#ffe08a"/><circle cx="${x}" cy="${y + 6}" r=".9" fill="#ffe08a"/>`;
  return `${leafPath(37, 30, 22, 200, 9, '#4f9a3a')}${leafPath(37, 30, 22, -20, 9, '#5fb04a')}${leafPath(37, 30, 20, -90, 9, '#43a047')}${berry(16, 38)}${berry(38, 40)}${berry(58, 36)}`;
})() });

fig('melone', { w: 96, h: 62, s: `
  ${volE(36, 40, 32, 21, '#2e8b3a')}
  <path d="M10,34 C20,30 30,30 40,34 M8,44 C20,40 34,40 46,46 M30,22 C34,30 36,44 34,58" stroke="#1f6b2a" stroke-width="3" fill="none" opacity=".7"/>
  <path d="M60,60 L94,60 C94,42 82,30 64,32 Z" fill="#43a047"/><path d="M63,58 L91,58 C91,44 81,35 66,36 Z" fill="#f05a5a"/>
  <circle cx="72" cy="50" r="1.4" fill="#2b2b2b"/><circle cx="80" cy="46" r="1.4" fill="#2b2b2b"/><circle cx="84" cy="54" r="1.4" fill="#2b2b2b"/>` });

fig('laub', { w: 74, h: 30, s: [[10, 26, 14, -20, '#e07b24'], [24, 24, 14, -160, '#d1452c'], [36, 26, 15, -30, '#f2b632'], [50, 24, 14, 200, '#b45309'], [62, 26, 12, -15, '#e07b24'], [30, 20, 12, -90, '#c2410c']]
  .map(([x, y, l, a, c]) => leafPath(x, y, l, a, 5, c)).join('') });

/* ---------- Regenbogen (Belohnung) ---------- */
fig('regenbogen', { w: 220, h: 130, flip: false, s: (() => {
  const rc = ['#ff6b6b', '#ffa94d', '#ffd43b', '#69db7c', '#4dabf7', '#748ffc', '#da77f2'];
  const arcs = rc.map((c, i) => { const r = 96 - i * 10; return `<path d="M${110 - r},118 A${r},${r} 0 0 1 ${110 + r},118" stroke="${c}" stroke-width="10.5" fill="none"/>`; }).join('');
  const cloud = x => `<g fill="#fff"><ellipse cx="${x}" cy="114" rx="24" ry="14"/><ellipse cx="${x - 16}" cy="120" rx="16" ry="10"/><ellipse cx="${x + 17}" cy="120" rx="17" ry="10"/><ellipse cx="${x + 2}" cy="104" rx="14" ry="12"/></g>`;
  return `${arcs}${cloud(24)}${cloud(196)}`;
})() });

/* ---------- Zuordnung: welche Figur zu welchem Emoji gehört (alte Spielstände, Regenblumen) ---------- */
const EMOJI_FIG = { '🌼': 'margerite', '🌷': 'tulpe', '🌺': 'zauberbluete', '🍀': 'klee', '🌸': 'bluete', '🌻': 'sonnenblume', '🍄': 'pilze', '🍂': 'laub', '🍁': 'laub', '⛄': 'schneemann' };
const figFor = o => (o && o.f && FIG[o.f]) ? o.f : (o && FIG[o.id]) ? o.id : (o && EMOJI_FIG[o.e]) || 'margerite';
// kleine Blätter und Blütenblätter, die durch die Luft wehen
const fxLeaf = c => `<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10,1 L12,6 L17,4 L15,9 L19,11 L14,13 L15,18 L10,15 L5,18 L6,13 L1,11 L5,9 L3,4 L8,6 Z" fill="${c}"/><path d="M10,4 L10,19" stroke="#7a3d16" stroke-width="1" opacity=".6"/></svg>`;
const fxPetal = () => `<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10,2 C15,6 15,14 10,18 C5,14 5,6 10,2 Z" fill="#fbcfe8"/><path d="M10,4 L10,16" stroke="#f9a8d4" stroke-width="1"/></svg>`;
const fxDrop = c => `<svg viewBox="0 0 20 26" aria-hidden="true"><path d="M10,1 C14,9 18,13 18,18 C18,22.5 14.5,25 10,25 C5.5,25 2,22.5 2,18 C2,13 6,9 10,1 Z" fill="${c || '#7cc8f2'}"/><ellipse cx="7" cy="17" rx="2" ry="3.2" fill="#fff" opacity=".6"/></svg>`;
