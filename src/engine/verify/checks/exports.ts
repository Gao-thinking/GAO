import { readFileSync, readdirSync } from 'node:fs';
import { extname, join, basename } from 'node:path';
import type { VerificationCheck } from '../../../types.js';

const TS_EXTS = new Set(['.ts', '.tsx', '.js', '.jsx']);

export function checkExportCompleteness(dir: string): VerificationCheck {
  const files: string[] = [];

  function walk(d: string): void {
    try {
      for (const e of readdirSync(d, { withFileTypes: true })) {
        const full = join(d, e.name);
        if (e.isDirectory() && e.name !== 'node_modules' && e.name !== 'dist' && !e.name.startsWith('.')) {
          walk(full);
        } else if (e.isFile() && TS_EXTS.has(extname(e.name))) {
          files.push(full);
        }
      }
    } catch { /* skip */ }
  }

  walk(dir);

  const issues: string[] = [];
  for (const f of files) {
    try {
      const content = readFileSync(f, 'utf-8');
      const name = basename(f, extname(f));
      const hasExport = /export\s+(default\s+)?(function|const|class|interface|type|enum)\s+\w/.test(content);
      if (!hasExport && !name.endsWith('.test') && !name.endsWith('.spec') && !name.endsWith('.d')) {
        issues.push(`${f}: no exports`);
      }
    } catch { /* skip */ }
  }

  return {
    name: 'export_completeness',
    passed: issues.length === 0,
    detail: issues.length > 0 ? issues.join('; ') : 'all files export symbols',
  };
}

export function checkUnusedExports(dir: string): VerificationCheck {
  const files: string[] = [];
  const allExports = new Map<string, string[]>();

  function walk(d: string): void {
    try {
      for (const e of readdirSync(d, { withFileTypes: true })) {
        const full = join(d, e.name);
        if (e.isDirectory() && e.name !== 'node_modules' && e.name !== 'dist' && !e.name.startsWith('.')) {
          walk(full);
        } else if (e.isFile() && TS_EXTS.has(extname(e.name))) {
          files.push(full);
        }
      }
    } catch { /* skip */ }
  }

  walk(dir);

  for (const f of files) {
    try {
      const content = readFileSync(f, 'utf-8');
      const exports: string[] = [];
      for (const line of content.split('\n')) {
        const m = line.match(/export\s+(?:default\s+)?(?:function|const|class)\s+(\w+)/);
        if (m) exports.push(m[1]!);
      }
      if (exports.length > 0) allExports.set(f, exports);
    } catch { /* skip */ }
  }

  const unused: string[] = [];
  for (const [file, exports] of allExports) {
    for (const exp of exports) {
      let used = false;
      for (const other of files) {
        if (other === file) continue;
        try {
          const content = readFileSync(other, 'utf-8');
          if (content.includes(exp) && content.includes(`./${basename(file).replace(/\.\w+$/, '')}`)) {
            used = true;
            break;
          }
        } catch { /* skip */ }
      }
      if (!used && exports.length > 1) {
        unused.push(`${file}:${exp}`);
      }
    }
  }

  return {
    name: 'unused_exports',
    passed: unused.length === 0,
    detail: unused.length > 0 ? unused.join(', ') : 'no obvious unused exports',
  };
}
