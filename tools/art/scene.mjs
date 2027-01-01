/* 背景：一点透視の小さなカメラと，花・葉・空の部品で組み立てる（1920×1080） */
export const BW = 1920, BH = 1080;
let seed = 7;
export const srand = (n) => { seed = n; };
const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const rr = (a, b) => a + rnd() * (b - a);
const pick = (a) => a[Math.floor(rnd() * a.length)];
const f1 = (n) => Math.round(n * 10) / 10;
export const poly = (pts, fill, extra = '') => `<polygon points="${pts.map((p) => p.map(f1).join(',')).join(' ')}" fill="${fill}" ${extra}/>`;
export const rect = (x, y, w, h, fill, extra = '') => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" fill="${fill}" ${extra}/>`;
const line = (a, b, c, w, extra = '') => `<path d="M${a.map(f1)} L${b.map(f1)}" stroke="${c}" stroke-width="${w}" ${extra}/>`;
const DEFS = `
<filter id="b2"><feGaussianBlur stdDeviation="2"/></filter><filter id="b5" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="5"/></filter>
<filter id="b14" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="14"/></filter><filter id="b40" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="40"/></filter>
<filter id="cloud" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="9" result="b"/><feTurbulence type="fractalNoise" baseFrequency=".011" numOctaves="4" seed="4"/><feDisplacementMap in="b" scale="80"/><feGaussianBlur stdDeviation="2.4"/></filter>
<filter id="paint" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".028" numOctaves="3" seed="9"/><feDisplacementMap in="SourceGraphic" scale="9"/></filter>
<filter id="wood" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".0016 .045" numOctaves="4" seed="3"/><feColorMatrix values="0 0 0 0 .25  0 0 0 0 .13  0 0 0 0 .06  0 0 0 2.2 -1"/><feComposite in2="SourceGraphic" operator="in"/></filter>
<filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".75" numOctaves="2"/><feColorMatrix values="0 0 0 0 .5  0 0 0 0 .5  0 0 0 0 .5  0 0 0 .5 -.12"/></filter>
${[['f0', '#fff4f6', '#f3a9bd'], ['f1', '#fbdbe4', '#e58aa6'], ['f2', '#f4bccb', '#cf6f90'], ['f3', '#e49bb2', '#b55a7c']].map(([id, c, d]) => `<g id="${id}">${[0, 72, 144, 216, 288].map((a) => `<path d="M0,0 C-5,-4 -5,-11 -1.4,-12 L0,-10.4 L1.4,-12 C5,-11 5,-4 0,0Z" fill="${c}" transform="rotate(${a})"/>`).join('')}<circle r="2" fill="${d}"/></g>`).join('')}`;
const g = (id, stops, v = [0, 0, 0, 1]) => `<linearGradient id="${id}" x1="${v[0]}" y1="${v[1]}" x2="${v[2]}" y2="${v[3]}">${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}" ${a === undefined ? '' : `stop-opacity="${a}"`}/>`).join('')}</linearGradient>`;
export const wrap = (inner, defs = '') => `<svg xmlns="http://www.w3.org/2000/svg" width="${BW}" height="${BH}" viewBox="0 0 ${BW} ${BH}"><defs>${DEFS}${defs}</defs>${inner}<rect width="${BW}" height="${BH}" filter="url(#grain)" opacity=".05"/></svg>`;

/* 桜の塊：奥の影，中間，手前の花の三層 */
function blossom(blobs, dens = 1, tone = 0, scale = 1) {
  let s = '';
  const layer = (c, k, dx, dy, o) => { s += `<g fill="${c}" opacity="${o}" filter="url(#paint)">`; blobs.forEach(([x, y, r]) => { for (let i = 0; i < 9; i++) { const a = rr(0, 6.3), q = rr(0, r * 0.75); s += `<circle cx="${f1(x + Math.cos(a) * q + dx)}" cy="${f1(y + Math.sin(a) * q * 0.8 + dy)}" r="${f1(rr(0.22, 0.46) * r * k)}"/>`; } }); s += '</g>'; };
  const T = tone === 2 ? ['#7c5578', '#a87395', '#c995ab'] : tone === 1 ? ['#c98295', '#e9a9ac', '#f8cfc4'] : ['#d58aa4', '#efb1c3', '#fbd9e2'];
  layer(T[0], 1, 6, 10, 0.85); layer(T[1], 0.9, 0, 0, 0.95); layer(T[2], 0.66, -6, -10, 0.9);
  blobs.forEach(([x, y, r]) => { const n = Math.round(r * r * 0.0125 * dens / scale); for (let i = 0; i < n; i++) { const a = rr(0, 6.3), q = Math.sqrt(rnd()) * r * 1.08, py = Math.sin(a) * q * 0.85; const u = py < -r * 0.15 ? pick(['f0', 'f0', 'f1']) : py < r * 0.35 ? pick(['f0', 'f1', 'f1', 'f2']) : pick(['f1', 'f2', 'f3']); s += `<use href="#${u}" transform="translate(${f1(x + Math.cos(a) * q)},${f1(y + py)}) rotate(${Math.round(rr(0, 72))}) scale(${f1(rr(0.55, 1.25) * scale)},${f1(rr(0.5, 1.15) * scale)})"/>`; } });
  return s;
}
function foliage(blobs, cols = ['#3d6b4f', '#5f8f5c', '#8fb673', '#bdd28c']) {
  let s = '';
  cols.forEach((c, k) => { s += `<g fill="${c}" filter="url(#paint)" opacity=".95">`; blobs.forEach(([x, y, r]) => { const n = 12 + k * 16; for (let i = 0; i < n; i++) { const a = rr(0, 6.3), q = Math.sqrt(rnd()) * r * (1 - k * 0.1); s += `<ellipse cx="${f1(x + Math.cos(a) * q - k * r * 0.06)}" cy="${f1(y + Math.sin(a) * q * 0.85 - k * r * 0.1)}" rx="${f1(r * rr(0.1, 0.24) * (1 - k * 0.2))}" ry="${f1(r * rr(0.08, 0.17) * (1 - k * 0.2))}"/>`; } }); s += '</g>'; });
  return s;
}
const branch = (d, w, c = '#5b4043') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#8d6a66" stroke-width="${w * 0.28}" stroke-linecap="round" transform="translate(${-w * 0.18},${-w * 0.2})" opacity=".7"/>`;
const clouds = (list, c = '#fff', o = 0.92) => `<g filter="url(#cloud)" fill="${c}" opacity="${o}">${list.map(([x, y, w]) => { let s = ''; for (let i = 0; i < 9; i++) s += `<ellipse cx="${f1(x + rr(-0.5, 0.5) * w)}" cy="${f1(y + rr(-0.1, 0.07) * w)}" rx="${f1(w * rr(0.1, 0.24))}" ry="${f1(w * rr(0.035, 0.085))}"/>`; return s; }).join('')}</g>`;
const petals = (n, box, o = 0.9) => { let s = ''; for (let i = 0; i < n; i++) s += `<path d="M0,0 C-5,-4 -5,-11 -1.4,-12 L0,-10.4 L1.4,-12 C5,-11 5,-4 0,0Z" fill="${pick(['#fbdbe4', '#f6c3d0', '#fff0f3'])}" opacity="${o}" transform="translate(${f1(rr(box[0], box[2]))},${f1(rr(box[1], box[3]))}) rotate(${Math.round(rr(0, 360))}) scale(${f1(rr(0.8, 1.7))},${f1(rr(0.5, 1.3))})"/>`; return s; };

