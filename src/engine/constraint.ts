import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { load } from 'js-yaml';
import type { ConstraintSpec } from '../types.js';

const DEFAULT_CONSTRAINTS: Required<ConstraintSpec> = {
  maxFunctionLines: 40,
  noHiddenState: true,
  singleResponsibility: 'strict',
  dependencyDepthMax: 3,
  naming: 'camelCase',
  testCoverage: true,
};

function snakeToCamel(key: string): string {
  return key.replace(/_([a-z])/g, (_, c) => (c as string).toUpperCase());
}

export function loadProjectConstraints(cwd: string): ConstraintSpec {
  const paths = [
    resolve(cwd, '.gao', 'constraints.yml'),
    resolve(cwd, '.gao.yml'),
  ];

  for (const p of paths) {
    if (existsSync(p)) {
      const raw = load(readFileSync(p, 'utf-8')) as Record<string, unknown>;
      const constraints = (raw?.constraints || {}) as Record<string, unknown>;
      const result: Record<string, unknown> = {};
      for (const [k, v] of Object.entries(constraints)) {
        result[snakeToCamel(k)] = v;
      }
      return result as ConstraintSpec;
    }
  }
  return {};
}

export function mergeConstraints(
  project?: ConstraintSpec,
  goal?: ConstraintSpec,
): Required<ConstraintSpec> {
  const merged = { ...DEFAULT_CONSTRAINTS };

  if (goal) {
    Object.assign(merged, goal);
  }
  if (project) {
    Object.assign(merged, project);
  }

  return merged;
}

export function getEffectiveConstraints(cwd: string, goal?: ConstraintSpec): Required<ConstraintSpec> {
  const project = loadProjectConstraints(cwd);
  return mergeConstraints(project, goal);
}
