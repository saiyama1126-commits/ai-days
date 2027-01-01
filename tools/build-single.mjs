/* 1ファイル版を作る：node tools/build-single.mjs 出力先.html  （追加の導入は不要） */
import fs from 'node:fs';
import path from 'node:path';
const root = new URL('..', import.meta.url).pathname, out = process.argv[2] || root + 'AI_DAYS_4月編.html';
let html = fs.readFileSync(root + 'index.html', 'utf8');
const map = {}; for (const d of ['bg', 'chara', 'photo']) for (const f of fs.readdirSync(root + 'assets/' + d)) if (f.endsWith('.webp')) map[d + '/' + path.basename(f, '.webp')] = 'data:image/webp;base64,' + fs.readFileSync(`${root}assets/${d}/${f}`).toString('base64');
html = html.replace(/<link rel="stylesheet" href="([^"]+)">/g, (_, f) => '<style>\n' + fs.readFileSync(root + f, 'utf8') + '</style>');
html = html.replace('<script src="js/data/materials.js">', () => '<script>window.AIDAYS_ASSETS=' + JSON.stringify(map) + '</script>\n<script src="js/data/materials.js">');
html = html.replace(/<script src="([^"]+)"><\/script>/g, (_, f) => '<script>\n' + fs.readFileSync(root + f, 'utf8').replace(/<\/script/g, '<\\/script') + '</script>');
fs.writeFileSync(out, html); console.log(out, Math.round(html.length / 1024) + 'KB');
