import { defineConfig } from 'astro/config';

const previewHost = process.env.CODEX_PREVIEW_HOST;
export default defineConfig({
  devToolbar: { enabled: false },
  server: { port: 3000, ...(previewHost ? { allowedHosts: [previewHost] } : {}) },
  vite: { server: { strictPort: true }, preview: { strictPort: true } },
});
