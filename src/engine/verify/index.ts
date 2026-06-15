import { load } from 'js-yaml';
import { readFileSync } from 'node:fs';
import type { VerificationCheck, VerificationReport, ModuleGraph, ConstraintSpec } from '../../types.js';
import { checkMaxLines } from './checks/max-lines.js';
import { checkNaming } from './checks/naming.js';
import { checkCoverage } from './checks/coverage.js';

export function verifySource(
  dir: string,
  constraints: Required<ConstraintSpec>,
  graph?: ModuleGraph,
  checkFilter?: string[],
): VerificationReport {
  const checks: VerificationCheck[] = [];
  const activeChecks = checkFilter || ['max_function_lines', 'naming', 'module_coverage'];

  if (activeChecks.includes('max_function_lines')) {
    checks.push(checkMaxLines(dir, constraints.maxFunctionLines));
  }
  if (activeChecks.includes('naming')) {
    checks.push(checkNaming(dir, constraints.naming));
  }
  if (activeChecks.includes('module_coverage') && graph) {
    checks.push(checkCoverage(dir, graph));
  }

  const passed = checks.every((c) => c.passed);
  const failCount = checks.filter((c) => !c.passed).length;

  return {
    passed,
    checks,
    summary: passed ? 'ALL CHECKS PASSED' : `${failCount} CHECK(S) FAILED`,
  };
}

export function loadGraphFromPrompt(promptFile: string): ModuleGraph | null {
  try {
    const content = readFileSync(promptFile, 'utf-8');
    const yamlMatch = content.match(/```yaml\n([\s\S]*?)```/);
    if (yamlMatch) {
      return load(yamlMatch[1]!) as ModuleGraph;
    }
    return null;
  } catch {
    return null;
  }
}
