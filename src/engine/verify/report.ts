import type { VerificationCheck } from '../../types.js';
import { green, red, pass, fail } from '../../cli/color.js';

export function formatReport(checks: VerificationCheck[], format: string): string {
  const passed = checks.filter((c) => c.passed);
  const failed = checks.filter((c) => !c.passed);
  const failCount = failed.length;

  if (format === 'json') {
    const allPassed = failCount === 0;
    return JSON.stringify({ passed: allPassed, checks, summary: allPassed ? 'PASS' : `${failCount} FAIL` });
  }

  const lines: string[] = [];

  if (failCount === 0) {
    lines.push(green('All checks passed — your code looks good!'));
    lines.push('');

    for (const c of passed) {
      lines.push('  ' + pass(c.detail));
    }
  } else {
    const noun = failCount === 1 ? 'issue' : 'issues';
    lines.push(red(failCount + ' ' + noun + ' to fix:'));
    lines.push('');

    for (const c of failed) {
      lines.push('  ' + fail(c.name + ' — ' + c.detail));
    }

    if (passed.length > 0) {
      lines.push('');
      lines.push(green(passed.length + ' other check' + (passed.length === 1 ? '' : 's') + ' passed:'));
      for (const c of passed) {
        lines.push('  ' + pass(c.detail));
      }
    }
  }

  lines.push('');

  if (failCount === 0) {
    lines.push(green(bold_('Result: PASS')));
  } else {
    lines.push(red(bold_('Result: ' + failCount + ' ' + (failCount === 1 ? 'issue' : 'issues') + ' found')));
  }

  return lines.join('\n');
}

function bold_(s: string): string {
  const BOLD = '\x1b[1m';
  const RESET = '\x1b[0m';
  return BOLD + s + RESET;
}
