import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.endsWith('/src/data/questions.json')) return 'questions';
          if (id.includes('/node_modules/react-dom/')) return 'react-dom';
        },
      },
    },
  },
  base: '/fde-practice/',
});
