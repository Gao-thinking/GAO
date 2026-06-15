import { dump } from 'js-yaml';
import type { Goal, ModuleGraph, StructuredPrompt, ExecutionTrace } from '../types.js';
import { getEffectiveConstraints } from './constraint.js';

interface CompactSpec {
  gao: string;
  why?: string;
  mod: Record<string, { d: string; a?: string; dep?: string | string[] }>;
  rules: Record<string, unknown>;
  trace?: string[];
}

export function generatePrompt(
  goal: Goal,
  graph: ModuleGraph,
  trace?: ExecutionTrace,
): StructuredPrompt {
  const cwd = process.cwd();
  const constraints = getEffectiveConstraints(cwd, goal.constraints);

  const mod: Record<string, { d: string; a?: string; dep?: string | string[] }> = {};
  for (const m of graph.modules) {
    const deps = graph.dependencies
      .filter((d) => d.from === m.id)
      .map((d) => d.to);
    const entry: { d: string; a?: string; dep?: string | string[] } = { d: m.description };
    if (m.acceptance) entry.a = m.acceptance;
    if (deps.length === 1) entry.dep = deps[0]!;
    else if (deps.length > 1) entry.dep = deps;
    mod[m.id] = entry;
  }

  const SHORT_KEYS: Record<string, string> = {
    maxFunctionLines: 'maxFn',
    noHiddenState: 'noState',
    singleResponsibility: 'strictSR',
    dependencyDepthMax: 'depth',
    naming: 'naming',
    testCoverage: 'tests',
  };
  const rules: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(constraints)) {
    rules[SHORT_KEYS[k] || k] = v;
  }

  const spec: CompactSpec = { gao: goal.what, mod, rules };
  if (goal.why && goal.why !== goal.what) spec.why = goal.why;
  if (trace && trace.decisions.length > 0) {
    spec.trace = trace.decisions.map((d) => `${d.what}: ${d.why.slice(0, 60)}`);
  }

  return {
    goal,
    graph,
    constraints,
    instructions: dump(spec, { lineWidth: 120 }).trimEnd(),
    trace,
  };
}
