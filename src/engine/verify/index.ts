import { load } from 'js-yaml';
import { readFileSync } from 'node:fs';
import type { VerificationCheck, VerificationReport, ModuleGraph, ConstraintSpec } from '../../types.js';
import { checkMaxLines } from './checks/max-lines.js';
import { checkNaming } from './checks/naming.js';
import { checkCoverage } from './checks/coverage.js';
import { checkImportCycle, checkDepDepth } from './checks/imports.js';
import { checkExportCompleteness, checkUnusedExports } from './checks/exports.js';

const ALL_CHECKS = [
  'max_function_lines',
  'naming',
  'module_coverage',
  'import_cycles',
  'dep_depth',
  'export_completeness',
  'unused_exports',
] as const;

type CheckName = typeof ALL_CHECKS[number];

export function verifySource(
  dir: string,
  constraints: Required<ConstraintSpec>,
  graph?: ModuleGraph,
  checkFilter?: string[],
): VerificationReport {
  const checks: VerificationCheck[] = [];
  const active = (checkFilter || [...ALL_CHECKS]) as CheckName[];

  const map: Record<CheckName, () => VerificationCheck> = {
    max_function_lines: () => checkMaxLines(dir, constraints.maxFunctionLines),
    naming: () => checkNaming(dir, constraints.naming),
    module_coverage: () => graph ? checkCoverage(dir, graph) : { name: 'module_coverage', passed: true, detail: 'skipped (no graph)' },
    import_cycles: () => checkImportCycle(dir),
    dep_depth: () => checkDepDepth(dir, constraints.dependencyDepthMax),
    export_completeness: () => checkExportCompleteness(dir),
    unused_exports: () => checkUnusedExports(dir),
  };

  for (const name of active) {
    if (map[name]) checks.push(map[name]());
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
    // Try YAML frontmatter, then inline YAML
    const yamlMatch = content.match(/```yaml\n([\s\S]*?)```/);
    if (yamlMatch) {
      const parsed = load(yamlMatch[1]!) as Record<string, unknown>;
      if (parsed?.mod) {
        // Compact format detected; reconstruct graph
        const modules = Object.entries(parsed.mod as Record<string, { d: string; a?: string; dep?: string | string[] }>).map(([id, v]) => ({
          id,
          description: v.d,
          acceptance: v.a,
        }));
        const dependencies: { from: string; to: string }[] = [];
        for (const [id, v] of Object.entries(parsed.mod as Record<string, { dep?: string | string[] }>)) {
          if (v.dep) {
            const deps = Array.isArray(v.dep) ? v.dep : [v.dep];
            for (const to of deps) dependencies.push({ from: id, to });
          }
        }
        return { modules, dependencies, metadata: { generatedAt: '', templateUsed: null } };
      }
      const full = load(yamlMatch[1]!) as { graph?: ModuleGraph };
      return full.graph || null;
    }
    return null;
  } catch {
    return null;
  }
}
