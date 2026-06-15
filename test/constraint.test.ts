import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { mergeConstraints, loadProjectConstraints } from '../src/engine/constraint.js';

describe('mergeConstraints', () => {
  it('uses defaults when no overrides', () => {
    const c = mergeConstraints();
    expect(c.maxFunctionLines).toBe(40);
    expect(c.naming).toBe('camelCase');
    expect(c.singleResponsibility).toBe('strict');
  });

  it('project overrides goal', () => {
    const c = mergeConstraints({ maxFunctionLines: 20 }, { maxFunctionLines: 60 });
    expect(c.maxFunctionLines).toBe(20);
  });

  it('goal overrides default', () => {
    const c = mergeConstraints(undefined, { naming: 'snake_case' });
    expect(c.naming).toBe('snake_case');
  });
});

describe('loadProjectConstraints', () => {
  const tmp = resolve(tmpdir(), 'gao-test-constraints');

  beforeEach(() => {
    rmSync(tmp, { recursive: true, force: true });
    mkdirSync(tmp, { recursive: true });
  });

  afterEach(() => {
    rmSync(tmp, { recursive: true, force: true });
  });

  it('loads .gao/constraints.yml', () => {
    mkdirSync(resolve(tmp, '.gao'));
    writeFileSync(resolve(tmp, '.gao', 'constraints.yml'), 'constraints:\n  max_function_lines: 30\n');
    const c = loadProjectConstraints(tmp);
    expect(c.maxFunctionLines).toBe(30);
  });

  it('loads .gao.yml', () => {
    writeFileSync(resolve(tmp, '.gao.yml'), 'constraints:\n  naming: snake_case\n');
    const c = loadProjectConstraints(tmp);
    expect(c.naming).toBe('snake_case');
  });

  it('returns empty for missing files', () => {
    const c = loadProjectConstraints(tmp);
    expect(Object.keys(c).length).toBe(0);
  });
});
