import { existsSync, mkdirSync, appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createHash } from 'node:crypto';
import type { Decision, ExecutionTrace } from '../types.js';

const TRACE_FILE = '.gao-session/trace.md';

function ensureDir(cwd: string): void {
  const dir = resolve(cwd, '.gao-session');
  if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
}

export function appendDecision(cwd: string, what: string, why: string): void {
  ensureDir(cwd);
  const entry = [
    `## ${new Date().toISOString()}`,
    `- What: ${what}`,
    `- Why: ${why}`,
    '',
  ].join('\n');
  appendFileSync(resolve(cwd, TRACE_FILE), entry, 'utf-8');
}

export function readTrace(cwd: string): ExecutionTrace {
  const filePath = resolve(cwd, TRACE_FILE);
  const hash = createHash('sha256');

  if (!existsSync(filePath)) {
    return { decisions: [], state: 'planned', hash: '' };
  }

  const content = readFileSync(filePath, 'utf-8');
  hash.update(content);

  const decisions: Decision[] = [];
  const lines = content.split('\n');
  let current: Partial<Decision> = {};

  for (const line of lines) {
    if (line.startsWith('## ')) {
      if (current.timestamp) {
        decisions.push(current as Decision);
      }
      current = { timestamp: line.slice(3).trim() };
    } else if (line.startsWith('- What: ')) {
      current.what = line.slice(8);
    } else if (line.startsWith('- Why: ')) {
      current.why = line.slice(6);
    }
  }
  if (current.timestamp) {
    decisions.push(current as Decision);
  }

  return {
    decisions,
    state: decisions.length > 0 ? 'prompted' : 'planned',
    hash: hash.digest('hex'),
  };
}

export function clearTrace(cwd: string): void {
  const filePath = resolve(cwd, TRACE_FILE);
  if (existsSync(filePath)) {
    writeFileSync(filePath, '', 'utf-8');
  }
}
