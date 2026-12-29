import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

// Only the app entry needs a network round trip after the HTML arrives.
// Stats and other on-demand screens remain lazy imports.
function pageStyles(): Plugin {
  return {
    name: 'include-page-styles',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(html, { bundle }) {
        if (!bundle) return html;
        return html.replace(/<link\b[^>]*rel="stylesheet"[^>]*>/g, (tag) => {
          const href = tag.match(/href="([^"]+)"/)?.[1];
          const style = Object.values(bundle).find(
            (asset) => asset.type === 'asset' && href?.endsWith('/' + asset.fileName),
          );
          if (style?.type !== 'asset' || typeof style.source !== 'string') return tag;
          return '<style>' + style.source.replace(/<\/style/gi, '<\\/style') + '</style>';
        });
      },
    },
  };
}

export default defineConfig({
  plugins: [react(), pageStyles()],
  base: '/fde-practice/',
});
