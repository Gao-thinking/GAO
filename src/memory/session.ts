import { existsSync, mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { load, dump } from 'js-yaml';
import type { Goal, ModuleGraph } from '../types.js';

const SESSION_DIR = '.gao-session';

function ensureSessionDir(cwd: string): string {
  const dir = resolve(cwd, SESSION_DIR);
  if (!existsSync(dir)) {
    mkdirSync(dir, { recursive: true });
  }
  return dir;
}

export function writeGoal(cwd: string, goal: Goal): void {
  const dir = ensureSessionDir(cwd);
  writeFileSync(resolve(dir, 'goal.yml'), dump({ goal }));
}

export function readGoal(cwd: string): Goal | null {
  const filePath = resolve(cwd, SESSION_DIR, 'goal.yml');
  if (!existsSync(filePath)) return null;
  const raw = load(readFileSync(filePath, 'utf-8')) as { goal: Goal };
  return raw.goal;
}

export function writeGraph(cwd: string, graph: ModuleGraph): void {
  const dir = ensureSessionDir(cwd);
  writeFileSync(resolve(dir, 'graph.yml'), dump({ graph }));
}

export function readGraph(cwd: string): ModuleGraph | null {
  const filePath = resolve(cwd, SESSION_DIR, 'graph.yml');
  if (!existsSync(filePath)) return null;
  const raw = load(readFileSync(filePath, 'utf-8')) as { graph: ModuleGraph };
  return raw.graph;
}

export function clearSession(cwd: string): void {
  const dir = resolve(cwd, SESSION_DIR);
  if (existsSync(dir)) {
    writeFileSync(resolve(dir, 'goal.yml'), '');
    writeFileSync(resolve(dir, 'graph.yml'), '');
  }
}
