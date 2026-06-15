import { readFileSync, readdirSync } from 'node:fs';
import { extname, join } from 'node:path';
import type { VerificationCheck } from '../../../types.js';

const TS_EXTS = new Set(['.ts', '.tsx', '.js', '.jsx']);

export function checkNaming(dir: string, style: string): VerificationCheck {
  const violations: string[] = [];

  function walk(d: string): void {
    try {
      const entries = readdirSync(d, { withFileTypes: true });
      for (const entry of entries) {
        const full = join(d, entry.name);
        if (entry.isDirectory() && entry.name !== 'node_modules' && entry.name !== 'dist' && !entry.name.startsWith('.')) {
          walk(full);
        } else if (entry.isFile() && TS_EXTS.has(extname(entry.name))) {
          checkFile(full);
        }
      }
    } catch {
      // skip
    }
  }

  function checkFile(filePath: string): void {
    const content = readFileSync(filePath, 'utf-8');
    const lines = content.split('\n');
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i]!;
      const camelSnake = line.match(/const\s+([a-z]+_[a-z]+)\s*=/);
      const snakeCamel = line.match(/const\s+([a-z]+[A-Z][a-zA-Z]*)\s*=/);
      if (style === 'snake_case' && snakeCamel) {
        violations.push(`${filePath}:${i + 1}: '${snakeCamel[1]!}'`);
      } else if (style === 'camelCase' && camelSnake) {
        violations.push(`${filePath}:${i + 1}: '${camelSnake[1]!}'`);
      }
    }
  }

  walk(dir);

  return {
    name: 'naming',
    passed: violations.length === 0,
    detail: violations.length > 0 ? violations.join(', ') : `naming convention (${style}) respected`,
  };
}