/* 校舎（正面） */
function school(x, y, s, lit = false) {
  let o = `<g transform="translate(${x},${y}) scale(${s})">`;
  o += rect(-330, 0, 660, 300, '#eef0f4') + rect(-330, 0, 660, 16, '#cfd6e2') + rect(60, 16, 270, 284, '#dfe4ee');
  o += rect(-70, -120, 140, 420, '#f8f8fa') + rect(20, -120, 50, 420, '#dde3ee') + rect(-80, -132, 160, 16, '#c3ccdb');
  o += `<circle cx="0" cy="-62" r="34" fill="#fff" stroke="#8d9ab2" stroke-width="5"/><path d="M0,-62 V-84 M0,-62 L15,-54" stroke="#47536b" stroke-width="4"/>`;
  for (let r = 0; r < 4; r++) for (let c = 0; c < 7; c++) for (const q of [-1, 1]) { const wx = q < 0 ? -318 + c * 35 : 82 + c * 35; if (c < 7) o += rect(wx, 34 + r * 66, 27, 38, lit ? '#ffdf9a' : '#8fb0d2') + rect(wx, 34 + r * 66, 27, 12, lit ? '#fff0c4' : '#c3d9ec') + rect(wx + 12, 34 + r * 66, 3, 38, '#eef0f4'); }
  for (let r = 0; r < 4; r++) o += rect(-44, 34 + r * 66, 88, 38, '#89a9cb') + rect(-44, 34 + r * 66, 88, 12, '#c0d6ea') + rect(-16, 34 + r * 66, 4, 38, '#f8f8fa') + rect(14, 34 + r * 66, 4, 38, '#f8f8fa');
  return o + '</g>';
}
const skyDay = g('sky', [[0, '#4f95d8'], [0.45, '#8fc4ec'], [0.8, '#d3e9f6'], [1, '#f4f3ee']]);
/* 窓の外に見える景色 */
function outside(x0, x1, y0, y1, o = {}) {
  let s = rect(x0, y0, x1 - x0, y1 - y0, 'url(#sky)') + clouds([[x0 + (x1 - x0) * 0.4, y0 + (y1 - y0) * 0.25, 420], [x0 + (x1 - x0) * 0.85, y0 + (y1 - y0) * 0.35, 380]]);
  if (o.school) s += school(...o.school);
  const b = []; const w = x1 - x0, h = y1 - y0;
  if (o.dense) { const c = [[60, 60], [300, 20], [520, 160], [740, 300], [940, 330], [150, 560], [420, 640], [680, 560], [20, 380], [860, 480]]; c.forEach(([x, y]) => { for (let i = 0; i < 4; i++) b.push([x + rr(-90, 90), y + rr(-60, 60), rr(70, 125)]); }); }
  else for (let i = 0; i < (o.n || 16); i++) b.push([x0 + rr(0, 1) * w * (o.spread || 1), y0 + h * (o.low ? rr(0.5, 1.02) : rr(0, 1)), rr(60, 120)]);
  return s + foliage([[x0 + w * 0.3, y1, 150], [x0 + w * 0.7, y1 + 10, 170], [x0 + w * 0.95, y1, 140]]) + branch(`M${x0 - 20},${y0 + h * 0.85} C${x0 + w * 0.25},${y0 + h * 0.6} ${x0 + w * 0.45},${y0 + h * 0.45} ${x0 + w * 0.8},${y0 + h * 0.3}`, 16) + blossom(b, 0.9);
}
/* カメラ */
const cam = (vx, vy, f, eye = 1.5) => (x, y, z) => [vx + (f * x) / z, vy - (f * (y - eye)) / z];
const quad = (P, a, b, c, d, fill, extra) => poly([P(...a), P(...b), P(...c), P(...d)], fill, extra);
function box(P, x0, x1, y0, y1, z0, z1, top, front, side) {
  let s = ''; if (x0 > 0) s += quad(P, [x0, y0, z0], [x0, y1, z0], [x0, y1, z1], [x0, y0, z1], side); if (x1 < 0) s += quad(P, [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1], side);
  return s + quad(P, [x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1], top) + quad(P, [x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0], front);
}
function desk(P, x, z) {
  const leg = '#8b93a3'; let s = '';
  const l = (a, b, w = 0.03) => line(P(...a), P(...b), leg, Math.max(2, w * 1000 / a[2]), 'stroke-linecap="round"');
  s += l([x + 0.03, 0.66, z + 0.38], [x + 0.03, 0, z + 0.38]) + l([x + 0.62, 0.66, z + 0.38], [x + 0.62, 0, z + 0.38]);
  s += box(P, x, x + 0.65, 0.56, 0.68, z, z + 0.42, '#d9a566', '#9a6c40', '#83593a') + quad(P, [x, 0.68, z], [x + 0.4, 0.68, z], [x + 0.65, 0.68, z + 0.42], [x + 0.25, 0.68, z + 0.42], '#ffe3ad', 'opacity=".55"');
  s += l([x + 0.03, 0.56, z], [x + 0.03, 0, z]) + l([x + 0.62, 0.56, z], [x + 0.62, 0, z]);
  const c = z - 0.42; /* 椅子 */
  s += l([x + 0.12, 0.4, c + 0.3], [x + 0.12, 0, c + 0.3]) + l([x + 0.53, 0.4, c + 0.3], [x + 0.53, 0, c + 0.3]) + quad(P, [x + 0.1, 0.42, c], [x + 0.55, 0.42, c], [x + 0.55, 0.42, c + 0.36], [x + 0.1, 0.42, c + 0.36], '#c08a52');
  s += l([x + 0.11, 0.84, c], [x + 0.11, 0, c]) + l([x + 0.54, 0.84, c], [x + 0.54, 0, c]) + quad(P, [x + 0.1, 0.66, c], [x + 0.55, 0.66, c], [x + 0.55, 0.84, c], [x + 0.1, 0.84, c], '#c9935a') + quad(P, [x + 0.1, 0.8, c], [x + 0.55, 0.8, c], [x + 0.55, 0.84, c], [x + 0.1, 0.84, c], '#f0c68a');
  return s;
}
/* 左壁の窓列と床の光 */
function windowWall(P, X, H, zs, w, y0, y1, out, clipId, frame = '#e9e6df') {
  let clip = '', fr = '';
  zs.forEach((z) => {
    clip += poly([P(X, y0, z), P(X, y1, z), P(X, y1, z + w), P(X, y0, z + w)], '#000');
    const e = (a, b, k) => line(P(X, ...a), P(X, ...b), frame, Math.max(2, k * 1000 / a[1]), 'stroke-linecap="square"');
    for (const q of [0, 0.5, 1]) fr += e([y0, z + w * q], [y1, z + w * q], 0.045);
    const ym = y0 + (y1 - y0) * 0.68;
    fr += poly([P(X, ym - 0.025, z), P(X, ym + 0.025, z), P(X, ym + 0.025, z + w), P(X, ym - 0.025, z + w)], frame);
    fr += poly([P(X, y1, z), P(X, y1 + 0.05, z), P(X, y1 + 0.05, z + w), P(X, y1, z + w)], '#b9b3ad') + poly([P(X, y0 - 0.07, z), P(X, y0, z), P(X, y0, z + w), P(X, y0 - 0.07, z + w)], '#fffaf0');
  });
  return `<clipPath id="${clipId}">${clip}</clipPath><g clip-path="url(#${clipId})">${out}<rect width="1920" height="1080" fill="#fff6df" opacity=".14"/></g>${fr}`;
}
const floorLight = (P, X, zs, w, c = '#ffdf9f', o = 0.8, len = 2.1) => `<g filter="url(#b2)" opacity="${o}">${zs.map((z) => [0, 1].map((h) => [0, 1].map((v) => { const a = X + 0.35 + v * len * 0.46, b = a + len * 0.42, zz = z + 0.25 + h * w * 0.5, zw = w * 0.44, sk = 0.28; return quad(P, [a, 0, zz + (a - X) * sk], [b, 0, zz + (b - X) * sk], [b, 0, zz + zw + (b - X) * sk], [a, 0, zz + zw + (a - X) * sk], c); }).join('')).join('')).join('')}</g>`;
const shafts = (list, c = '#ffe9b8', o = 0.2) => `<g filter="url(#b14)" opacity="${o}" style="mix-blend-mode:screen">${list.map((p) => poly(p, c)).join('')}</g>`;

