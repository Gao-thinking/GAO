import { describe, it, expect } from 'vitest';
import { verifySource } from '../src/engine/verify/index.js';
import type { ConstraintSpec, ModuleGraph } from '../src/types.js';

describe('verifySource', () => {
  const constraints: Required<ConstraintSpec> = {
    maxFunctionLines: 200,
    noHiddenState: true,
    singleResponsibility: 'strict',
    dependencyDepthMax: 5,
    naming: 'camelCase',
    testCoverage: true,
  };

  it('verifies src directory passes with filtered checks', () => {
    const result = verifySource('src', constraints, undefined, ['max_function_lines', 'naming', 'dep_depth', 'import_cycles']);
    expect(result.passed).toBe(true);
  });

  it('verifies against very low line limit', () => {
    const tight = { ...constraints, maxFunctionLines: 5 };
    const result = verifySource('src', tight, undefined, ['max_function_lines']);
    expect(result.passed).toBe(false);
  });

  it('verifies module coverage', () => {
    const graph: ModuleGraph = {
      modules: [{ id: 'intent', description: 'test' }],
      dependencies: [],
      metadata: { generatedAt: '', templateUsed: null },
    };
    const result = verifySource('src', constraints, graph, ['module_coverage']);
    const check = result.checks.find((c) => c.name === 'module_coverage');
    expect(check!.passed).toBe(true);
  });

  it('supports check filtering — single check', () => {
    const result = verifySource('src', constraints, undefined, ['max_function_lines']);
    expect(result.checks.length).toBe(1);
    expect(result.checks[0]!.name).toBe('max_function_lines');
  });

  it('supports check filtering — multiple checks', () => {
    const result = verifySource('src', constraints, undefined, ['naming', 'dep_depth']);
    expect(result.checks.length).toBe(2);
    expect(result.checks[0]!.name).toBe('naming');
    expect(result.checks[1]!.name).toBe('dep_depth');
  });

  it('detects no import cycles', () => {
    const result = verifySource('src', constraints, undefined, ['import_cycles']);
    const check = result.checks.find((c) => c.name === 'import_cycles');
    expect(check!.passed).toBe(true);
  });
});
