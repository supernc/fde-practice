import { build } from 'vite';
import react from '@vitejs/plugin-react';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import assert from 'node:assert/strict';

// File:// has no HTTP server for code-split chunks or absolute site paths.
// Ask Rollup to inline the lazy routes, then package every local dependency.
const project = JSON.parse(await readFile('package.json', 'utf8'));

const outputDir = 'offline';
const name = 'FDE-备考学习站.html';
const bundle = await build({
  configFile: false,
  plugins: [react()],
  base: './',
  publicDir: false,
  build: {
    write: false,
    cssCodeSplit: false,
    modulePreload: false,
    reportCompressedSize: false,
    rollupOptions: { output: { inlineDynamicImports: true } },
    logLevel: 'error',
  },
  logLevel: 'error',
});
const script = bundle.output.filter((entry) => entry.type === 'chunk');
const css = bundle.output.filter((entry) => entry.type === 'asset' && entry.fileName.endsWith('.css'));
assert.equal(script.length, 1);
assert.equal(css.length, 1);
assert.equal(script[0].imports.length + script[0].dynamicImports.length, 0);
const icon = (await readFile('public/favicon.svg')).toString('base64');
const title = '腾讯云 FDE 备考学习站';
const notes = (await readFile('public/fde-study-notes.md')).toString('base64');
const embedded = '<script type="text/plain" id="offline-notes">' + notes + '</script>';
const html = `<!DOCTYPE html>
<html lang="zh-CN">
<head><meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="referrer" content="no-referrer">
<meta name="application-name" content="${project.name} v${project.version}">
<title>${title}</title>
<link rel="icon" href="data:image/svg+xml;base64,${icon}">
<style>${String(css[0].source).replace(/<\/style/gi, '<\\/style')}</style></head>
<body><div id="root"></div>
<noscript>请在启用 JavaScript 的浏览器中打开此学习站。</noscript>
${embedded}
<script type="module">${script[0].code.replace(/<\/script/gi, '<\\/script')}</script></body></html>`;
assert.ok(!html.includes('<script type="module" src='));
await mkdir(outputDir, { recursive: true });
await writeFile(join(outputDir, name), html);
console.log('Built ' + name + ' (' + Math.round(Buffer.byteLength(html) / 1024) + ' KiB)');
