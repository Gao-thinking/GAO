import { defineConfig } from 'tsup';
import { cpSync } from 'node:fs';

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['esm'],
  dts: true,
  sourcemap: true,
  clean: true,
  async onSuccess() {
    cpSync('src/templates', 'dist/templates', { recursive: true });
  },
});