export const scenes = {
  slope() {
    srand(21);
    let s = rect(0, 0, BW, BH, 'url(#sky)') + clouds([[420, 250, 620], [860, 420, 520], [200, 560, 560], [1250, 130, 420]]) + clouds([[640, 610, 700], [120, 700, 500]], '#fff', 0.7);
    s += `<g opacity=".8"><path d="M0,800 Q160,752 330,778 T700,752 T1100,790 V1080 H0Z" fill="#9dbcd6"/><path d="M0,850 Q220,812 480,836 T1000,820 V1080 H0Z" fill="#84a8bd"/></g>`;
    for (let i = 0; i < 90; i++) { const x = rr(0, 760), y = rr(836, 900); s += rect(x, y, rr(10, 30), rr(8, 22), pick(['#e6ebf1', '#c9d5e2', '#d9cfcf', '#b6c8d9']), 'opacity=".8"'); }
    s += school(1260, 330, 0.98);
    s += foliage([[900, 640, 150], [1010, 590, 120], [1540, 560, 150], [1630, 500, 150], [820, 760, 140], [1500, 640, 100]]);
    /* 坂道 */
    s += poly([[1180, 600], [1420, 600], [1990, 1080], [560, 1080]], 'url(#road)');
    for (let i = 0; i < 9; i++) { const t = (i / 9) ** 2, y = 606 + t * 480; s += line([1172 - t * 620, y], [1428 + t * 570, y + 3], '#c8bdb6', 1 + t * 4, 'opacity=".6"'); }
    s += `<g filter="url(#b5)" opacity=".34" fill="#77809f">${Array.from({ length: 60 }, () => { const y = rr(640, 1070), k = (y - 600) / 480; return `<ellipse cx="${f1(1300 + rr(-0.2, 1.1) * 560 * k)}" cy="${f1(y)}" rx="${f1(rr(20, 70) * (k + 0.2))}" ry="${f1(rr(5, 16) * (k + 0.2))}"/>`; }).join('')}</g>`;
    s += poly([[1420, 600], [1990, 1080], [1990, 500], [1440, 540]], 'url(#wall)');
    for (let i = 0; i < 70; i++) { const u = rnd(), v = rnd(), x = 1450 + u * u * 470, k = (x - 1420) / 520; const yb = 600 + k * 440, yt = 540 - k * 36; s += `<path d="M${f1(x)},${f1(yt + (yb - yt) * v)} h${f1(18 + k * 60)}" stroke="#a79f9c" stroke-width="${f1(1 + k * 3)}" opacity=".55"/>`; }
    s += foliage([[640, 940, 150], [500, 1040, 170], [760, 860, 110], [350, 1080, 150]], ['#35604a', '#55875a', '#86b06e', '#c0d68f']);
    /* 手すり */
    const rail = (t) => [1176 - t * 640, 590 + t * 420];
    for (const k of [0, 42, 84]) s += `<path d="M1176,${590 - k * 0.3} Q900,${740 - k} 520,${1040 - k * 2.2}" fill="none" stroke="${k === 84 ? '#eef2f6' : '#aab5c2'}" stroke-width="${k === 84 ? 13 : 7}"/>`;
    for (let i = 1; i < 9; i++) { const t = (i / 8) ** 1.5, [x, y] = rail(t); s += line([x, y - 30 - t * 130], [x - 2, y + 20 + t * 40], '#c2ccd6', 4 + t * 9); }
    /* 桜 */
    s += branch('M1905,1080 C1850,800 1870,560 1800,380 C1760,270 1690,200 1560,130', 74) + branch('M1830,440 C1760,360 1660,330 1590,320', 30) + branch('M1850,300 C1880,200 1900,120 1920,40', 40);
    s += blossom([[1580, 90, 130], [1700, 70, 150], [1830, 110, 150], [1900, 220, 130], [1470, 50, 110], [1640, 200, 110], [1560, 300, 80], [1760, 260, 100], [1380, 20, 80], [1890, 360, 90]], 1);
    s += branch('M-20,70 C130,90 260,60 430,40', 22) + blossom([[40, 30, 120], [170, 20, 110], [300, 10, 90], [20, 130, 80], [420, 20, 60], [520, 0, 50]], 1);
    s += petals(46, [0, 150, 1900, 1060]);
    s += `<rect width="1920" height="1080" fill="url(#sun)"/>`;
    return wrap(s, skyDay + g('road', [[0, '#ece4dc'], [1, '#cfc4c0']]) + g('wall', [[0, '#d8d3d0'], [1, '#b2abab']]) + g('sun', [[0, '#fff3d0', 0.3], [0.5, '#fff', 0]], [0, 0, 1, 1]));
  },
  classroom() {
    srand(5); const P = cam(1010, 430, 1040, 1.35), zs = [1.3, 3.1, 4.9, 6.7], w = 1.55;
    let s = rect(0, 0, BW, BH, '#d8cfc4') + quad(P, [-2.9, 3, 1], [4, 3, 1], [4, 3, 9], [-2.9, 3, 9], '#cfcac4');
    s += quad(P, [-2.9, 0, 9], [4, 0, 9], [4, 3, 9], [-2.9, 3, 9], 'url(#back)');
    s += quad(P, [-2.9, 0, 1], [-2.9, 0, 9], [-2.9, 3, 9], [-2.9, 3, 1], 'url(#lw)') + quad(P, [-2.9, 0, 0.9], [4, 0, 0.9], [4, 0, 9], [-2.9, 0, 9], 'url(#fl)');
    for (let i = 0; i < 24; i++) { const x = -2.9 + i * 0.3; s += line(P(x, 0, 0.95), P(x, 0, 9), '#8d6646', 1.4, 'opacity=".35"'); }
    s += windowWall(P, -2.9, 3, zs, w, 0.95, 2.6, outside(-200, 1000, -200, 760, { school: [520, 300, 0.62], n: 24 }), 'cw');
    s += quad(P, [-1.3, 0.8, 8.95], [3.1, 0.8, 8.95], [3.1, 2.25, 8.95], [-1.3, 2.25, 8.95], '#b48a5c') + quad(P, [-1.22, 0.87, 8.9], [3.02, 0.87, 8.9], [3.02, 2.18, 8.9], [-1.22, 2.18, 8.9], 'url(#bb)');
    s += `<g stroke="#e9f0ea" stroke-width="2.4" opacity=".5" fill="none"><path d="M890,372 h86 M890,390 h60 M1300,366 h48 M1300,384 h34"/></g>` + quad(P, [0.3, 0, 8], [1.5, 0, 8], [1.5, 0.95, 8], [0.3, 0.95, 8], '#9a7150') + quad(P, [0.24, 0.95, 7.8], [1.56, 0.95, 7.8], [1.56, 1.02, 8], [0.24, 1.02, 8], '#c89b6c');
    for (const z of [2.4, 4.4, 6.6]) for (const x of [-1, 1.6]) s += quad(P, [x, 2.95, z], [x + 1.1, 2.95, z], [x + 1.1, 2.95, z + 0.24], [x, 2.95, z + 0.24], '#fffdf4');
    s += floorLight(P, -2.9, zs, w, '#ffe0a0', 0.75, 2.6);
    for (const z of [6.9, 5.5, 4.2, 3.0, 1.95]) for (const x of [3.0, -2.2, 1.9, -1.15, 0.85, -0.15]) s += desk(P, x, z);
    s += shafts([[[120, 0], [560, 80], [1300, 1080], [500, 1080]], [[560, 150], [700, 180], [1600, 1080], [1380, 1080]]]);
    return wrap(s + petals(5, [60, 620, 800, 1000], 0.8) + rect(0, 0, BW, BH, 'url(#warm)'), skyDay + g('back', [[0, '#e9e1d4'], [1, '#cdbfae']]) + g('lw', [[0, '#cbbfb2'], [1, '#e8ddcb']], [0, 0, 1, 0]) + g('fl', [[0, '#c69a6b'], [1, '#98704f']]) + g('bb', [[0, '#35594f'], [1, '#27463f']]) + g('warm', [[0, '#ffe2a8', 0.2], [0.6, '#ffe2a8', 0]], [0, 0, 1, 0]));
  },
  corridor() {
    srand(9); const P = cam(1310, 400, 980, 1.5), zs = [1.05, 3.0, 4.95, 6.9, 8.85, 10.8], w = 1.6, X = -1.75, R = 1.55, Z = 15;
    let s = rect(0, 0, BW, BH, '#d9d2c8') + quad(P, [X, 2.9, 0.8], [R, 2.9, 0.8], [R, 2.9, Z], [X, 2.9, Z], 'url(#ce)') + quad(P, [X, 0, 0.7], [R, 0, 0.7], [R, 0, Z], [X, 0, Z], 'url(#fl)');
    s += quad(P, [R, 0, 0.7], [R, 0, Z], [R, 2.9, Z], [R, 2.9, 0.7], 'url(#rw)') + quad(P, [X, 0, 0.7], [X, 0, Z], [X, 2.9, Z], [X, 2.9, 0.7], 'url(#lw)');
    /* 奥の階段と窓 */
    s += quad(P, [X, 0, Z], [R, 0, Z], [R, 2.9, Z], [X, 2.9, Z], '#efe4d0') + quad(P, [X + 0.5, 1.5, Z], [R - 0.5, 1.5, Z], [R - 0.5, 2.7, Z], [X + 0.5, 2.7, Z], '#fffbe9');
    for (let i = 0; i < 8; i++) s += quad(P, [X + 0.4, i * 0.16, Z - 0.1], [R - 0.4, i * 0.16, Z - 0.1], [R - 0.4, i * 0.16 + 0.09, Z - 0.1], [X + 0.4, i * 0.16 + 0.09, Z - 0.1], i % 2 ? '#c9b79c' : '#dccdb2');
    s += windowWall(P, X, 2.9, zs, w, 0.95, 2.6, outside(-300, 1000, -60, 860, { dense: 1, n: 44 }), 'kw');
    s += quad(P, [X, 0, 0.7], [X, 0, Z], [X, 0.14, Z], [X, 0.14, 0.7], '#8f8377');
    for (const z of [3.4, 7.2, 11]) { /* 引き戸 */ s += quad(P, [R, 0, z], [R, 0, z + 1.7], [R, 2.1, z + 1.7], [R, 2.1, z], '#a9835d'); for (const q of [0.1, 0.95]) s += quad(P, [R, 1.0, z + q], [R, 1.0, z + q + 0.6], [R, 1.9, z + q + 0.6], [R, 1.9, z + q], '#c9dbe4'); s += quad(P, [R, 2.2, z], [R, 2.2, z + 1.7], [R, 2.65, z + 1.7], [R, 2.65, z], '#bfd2dc'); }
    s += quad(P, [R, 1.02, 1.75], [R, 1.02, 3.1], [R, 2.2, 3.1], [R, 2.2, 1.75], '#a87d4e') + quad(P, [R, 1.07, 1.8], [R, 1.07, 3.05], [R, 2.15, 3.05], [R, 2.15, 1.8], '#3f6a58');
    [[1.9, 1.35, 0.35, 0.55, '#fdf9ec'], [2.35, 1.25, 0.3, 0.4, '#f8dfe4'], [2.35, 1.75, 0.3, 0.3, '#fdf9ec'], [2.72, 1.3, 0.25, 0.55, '#dfeaf5']].forEach(([z, y, a, b, c]) => { s += quad(P, [R, y, z], [R, y, z + a], [R, y + b, z + a], [R, y + b, z], c); });
    for (const z of [1.5, 3.3, 5.1, 7, 9, 11.4]) s += quad(P, [-0.35, 2.88, z], [0.15, 2.88, z], [0.15, 2.88, z + 0.9], [-0.35, 2.88, z + 0.9], '#fffef6');
    s += floorLight(P, X, zs, w, '#ffd990', 0.85, 2.3);
    /* 床の映り込みと右壁に届く光 */
    s += `<g filter="url(#b14)" opacity=".35">${quad(P, [X + 0.5, 0, 9], [R - 0.5, 0, 9], [R - 0.5, 0, Z], [X + 0.5, 0, Z], '#fff')}${poly([[1230, 560], [1390, 560], [1500, 1080], [1020, 1080]], '#fff6df')}</g>`;
    /* 遠くの生徒 */
    const stu = (x, z, girl) => { const a = P(x, 0, z), k = 980 / z, h = 1.6 * k; return `<g transform="translate(${f1(a[0])},${f1(a[1])})"><ellipse cx="${k * 0.25}" cy="0" rx="${k * 0.3}" ry="${k * 0.04}" fill="#5a4a50" opacity=".4"/>${rect(-0.1 * k, -0.62 * k, 0.08 * k, 0.62 * k, girl ? '#f0d2c0' : '#3a3e50')}${rect(0.02 * k, -0.62 * k, 0.08 * k, 0.62 * k, girl ? '#f0d2c0' : '#3a3e50')}${girl ? poly([[-0.14 * k, -0.85 * k], [0.14 * k, -0.85 * k], [0.2 * k, -0.45 * k], [-0.2 * k, -0.45 * k]], '#666c81') : ''}<path d="M${-0.2 * k},${-0.72 * k} Q${-0.24 * k},${-h * 0.84} 0,${-h * 0.85} Q${0.24 * k},${-h * 0.84} ${0.2 * k},${-0.72 * k}Z" fill="#2f3b58"/><circle cy="${-h * 0.94}" r="${0.115 * k}" fill="${girl ? '#5a3a35' : '#2a2833'}"/></g>`; };
    s += stu(0.35, 9, true) + stu(0.75, 9.3, true) + stu(-0.1, 11.5, false);
    s += shafts([[[60, 0], [620, 130], [1400, 900], [760, 1080]], [[760, 200], [900, 240], [1560, 800], [1400, 900]]], '#ffe3a4', 0.26);
    return wrap(s + rect(0, 0, BW, BH, 'url(#shade)'), skyDay + g('ce', [[0, '#a9a19c'], [1, '#ddd3c4']]) + g('fl', [[0, '#d3b48d'], [1, '#9c7c64']]) + g('rw', [[0, '#e6d6ba'], [1, '#b0a296']], [0, 0, 1, 0]) + g('lw', [[0, '#a59a96'], [1, '#dccbb2']], [0, 0, 1, 0]) + g('shade', [[0, '#2a2f4a', 0], [0.68, '#2a2f4a', 0], [1, '#2a2f4a', 0.3]]));
  },
  /* gold: 17:00 の光 / late: 光が去ったあと / plain: 去年の写真と同じ構図で淡い午後 */
  courtyard(mode = 'gold') {
    srand(33); const gold = mode === 'gold', late = mode === 'late';
    const wall = late ? ['#c9bfc4', '#a99ca9'] : ['#f3dcb6', '#d9b48c'], roof = late ? '#6a6a85' : '#6d6273';
    let s = rect(0, 0, BW, BH, 'url(#sk)') + clouds([[300, 130, 560], [1200, 90, 620], [1700, 210, 460]], late ? '#f6e6e6' : '#fff0d4', 0.8);
    s += foliage([[60, 520, 190], [1880, 500, 200]], late ? ['#48655c', '#63816c', '#86a07c', '#a9bb92'] : ['#5a7350', '#82955a', '#b3b46a', '#e0d08a']);
    /* 旧校舎 */
    s += poly([[220, 250], [330, 130], [1590, 130], [1700, 250]], roof); for (let i = 0; i < 6; i++) s += line([318 - i * 18, 144 + i * 19], [1602 + i * 18, 144 + i * 19], '#000', 2, 'opacity=".16"');
    s += poly([[850, 150], [960, 40], [1070, 150]], roof) + rect(872, 148, 176, 104, wall[0]) + `<circle cx="960" cy="186" r="30" fill="${late ? '#c7c4d6' : '#fffaf0'}" stroke="#7a6658" stroke-width="6"/><path d="M930,186 H990 M960,156 V216" stroke="#7a6658" stroke-width="4"/>`;
    s += rect(240, 246, 1440, 500, 'url(#ow)') + rect(226, 238, 1468, 18, late ? '#9c98b2' : '#fbeed4');
    for (let y = 270; y < 740; y += 17) s += line([240, y], [1680, y], '#7a5740', 1.5, 'opacity=".22"');
    const win = (x, y, w, h, main) => {
      let o = rect(x - 12, y - 12, w + 24, h + 24, late ? '#e2dce2' : '#fff6e2') + rect(x, y, w, h, gold ? (main ? 'url(#gl2)' : 'url(#gl)') : late ? 'url(#gd)' : 'url(#gl)');
      if (main && !late) o += `<rect x="${x - 46}" y="${y - 46}" width="${w + 92}" height="${h + 92}" fill="#ffc94f" opacity=".5" filter="url(#b40)"/>` + rect(x, y, w, h, 'url(#gl2)') + poly([[x, y + h * 0.7], [x + w * 0.7, y], [x + w, y], [x + w, y + h * 0.1], [x + w * 0.2, y + h], [x, y + h]], '#fffbe0', 'opacity=".75"');
      else if (!late) o += poly([[x, y + h * 0.5], [x + w * 0.6, y], [x + w * 0.9, y], [x, y + h * 0.85]], '#fff6cf', 'opacity=".6"');
      for (let i = 1; i < (main ? 4 : 2); i++) o += rect(x + (w * i) / (main ? 4 : 2) - 3, y, 6, h, late ? '#e2dce2' : '#fff6e2');
      for (const q of [0.33, 0.66]) o += rect(x, y + h * q - 2.5, w, 5, late ? '#e2dce2' : '#fff6e2');
      return o + rect(x - 20, y + h + 10, w + 40, 12, late ? '#8783a0' : '#e7c9a0');
    };
    for (const x of [290, 430, 570, 1220, 1360, 1500]) { s += win(x, 300, 92, 140) + win(x, 520, 92, 140); }
    s += win(760, 292, 400, 170, true);
    s += rect(840, 540, 240, 206, late ? '#7d6a6c' : '#8a5f45') + rect(856, 556, 100, 190, late ? '#8f7674' : '#a87550') + rect(964, 556, 100, 190, late ? '#8f7674' : '#a87550') + rect(870, 572, 72, 74, late ? '#b3bccf' : '#ffd98a') + rect(978, 572, 72, 74, late ? '#b3bccf' : '#ffd98a') + poly([[800, 540], [840, 500], [1080, 500], [1120, 540]], roof);
    /* 地面 */
    s += poly([[0, 742], [1920, 742], [1920, 1080], [0, 1080]], 'url(#gr)') + poly([[850, 746], [1070, 746], [1500, 1080], [420, 1080]], 'url(#pa)');
    s += rect(0, 728, 850, 30, late ? '#6f8a68' : '#869a58', 'filter="url(#paint)"') + rect(1070, 728, 850, 30, late ? '#6f8a68' : '#869a58', 'filter="url(#paint)"');
    if (!late) s += `<g filter="url(#b5)" opacity=".6">${poly([[780, 760], [1120, 760], [1440, 1080], [620, 1080]], '#ffdf8f')}</g>`;
    s += `<g filter="url(#b5)" opacity=".3" fill="#4d3f63">${Array.from({ length: 46 }, () => `<ellipse cx="${f1(pick([rr(0, 620), rr(1300, 1920)]))}" cy="${f1(rr(790, 1070))}" rx="${f1(rr(30, 100))}" ry="${f1(rr(6, 16))}"/>`).join('')}</g>`;
    const tn = late ? 0 : 1;
    s += branch('M1850,1130 C1780,800 1790,520 1720,360 C1690,260 1620,180 1500,110', 64, '#5b4043') + branch('M1750,470 C1690,400 1620,360 1540,340', 26, '#5b4043');
    s += blossom([[1500, 80, 120], [1630, 60, 150], [1780, 90, 160], [1890, 200, 150], [1700, 230, 130], [1560, 250, 100], [1830, 360, 120], [1480, 190, 70]], 1, tn);
    s += branch('M60,1130 C110,800 80,560 130,400 C150,310 210,240 320,170', 56, '#5b4043') + blossom([[60, 90, 150], [190, 70, 130], [310, 120, 110], [40, 260, 140], [170, 250, 120], [80, 400, 100]], 1, tn);
    s += petals(50, [0, 200, 1920, 1060], late ? 0.6 : 0.9);
    if (gold) s += shafts([[[760, 292], [1160, 292], [1750, 1080], [420, 1080]], [[1400, 0], [1920, 0], [900, 1080], [200, 1080]]], '#ffd77a', 0.42);
    s += rect(0, 0, BW, BH, 'url(#tone)');
    return wrap(s, g('sk', late ? [[0, '#86a5cf'], [0.45, '#cfc3d6'], [0.7, '#f2d2bd']] : [[0, '#7fb0d8'], [0.35, '#f6d9a6'], [0.7, '#ffcf87']]) + g('ow', [[0, wall[0]], [1, wall[1]]]) + g('gl', [[0, '#b9a98f'], [0.5, '#ffd585'], [1, '#f5b55a']], [0, 0, 1, 1]) + g('gl2', [[0, '#ffe9a0'], [0.5, '#ffc33d'], [1, '#ff9d2e']], [0, 0, 1, 1]) + g('gd', [[0, '#a9b6cf'], [1, '#6f7c9c']]) + g('gr', late ? [[0, '#8c9c7c'], [1, '#64785f']] : [[0, '#b9ae68'], [1, '#7c8453']]) + g('pa', late ? [[0, '#d2c6c4'], [1, '#a89ba3']] : [[0, '#f7dcae'], [1, '#cfa884']]) + g('tone', late ? [[0, '#4a5088', 0.06], [1, '#3a4070', 0.24]] : [[0, '#ffb34a', 0.1], [1, '#8a4a3a', 0.16]]));
  },
  library() {
    srand(14); const P = cam(960, 420, 1000, 1.5), zs = [1.5, 3.6, 5.7], w = 1.8, X = -3;
    let s = rect(0, 0, BW, BH, '#d3c3ae') + quad(P, [X, 3, 0.9], [3, 3, 0.9], [3, 3, 8], [X, 3, 8], '#cbbda9') + quad(P, [X, 0, 0.9], [3, 0, 0.9], [3, 0, 8], [X, 0, 8], 'url(#fl)') + quad(P, [X, 0, 8], [3, 0, 8], [3, 3, 8], [X, 3, 8], '#d9c7ac') + quad(P, [X, 0, 0.9], [X, 0, 8], [X, 3, 8], [X, 3, 0.9], '#dfcfb5');
    s += windowWall(P, X, 3, zs, w, 0.9, 2.6, outside(-300, 1000, -300, 800, { n: 26 }), 'lw1');
    const books = (fn, n, y) => { let o = '', t = 0; while (t < 1) { const d = rr(0.3, 0.9) / n, h = rr(0.24, 0.36); o += fn(t, Math.min(1, t + d), y, y + h, pick(['#8f3f48', '#3d5577', '#c9a25a', '#4f7460', '#d9cbb2', '#6f5a7c', '#a4603f', '#7f95ad', '#e6dcc8'])); t += d + 0.08 / n; } return o; };
    /* 奥の棚 */
    s += quad(P, [-1.9, 0, 7.6], [1.9, 0, 7.6], [1.9, 2.4, 7.6], [-1.9, 2.4, 7.6], '#7a5238'); for (const y of [0.1, 0.56, 1.02, 1.48, 1.94]) { s += quad(P, [-1.84, y, 7.58], [1.84, y, 7.58], [1.84, y + 0.4, 7.58], [-1.84, y + 0.4, 7.58], '#4e3326'); s += books((a, b, y0, y1, c) => quad(P, [-1.84 + a * 3.68, y0, 7.55], [-1.84 + b * 3.68, y0, 7.55], [-1.84 + b * 3.68, y1, 7.55], [-1.84 + a * 3.68, y1, 7.55], c), 40, y); }
    /* 右の棚 */
    s += quad(P, [2, 0, 1.1], [2, 0, 7], [2, 2.5, 7], [2, 2.5, 1.1], '#84593c'); for (const y of [0.1, 0.58, 1.06, 1.54, 2.02]) { s += quad(P, [2, y, 1.14], [2, y, 6.96], [2, y + 0.42, 6.96], [2, y + 0.42, 1.14], '#553828') + books((a, b, y0, y1, c) => quad(P, [2, y0, 1.14 + a * 5.8], [2, y0, 1.14 + b * 5.8], [2, y1, 1.14 + b * 5.8], [2, y1, 1.14 + a * 5.8], c), 60, y); }
    s += floorLight(P, X, zs, w, '#ffe0a0', 0.7, 2.6);
    s += box(P, -1.5, 0.7, 0.62, 0.7, 2.6, 3.8, '#c9925a', '#8d5f3a', '#74492e') + quad(P, [-1.3, 0.7, 2.7], [-0.5, 0.7, 2.7], [0, 0.7, 3.7], [-0.9, 0.7, 3.7], '#ffe2a8', 'opacity=".6"'); for (const x of [-1.44, 0.64]) s += line(P(x, 0.62, 2.62), P(x, 0, 2.62), '#74492e', 18);
    s += quad(P, [-0.6, 0.705, 2.9], [-0.2, 0.705, 2.9], [-0.14, 0.705, 3.2], [-0.52, 0.705, 3.2], '#fffaf0') + quad(P, [-0.2, 0.705, 2.9], [0.2, 0.705, 2.9], [0.22, 0.705, 3.2], [-0.14, 0.705, 3.2], '#efe6d6');
    s += shafts([[[80, 60], [620, 150], [1260, 1080], [420, 1080]]], '#ffe3a4', 0.3);
    return wrap(s, skyDay + g('fl', [[0, '#b98e66'], [1, '#855f46']]));
  },
  gym() {
    srand(17); const P = cam(960, 400, 950, 1.6);
    let s = rect(0, 0, BW, BH, '#d8d2c8') + quad(P, [-6, 6, 1], [6, 6, 1], [6, 6, 14], [-6, 6, 14], '#8e98a8') + quad(P, [-6, 0, 1], [6, 0, 1], [6, 0, 14], [-6, 0, 14], 'url(#fl)') + quad(P, [-6, 0, 14], [6, 0, 14], [6, 6, 14], [-6, 6, 14], '#e9dfcc') + quad(P, [-6, 0, 1], [-6, 0, 14], [-6, 6, 14], [-6, 6, 1], '#d9cdb9') + quad(P, [6, 0, 1], [6, 0, 14], [6, 6, 14], [6, 6, 1], '#c7baa8');
    for (let z = 2; z < 14; z += 1.6) s += quad(P, [-6, 5.8, z], [6, 5.8, z], [6, 6, z], [-6, 6, z], '#6d788b');
    for (let z = 4; z < 13.5; z += 1.9) for (const q of [-6, 6]) s += quad(P, [q, 3.1, z], [q, 3.1, z + 1.4], [q, 4.8, z + 1.4], [q, 4.8, z], '#fff3cf');
    for (const q of [-6, 6]) s += quad(P, [q, 0, 1], [q, 0, 14], [q, 1.9, 14], [q, 1.9, 1], '#b48a62');
    s += quad(P, [-3.2, 0.9, 13.9], [3.2, 0.9, 13.9], [3.2, 4.2, 13.9], [-3.2, 4.2, 13.9], '#6d2f3c') + quad(P, [-3.6, 0, 13.6], [3.6, 0, 13.6], [3.6, 0.95, 13.6], [-3.6, 0.95, 13.6], '#a67b52');
    for (let x = -3.1; x < 3.2; x += 0.36) s += line(P(x, 0.9, 13.8), P(x, 4.2, 13.8), '#531f2c', 2, 'opacity=".6"');
    const L = (a, b, c = '#fff', w = 6) => line(P(...a), P(...b), c, w, 'opacity=".85"');
    s += L([-4, 0, 2], [-4, 0, 12]) + L([4, 0, 2], [4, 0, 12]) + L([-4, 0, 12], [4, 0, 12], '#fff', 3) + L([-4, 0, 7], [4, 0, 7], '#fff', 4) + L([-5, 0, 3.4], [5, 0, 3.4], '#3f6aa0', 5);
    /* ネット */
    for (const x of [-4.4, 4.4]) s += line(P(x, 0, 7), P(x, 2.5, 7), '#54657c', 11); for (let i = 0; i <= 44; i++) s += line(P(-4.4 + i * 0.2, 1.5, 7), P(-4.4 + i * 0.2, 2.4, 7), '#3e4656', 1.2, 'opacity=".55"'); for (let i = 0; i <= 5; i++) s += line(P(-4.4, 1.5 + i * 0.18, 7), P(4.4, 1.5 + i * 0.18, 7), '#3e4656', 1.2, 'opacity=".55"'); s += line(P(-4.4, 2.42, 7), P(4.4, 2.42, 7), '#fff', 9);
    s += `<g filter="url(#b5)" opacity=".55">${[3, 5, 7, 9].map((z) => quad(P, [-4.6, 0, z], [-1.8, 0, z + 0.9], [-1.8, 0, z + 2], [-4.6, 0, z + 1.1], '#ffe6ae')).join('')}</g>`;
    const ball = (x, y, r) => `<g transform="translate(${x},${y})"><ellipse cy="${r * 1.02}" rx="${r}" ry="${r * 0.2}" fill="#4b3426" opacity=".35"/><circle r="${r}" fill="url(#ba)"/><path d="M${-r},0 Q0,${-r * 0.5} ${r * 0.9},${-r * 0.4} M${-r * 0.7},${r * 0.7} Q${r * 0.1},${r * 0.1} ${r},${r * 0.1} M${-r * 0.3},${-r * 0.95} Q${-r * 0.2},0 ${-r * 0.7},${r * 0.7}" stroke="#5a6f94" stroke-width="${r * 0.07}" fill="none"/></g>`;
    s += ball(430, 900, 54) + ball(560, 760, 32) + ball(1500, 830, 42);
    s += shafts([[[0, 60], [260, 120], [1100, 1080], [500, 1080]]], '#ffe7b4', 0.3);
    return wrap(s, g('fl', [[0, '#d9ae78'], [1, '#a97c50']]) + g('ba', [[0, '#fff'], [1, '#d4c9a8']], [0, 0, 1, 1]));
  },
  room() {
    srand(41);
    let s = rect(0, 0, BW, BH, 'url(#wl)') + rect(0, 860, BW, 220, '#5b4038') + rect(0, 846, BW, 18, '#7a5a4c');
    /* 窓 */
    s += rect(1080, 90, 700, 470, '#4a3c4c') + `<clipPath id="wn"><rect x="1100" y="110" width="660" height="430"/></clipPath><g clip-path="url(#wn)">${rect(1100, 110, 660, 430, 'url(#dusk)')}${clouds([[1300, 250, 320], [1600, 310, 380]], '#e08a9c', 0.55)}<path d="M1100,470 h60 v-40 h70 v30 h80 v-60 h60 v70 h90 v-36 h110 v20 h80 v-54 h70 v50 h40 v90 h-660z" fill="#3a3c66"/>`;
    for (let i = 0; i < 40; i++) s += rect(rr(1110, 1750), rr(472, 535), 7, 8, pick(['#ffdf9a', '#ffc873', '#8f8fc0']));
    s += `<g opacity=".8">${school(1610, 380, 0.34, true)}</g>` + blossom([[1120, 150, 90], [1210, 130, 70], [1130, 260, 60]], 1, 2) + `</g>` + rect(1424, 110, 12, 430, '#5b4a58') + rect(1060, 556, 740, 24, '#75596050') + rect(1060, 556, 740, 20, '#8a6a62');
    for (const [x, d] of [[1010, 1], [1740, -1]]) { s += `<path d="M${x},60 h120 C${x + 110},260 ${x + 130},420 ${x + 96},640 H${x + 6} C${x - 12},420 ${x + 14},260 ${x},60Z" fill="#6c5f86"/>`; for (let i = 0; i < 5; i++) s += `<path d="M${x + 14 + i * 22},62 Q${x + 8 + i * 24},340 ${x + 16 + i * 17},638" stroke="#4d4468" stroke-width="5" fill="none" opacity=".7"/>`; } s += rect(980, 48, 920, 14, '#8d6b58');
    /* ベッド */
    s += rect(1660, 560, 250, 330, '#6b452f') + `<path d="M1180,720 Q1190,660 1260,656 L1830,650 Q1900,650 1904,720 L1910,930 H1170Z" fill="url(#bd)"/>` + `<path d="M1560,640 q150,-40 280,10 q20,60 -10,84 q-130,26 -262,-6z" fill="#efe3e2"/>`;
    for (let i = 0; i < 8; i++) s += `<path d="M${1196 + i * 56},664 L${1180 + i * 56},930" stroke="#c9d1ea" stroke-width="${i % 2 ? 4 : 12}" opacity=".2"/>`; for (let i = 0; i < 5; i++) s += `<path d="M1180,${704 + i * 48} H1640" stroke="#c9d1ea" stroke-width="${i % 2 ? 4 : 12}" opacity=".18"/>`;
    /* 本棚 */
    s += rect(0, 120, 236, 760, '#65422f'); for (let r = 0; r < 4; r++) { s += rect(12, 136 + r * 182, 210, 164, '#3e281f'); let x = 16; while (x < 205) { const w = rr(14, 30), h = rr(100, 146); s += rect(x, 300 + r * 182 - h, w, h, pick(['#8a93b5', '#b5646b', '#d9c9a9', '#53719b', '#77906f', '#caa05c', '#efe7d8'])); x += w + 2; } }
    /* 机と小物 */
    s += rect(250, 700, 660, 36, '#b87a46') + rect(250, 736, 660, 26, '#87542f') + rect(276, 762, 40, 180, '#7a4b2b') + rect(846, 762, 40, 180, '#7a4b2b') + rect(600, 762, 246, 90, '#9a6338') + `<circle cx="722" cy="806" r="8" fill="#e0b070"/>`;
    s += `<ellipse cx="470" cy="700" rx="300" ry="26" fill="#ffd486" opacity=".8" filter="url(#b14)"/>`;
    s += `<g stroke="#2c2c38" stroke-width="13" stroke-linecap="round" fill="none"><path d="M330,694 L300,520 L430,400"/></g><ellipse cx="332" cy="698" rx="58" ry="12" fill="#2c2c38"/><path d="M404,372 L470,350 Q520,392 522,452 L398,486 Q384,420 404,372Z" fill="#33333f"/><path d="M398,486 L522,452 Q470,500 398,486Z" fill="#fff3c8"/>`;
    s += `<path d="M420,470 L500,455 L760,700 L250,700Z" fill="#ffdf9a" opacity=".36" filter="url(#b14)"/><circle cx="470" cy="470" r="150" fill="#ffd486" opacity=".4" filter="url(#b40)"/>`;
    s += `<path d="M420,694 Q490,668 560,690 Q630,668 700,694 L690,704 Q630,684 560,702 Q490,684 430,704Z" fill="#fffaf0"/><path d="M560,690 V702" stroke="#bfae9a" stroke-width="3"/>`;
    s += rect(740, 600, 130, 88, '#3d4358', 'rx="6"') + rect(748, 608, 114, 72, '#7f95c4') + poly([[724, 700], [886, 700], [870, 688], [740, 688]], '#aab0c0');
    s += rect(356, 640, 44, 60, '#6f7ba0') + ['#e0a83a', '#c5596a', '#5f8f74', '#efe7d8'].map((c, i) => line([364 + i * 9, 646], [358 + i * 15, 600], c, 6)).join('');
    /* 椅子とレンと同じ色のリュックは置かず，自分の灰色の鞄にする */
    s += `<path d="M640,640 Q720,612 800,640 L812,820 Q720,842 630,820Z" fill="#3f4560"/><path d="M652,652 Q720,630 788,652" stroke="#6b7396" stroke-width="6" fill="none"/><path d="M720,830 V950 M650,985 L720,945 L796,985" stroke="#2d3044" stroke-width="16" stroke-linecap="round" fill="none"/>`;
    s += `<path d="M960,760 q70,-44 150,0 q26,90 14,168 q-88,22 -176,0 q-14,-88 12,-168z" fill="#8b93ab"/><path d="M968,846 h130 v62 q-64,14 -132,0z" fill="#767e98"/><path d="M1004,752 q28,-42 62,0" stroke="#5f6782" stroke-width="10" fill="none"/>`;
    s += `<path d="M935,110 Q985,200 920,290 T952,380 M925,110 Q890,180 905,250" stroke="#4a6a52" stroke-width="5" fill="none"/>` + foliage([[930, 130, 60], [962, 176, 36], [960, 220, 44], [934, 256, 34], [900, 200, 30], [925, 325, 28], [915, 290, 34], [948, 360, 26]], ['#2f4a42', '#47695a', '#6b8f6c', '#a9b878']) + rect(890, 84, 90, 42, '#a06f56');
    s += [[560, 190, 120, 150], [700, 230, 100, 130]].map(([x, y, w, h]) => rect(x, y, w, h, '#e9dccb') + rect(x + 10, y + 10, w - 20, h - 20, '#8fb0cc') + rect(x + 10, y + h * 0.6, w - 20, h * 0.4 - 10, '#d99fae')).join('');
    s += rect(0, 0, BW, BH, 'url(#vg)');
    return wrap(s, g('wl', [[0, '#8f6f6c'], [1, '#a8806c']]) + g('dusk', [[0, '#3c4486'], [0.5, '#a5699b'], [1, '#f6a07c']]) + g('bd', [[0, '#7584b4'], [1, '#414c7c']]) + `<radialGradient id="vg" cx=".26" cy=".48" r=".95"><stop offset="0" stop-color="#ffcf82" stop-opacity=".2"/><stop offset=".45" stop-color="#3a2c5a" stop-opacity=".12"/><stop offset="1" stop-color="#1c1a44" stop-opacity=".62"/></radialGradient>`);
  },
  desk() {
    srand(55);
    let s = rect(0, 0, BW, BH, 'url(#wd)'); for (const y of [0, 274, 548, 822]) s += rect(0, y, BW, 274, pick(['#a8744a', '#9d6b43', '#b07c50']), 'opacity=".55"') + line([0, y], [BW, y], '#4a2c1c', 5, 'opacity=".55"');
    s += `<rect width="1920" height="1080" fill="#000" filter="url(#wood)" opacity=".62"/>`;
    s += `<g filter="url(#b14)">${poly([[300, -40], [1500, -40], [1960, 760], [1960, 1100], [900, 1100]], '#ffdc98', 'opacity=".42"')}</g><g filter="url(#b14)" fill="#4a2a2c" opacity=".34">${Array.from({ length: 70 }, () => `<ellipse cx="${f1(rr(0, 900))}" cy="${f1(rr(0, 560))}" rx="${f1(rr(14, 44))}" ry="${f1(rr(8, 22))}" transform="rotate(${Math.round(rr(-40, 40))} 400 300)"/>`).join('')}</g>`;
    s += petals(12, [30, 60, 1890, 1050]);
    return wrap(s + rect(0, 0, BW, BH, 'url(#vg)'), g('wd', [[0, '#b98258'], [1, '#8a5a3c']]) + g('vg', [[0, '#2a1a20', 0.25], [0.3, '#2a1a20', 0], [0.75, '#2a1a20', 0], [1, '#2a1a20', 0.35]], [0, 0, 1, 1]));
  },
};
