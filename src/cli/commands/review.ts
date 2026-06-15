import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { Command } from 'commander';
import { verifySource } from '../../engine/verify/index.js';
import { getEffectiveConstraints } from '../../engine/constraint.js';
import { green, red, bold, pass, fail } from '../color.js';
import type { VerificationCheck } from '../../types.js';

function makeDetail(check: VerificationCheck): string {
  if (check.name === 'max_function_lines' && !check.passed) {
    const count = check.detail.match(/lines.*$/);
    return count ? count[0] : check.detail;
  }
  return check.detail;
}

function readConstraintSummary(cwd: string): string {
  try {
    const path = resolve(cwd, '.gao/constraints.yml');
    if (!existsSync(path)) return 'defaults (40 lines/fn, camelCase, 3 dep depth)';
    const text = readFileSync(path, 'utf-8');
    const mf = text.match(/max_function_lines:\s*(\d+)/)?.[1] || '?';
    const nm = text.match(/naming:\s*(\S+)/)?.[1] || '?';
    const dd = text.match(/dependency_depth_max:\s*(\d+)/)?.[1] || '?';
    return mf + ' lines/fn, ' + nm + ' naming, ' + dd + ' dep depth';
  } catch {
    return 'defaults (40 lines/fn, camelCase, 3 dep depth)';
  }
}

export const reviewCommand = new Command('review')
  .alias('r')
  .description('full project health check — plain language report')
  .argument('[dir]', 'source directory to check', '.')
  .addHelpText('after', `
Runs all checks and explains each finding in plain language.
Safe to run on any project — will not modify files.

Examples:
  $ gao review              check current directory
  $ gao review ./src        check src/ directory
  $ gao review ./api        check api/ directory
  `)
  .action(async (dir: string) => {
    const cwd = process.cwd();
    const constraints = getEffectiveConstraints(cwd);
    const summary = readConstraintSummary(cwd);

    console.log(bold('Project Health Check'));
    console.log('  Checking: ' + dir);
    console.log('  Rules:    ' + summary);
    console.log('');

    const result = verifySource(dir, constraints);

    const passed = result.checks.filter((c) => c.passed);
    const failed = result.checks.filter((c) => !c.passed);

    if (result.passed) {
      console.log(green('All ' + passed.length + ' checks passed. Your project is in good shape!'));
      for (const c of passed) {
        console.log('  ' + pass(c.name));
      }
    } else {
      const noun = failed.length === 1 ? 'issue' : 'issues';
      console.log(red(failed.length + ' ' + noun + ' to fix:'));
      console.log('');

      for (const c of failed) {
        console.log('  ' + fail(c.name));
        console.log('    ' + makeDetail(c));
        console.log('');
      }

      if (passed.length > 0) {
        console.log(green(passed.length + ' other check' + (passed.length === 1 ? '' : 's') + ' passed.'));
      } else {
        console.log('No checks passed yet.');
      }
    }
  });
