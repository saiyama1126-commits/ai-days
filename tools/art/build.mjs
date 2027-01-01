/* 仮素材をまとめて書き出す：node tools/art/build.mjs  （npm i playwright-core と Chrome が必要） */
import fs from 'node:fs';
import { renderer } from './render.mjs';
import { scenes, srand } from './scene.mjs';
import { charaSVG, embed, W, H } from './chara.mjs';
const root = new URL('../../assets/', import.meta.url).pathname, r = await renderer();
const only = process.argv[2];
const out = async (name, svg, w, h, q) => { if (!only || name.includes(only)) console.log(name, Math.round((await r.out(svg, w, h, root + name + '.webp', q)) / 1024) + 'KB'); };
const b64 = (s) => 'data:image/svg+xml;base64,' + Buffer.from(s).toString('base64');
for (const [n, a] of [['slope'], ['classroom'], ['corridor'], ['courtyard', 'gold'], ['courtyard', 'late'], ['room'], ['library'], ['gym'], ['desk']]) {
  const name = n + (a ? '_' + a : ''); await out('bg/' + name, scenes[n](a), 1920, 1080, 0.84);
}
for (const w of ['ren', 'mio', 'hina']) for (const e of ['normal', 'smile', 'worry']) {
  const svg = charaSVG(w, e); fs.mkdirSync(root + 'svg', { recursive: true }); fs.writeFileSync(`${root}svg/${w}_${e}.svg`, svg);
  await out(`chara/${w}_${e}`, svg, W, H, 0.9);
}
/* 写真：背景の切り出し＋人物．1200×900 */
const photo = (bg, [x, y, w], inner, tone = '') => { const k = 1200 / w; return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="900" viewBox="0 0 1200 900"><image href="${b64(bg)}" x="${-x * k}" y="${-y * k}" width="${1920 * k}" height="${1080 * k}"/>${inner}${tone}</svg>`; };
const warm = '<defs><linearGradient id="w" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffd27a" stop-opacity=".34"/><stop offset=".6" stop-color="#ffb35a" stop-opacity=".08"/><stop offset="1" stop-color="#5a3a6a" stop-opacity=".2"/></linearGradient></defs><rect width="1200" height="900" fill="url(#w)"/>';
const gold = scenes.courtyard('gold');
/* 自分の手だけが写り込む．主人公の外見は決めない */
const hand = '<g transform="translate(1090,985) rotate(-12)" stroke="#43303a" stroke-width="4" stroke-linejoin="round"><path d="M-62,120 L-52,-60 H56 L72,120Z" fill="#2f3b58"/><path d="M-52,-60 H56 L54,-92 H-48Z" fill="#f8f6f4"/><path d="M-34,-238 C-40,-300 -46,-350 -44,-384 C-40,-402 -16,-402 -12,-384 L0,-262 L26,-376 C32,-394 56,-390 54,-370 C50,-330 40,-280 34,-236Z" fill="#fbe3d3"/><path d="M-42,-92 C-62,-150 -58,-216 -36,-246 C-10,-262 24,-262 42,-240 C62,-206 64,-150 48,-92Z" fill="#fbe3d3"/><path d="M-46,-172 C-20,-206 20,-206 40,-184 C44,-164 20,-150 -6,-152 M6,-196 q14,20 4,42" fill="none"/></g>';
await out('photo/senpai', photo(gold, [520, 60, 880], '', warm), 1200, 900);
await out('photo/group', photo(gold, [420, 90, 1100], embed('ren', 'smile', -70, 190, 0.86, '', 5) + embed('hina', 'smile', 560, 230, 0.84) + embed('mio', 'smile', 235, 260, 0.9) + hand, warm), 1200, 900);
await out('photo/shooter', photo(gold, [360, 60, 1200], embed('ren', 'smile', 190, 430, 0.56, '', 6) + embed('mio', 'smile', 425, 455, 0.56) + embed('hina', 'smile', 640, 445, 0.55, '', -7), warm), 1200, 900);
await out('photo/window', photo(gold, [600, 120, 760], embed('ren', 'smile', 10, 500, 0.5) + embed('mio', 'normal', 820, 520, 0.5, '', -4), warm), 1200, 900);
await out('photo/gym', photo(scenes.gym(), [300, 60, 1300], embed('ren', 'smile', 330, 260, 0.78, '', 8, false) + '<g transform="translate(905,215) rotate(20)"><circle r="74" fill="#fbf6e6" stroke="#6b5a50" stroke-width="3"/><path d="M-74,0 Q0,-40 68,-30 M-52,52 Q8,8 74,8 M-22,-70 Q-14,0 -52,52" stroke="#5a7fb5" stroke-width="6" fill="none"/></g><path d="M800,330 q30,-20 44,-50 M770,290 q24,-16 36,-40" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".8" fill="none"/>', warm), 1200, 900);
const fl = (x, y, s, r) => `<g transform="translate(${x},${y}) scale(${s}) rotate(${r})">${[0, 72, 144, 216, 288].map((a) => `<path d="M0,0 C-22,-16 -24,-46 -7,-52 L0,-44 L7,-52 C24,-46 22,-16 0,0Z" fill="#f2b7c6" stroke="#cf8299" stroke-width="1.6" transform="rotate(${a})"/>`).join('')}<circle r="6" fill="#b85f7c"/><path d="M0,0 L0,-20 M0,0 L19,-6 M0,0 L12,16 M0,0 L-12,16 M0,0 L-19,-6" stroke="#b85f7c" stroke-width="1.6"/></g>`;
const shiori = `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="800" viewBox="0 0 300 800"><path d="M150,70 C120,20 170,10 165,-10 M150,70 C190,30 200,20 190,-10" stroke="#a63d50" stroke-width="7" fill="none"/><path d="M40,40 H260 V780 H40Z" fill="#fbf5e6" stroke="#d8c9a8" stroke-width="4"/><path d="M56,56 H244 V764 H56Z" fill="none" stroke="#c9b58a" stroke-width="1.6"/><circle cx="150" cy="74" r="13" fill="#8a6a4a"/><path d="M150,690 C130,560 180,430 140,250 M152,520 C190,480 200,450 206,410 M146,400 C110,370 100,340 96,310" stroke="#8d7a5c" stroke-width="4" fill="none"/>${fl(142, 230, 1.35, 8)}${fl(206, 392, 1, 40)}${fl(94, 300, 0.9, -20)}<path d="M150,600 q40,-18 52,-52 q-40,6 -52,52 M150,640 q-40,-14 -54,-46 q42,0 54,46" fill="#8fa877"/></svg>`;
await out('photo/shiori', shiori, 300, 800, 0.9);
await r.close();
