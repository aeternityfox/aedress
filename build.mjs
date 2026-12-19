import fs from 'node:fs';
import path from 'node:path';
import * as esbuild from 'esbuild';

const root = process.cwd();

// 1) 打包核心库（IIFE，自带 globalThis.VanityCore）
const built = await esbuild.build({
  entryPoints: [path.join(root, 'src/core.js')],
  bundle: true,
  format: 'iife',
  target: ['es2020'],
  minify: true,
  write: false,
  legalComments: 'none'
});
let coreCode = built.outputFiles[0].text;
// 防止内联进 <script> 时提前闭合
coreCode = coreCode.replace(/<\/script/gi, '<\\/script');

const workerCode = fs.readFileSync(path.join(root, 'src/worker.js'), 'utf8')
  .replace(/<\/script/gi, '<\\/script');
const uiCode = fs.readFileSync(path.join(root, 'src/ui.js'), 'utf8')
  .replace(/<\/script/gi, '<\\/script');
let html = fs.readFileSync(path.join(root, 'src/template.html'), 'utf8');

html = html.replace('__CORE__', () => coreCode)
           .replace('__WORKER__', () => workerCode)
           .replace('__UI__', () => uiCode);

const target = process.argv[2] || path.join(root, 'aeternity-vanity.html');
fs.writeFileSync(target, html, 'utf8');
console.log('written:', target, (Buffer.byteLength(html, 'utf8') / 1024).toFixed(1) + ' KB');
