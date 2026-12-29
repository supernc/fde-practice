import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

// Embed the final JS after Vite has resolved the lazy import placeholders.
// All routes then start from the original Pages URL without a second request.
function studyPage(): Plugin {
  return {
    name: 'standalone-study-page',
    apply: 'build',
    async writeBundle({ dir }, bundle) {
      if (!dir) throw new Error('Missing output directory');
      const index = join(dir, 'index.html');
      const html = await readFile(index, 'utf8');
      const files = Object.values(bundle);
      const entry = files.find((item) => item.type === 'chunk' && item.isEntry);
      const css = files.find((item) => item.type === 'asset' && item.fileName.endsWith('.css'));
      if (!entry || entry.type !== 'chunk' || entry.imports.length || entry.dynamicImports.length || !css) {
        throw new Error('Expected one self-contained script and style');
      }
      const js = (await readFile(join(dir, entry.fileName), 'utf8')).replace(/<\/script/gi, '<\\/script');
      const style = (await readFile(join(dir, css.fileName), 'utf8')).replace(/<\/style/gi, '<\\/style');
      const icon = (await readFile(join(dir, 'favicon.svg'))).toString('base64');
      const page = html
        .replace(/href="[^"]*favicon\.svg"/, () => 'href="data:image/svg+xml;base64,' + icon + '"')
        .replace(/<link\b[^>]*rel="stylesheet"[^>]*>/g, (tag) =>
          tag.includes(css.fileName) ? '<style>' + style + '</style>' : tag)
        .replace(/<script\b[^>]*src="[^"]+"[^>]*><\/script>/g, (tag) =>
          tag.includes(entry.fileName) ? '' : tag);
      if (page.includes(entry.fileName) || page.includes(css.fileName) ||
          js.includes('__VITE_PRELOAD__') || !page.includes('</body>')) {
        throw new Error('Invalid standalone study page');
      }
      await writeFile(index, page.replace('</body>', () => '<script type="module">' + js + '</script></body>'));
    },
  };
}

export default defineConfig({
  plugins: [react(), studyPage()],
  build: {
    cssCodeSplit: false,
    modulePreload: false,
    rollupOptions: { output: { inlineDynamicImports: true } },
  },
  base: '/fde-practice/',
});
