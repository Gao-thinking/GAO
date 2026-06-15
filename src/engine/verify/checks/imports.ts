import { readFileSync, readdirSync } from 'node:fs';
import { extname, join, dirname, resolve } from 'node:path';
import type { VerificationCheck } from '../../../types.js';

const TS_EXTS = new Set(['.ts', '.tsx', '.js', '.jsx']);

function walkFiles(dir: string): string[] {
  const files: string[] = [];
  try {
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      const full = join(dir, e.name);
      if (e.isDirectory() && e.name !== 'node_modules' && e.name !== 'dist' && !e.name.startsWith('.')) {
        files.push(...walkFiles(full));
      } else if (e.isFile() && TS_EXTS.has(extname(e.name))) {
        files.push(full);
      }
    }
  } catch { /* skip */ }
  return files;
}

function resolveImport(fromFile: string, imp: string): string | null {
  // Skip bare specifiers (node_modules, node:builtin)
  if (imp.startsWith('node:') || imp.startsWith('@') || !imp.startsWith('.')) return null;
  const dir = dirname(fromFile);
  const resolved = resolve(dir, imp);
  // Try extensions
  for (const ext of ['.ts', '.tsx', '.js', '.jsx', '/index.ts', '/index.js']) {
    const candidate = resolved + ext;
    try { readFileSync(candidate); return candidate; } catch { /* try next */ }
  }
  // Try without extension
  try { readFileSync(resolved); return resolved; } catch { return null; }
}

function findImports(file: string): string[] {
  const imports: string[] = [];
  try {
    const content = readFileSync(file, 'utf-8');
    for (const line of content.split('\n')) {
      const m = line.match(/(?:from|require)\s+['"]([^'"]+)['"]/);
      if (m) imports.push(m[1]!);
    }
  } catch { /* skip */ }
  return imports;
}

export function checkImportCycle(dir: string): VerificationCheck {
  const files = walkFiles(dir);
  const depMap = new Map<string, string[]>();

  for (const f of files) {
    const resolvedImports = findImports(f)
      .map((imp) => resolveImport(f, imp))
      .filter(Boolean) as string[];
    depMap.set(f, resolvedImports);
  }

  const cycles: string[] = [];
  const visited = new Set<string>();
  const inStack = new Set<string>();
  let path: string[] = [];

  function dfs(file: string): void {
    if (inStack.has(file)) {
      const cycleStart = path.indexOf(file);
      if (cycleStart >= 0) {
        const cycle = path.slice(cycleStart).concat(file);
        cycles.push(cycle.map((f) => f.split('/').slice(-3).join('/')).join(' -> '));
      }
      return;
    }
    if (visited.has(file)) return;
    visited.add(file);
    inStack.add(file);
    path.push(file);
    for (const dep of depMap.get(file) || []) {
      dfs(dep);
    }
    path.pop();
    inStack.delete(file);
  }

  for (const f of files) dfs(f);

  return {
    name: 'import_cycles',
    passed: cycles.length === 0,
    detail: cycles.length > 0 ? cycles.join('; ') : 'no circular dependencies',
  };
}

export function checkDepDepth(dir: string, maxDepth: number): VerificationCheck {
  const files = walkFiles(dir);
  const depMap = new Map<string, string[]>();
  const fileLabel = new Map<string, string>();

  for (const f of files) {
    const label = f.split('/').slice(-2).join('/').replace(/\.\w+$/, '');
    fileLabel.set(f, label);
    const resolvedImports = findImports(f)
      .map((imp) => {
        const r = resolveImport(f, imp);
        if (r) return r.split('/').slice(-2).join('/').replace(/\.\w+$/, '');
        return null;
      })
      .filter((x): x is string => x !== null);
    depMap.set(label, resolvedImports);
  }

  let maxActual = 0;
  const memo = new Map<string, number>();

  function depth(label: string, stack: Set<string>): number {
    if (stack.has(label)) return 0;
    if (memo.has(label)) return memo.get(label)!;
    stack.add(label);
    let max = 0;
    for (const dep of depMap.get(label) || []) {
      max = Math.max(max, 1 + depth(dep, stack));
    }
    stack.delete(label);
    maxActual = Math.max(maxActual, max);
    memo.set(label, max);
    return max;
  }

  for (const label of depMap.keys()) depth(label, new Set());

  return {
    name: 'dep_depth',
    passed: maxActual <= maxDepth,
    detail: maxActual <= maxDepth
      ? `max depth ${maxActual} ≤ ${maxDepth}`
      : `max depth ${maxActual} > ${maxDepth}`,
  };
}
