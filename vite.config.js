import { defineConfig } from 'vite';
import { resolve } from 'node:path';

export default defineConfig({
  // GitHub Pages publishes this project under /graffiti-game/.
  base: '/graffiti-game/',
  build: {
    rollupOptions: {
      input: {
        main: resolve(process.cwd(), 'index.html'),
        editor: resolve(process.cwd(), 'editor.html'),
        editor3d: resolve(process.cwd(), 'editor3d.html')
      }
    }
  }
});
