import { readFileSync, readdirSync } from 'node:fs';
import { extname, join } from 'node:path';
import type { VerificationCheck } from '../../../types.js';

const SOURCE_EXTS = new Set(['.ts', '.js', '.tsx', '.jsx', '.py', '.go', '.rs']);

function collectSourceFiles(dir: string): string[] {
  const files: string[] = [];
  try {
    const entries = readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
      const full = join(dir, entry.name);
      if (entry.isDirectory() && entry.name !== 'node_modules' && entry.name !== 'dist' && !entry.name.startsWith('.')) {
        files.push(...collectSourceFiles(full));
      } else if (entry.isFile() && SOURCE_EXTS.has(extname(entry.name))) {
        files.push(full);
      }
    }
  } catch {
    return [];
  }
  return files;
}

export function checkMaxLines(dir: string, maxLines: number): VerificationCheck {
  const violations: string[] = [];
  const files = collectSourceFiles(dir);

  for (const file of files) {
    const content = readFileSync(file, 'utf-8');
    const lines = content.split('\n').length;
    if (lines > maxLines) {
      violations.push(`${file}: ${lines} lines (max ${maxLines})`);
    }
  }

  return {
    name: 'max_function_lines',
    passed: violations.length === 0,
    detail: violations.length > 0
      ? violations.join(', ')
      : `all files <= ${maxLines} lines`,
  };
}
