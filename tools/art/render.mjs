/* SVG文字列を画像に書き出す．playwright-core と Chrome が必要（遊ぶだけなら不要） */
import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';
export async function renderer() {
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const page = await b.newPage();
  return {
    async out(svg, w, h, file, q = 0.86) {
      await page.setContent('<canvas></canvas>');
      const url = await page.evaluate(async ({ svg, w, h, q }) => {
        const i = new Image(); i.src = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' })); await i.decode();
        const c = document.querySelector('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(i, 0, 0, w, h);
        return c.toDataURL('image/webp', q);
      }, { svg, w, h, q });
      fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, Buffer.from(url.split(',')[1], 'base64'));
      return fs.statSync(file).size;
    },
    close: () => b.close(),
  };
}
