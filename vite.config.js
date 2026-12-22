import { defineConfig } from 'vite';
import { page } from './src/render.js';

// The whole page is written to plain HTML at build time from site.config.js and src/projects.js,
// so it is readable (and findable by Google) before any JavaScript runs.
const prerender = () => ({
  name: 'prerender',
  transformIndexHtml: { order: 'pre', handler: html => page(html) },
  configureServer(server) {
    server.watcher.add(['site.config.js', 'src/render.js', 'src/projects.js']);
    server.watcher.on('change', f => /site\.config|render\.js|projects\.js|media\.json/.test(f) && server.restart());
  },
});

export default defineConfig({
  base: './',
  plugins: [prerender()],
  optimizeDeps: { entries: ['index.html'] }, // film/ has a page of its own, which is not part of the website
  build: { target: 'es2020', assetsInlineLimit: 0, cssMinify: true },
});
