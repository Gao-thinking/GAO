import type { VerificationCheck } from '../../types.js';

export function formatReport(checks: VerificationCheck[], format: string): string {
  const passed = checks.every((c) => c.passed);
  const summary = passed ? 'ALL CHECKS PASSED' : `${checks.filter((c) => !c.passed).length} CHECK(S) FAILED`;

  if (format === 'json') {
    return JSON.stringify({ passed, checks, summary }, null, 2);
  }

  const lines: string[] = ['Verification Report', '==================', ''];
  for (const check of checks) {
    lines.push(`  ${check.passed ? 'OK' : 'FAIL'} ${check.name}`);
    lines.push(`    ${check.detail}`);
    lines.push('');
  }
  lines.push(`Summary: ${summary}`);
  return lines.join('\n');
}
