import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// GitHub Pages project site lives under /solana-mint-radar/; the deploy
// workflow sets BASE_PATH, local dev and root hosts stay '/'.
const base = (globalThis as { process?: { env?: Record<string, string> } })
  .process?.env?.BASE_PATH ?? '/';

export default defineConfig({
  plugins: [react()],
  base,
  server: { port: 5173 },
});
