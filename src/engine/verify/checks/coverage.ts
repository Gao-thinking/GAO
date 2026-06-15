import { readdirSync } from 'node:fs';
import { basename, extname } from 'node:path';
import type { VerificationCheck, ModuleGraph } from '../../../types.js';

export function checkCoverage(dir: string, graph: ModuleGraph): VerificationCheck {
  function collectFiles(d: string): string[] {
    const result: string[] = [];
    try {
      const entries = readdirSync(d, { withFileTypes: true });
      for (const entry of entries) {
        const full = d + '/' + entry.name;
        if (entry.isDirectory() && entry.name !== 'node_modules' && entry.name !== 'dist' && !entry.name.startsWith('.')) {
          result.push(...collectFiles(full));
        } else if (entry.isFile()) {
          result.push(basename(entry.name, extname(entry.name)).toLowerCase());
        }
      }
    } catch {
      // skip
    }
    return result;
  }

  const files = collectFiles(dir);

  const missing: string[] = [];
  for (const module of graph.modules) {
    const moduleKey = module.id.replace(/[-_]/g, '').toLowerCase();
    const found = files.some((f) => f.replace(/[-_]/g, '') === moduleKey || f.includes(moduleKey));
    if (!found) {
      missing.push(module.id);
    }
  }

  return {
    name: 'module_coverage',
    passed: missing.length === 0,
    detail: missing.length > 0
      ? `missing modules: ${missing.join(', ')}`
      : `${graph.modules.length}/${graph.modules.length} modules covered`,
  };
}
