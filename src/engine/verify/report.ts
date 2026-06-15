import type { VerificationCheck } from '../../types.js';

export function formatReport(checks: VerificationCheck[], format: string): string {
  const passed = checks.every((c) => c.passed);
  const failCount = checks.filter((c) => !c.passed).length;

  if (format === 'json') {
    return JSON.stringify({ passed, checks, summary: passed ? 'PASS' : `${failCount} FAIL` });
  }

  const lines: string[] = [];
  for (const c of checks) {
    lines.push(`${c.passed ? '✓' : '✗'} ${c.name}: ${c.detail}`);
  }
  lines.push(`→ ${passed ? 'PASS' : `FAIL (${failCount})`}`);
  return lines.join('\n');
}
