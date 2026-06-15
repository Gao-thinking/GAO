import { Command } from 'commander';
import { verifySource, loadGraphFromPrompt } from '../../engine/verify/index.js';
import { formatReport } from '../../engine/verify/report.js';
import { getEffectiveConstraints } from '../../engine/constraint.js';

export const verifyCommand = new Command('verify')
  .alias('v')
  .description('verify source code against GAO constraints')
  .argument('[dir]', 'source directory to inspect', '.')
  .argument('[prompt-file]', 'prompt file for module coverage check (optional)')
  .option('--checks <list>', 'comma-separated checks: naming,max_lines,import_cycles,...')
  .option('--json', 'JSON output format')
  .addHelpText('after', `
Checks: max_function_lines, naming, module_coverage, import_cycles,
        dep_depth, export_completeness, unused_exports

Examples:
  $ gao v .                          verify current dir (all checks)
  $ gao v ./src --checks naming      only check naming
  $ gao v ./src prompt.yml --json    verify against prompt, JSON output
  $ gao v ./api --checks import_cycles  check circular deps only
  `)
  .action(async (dir: string, promptFile?: string, options?: { checks?: string; json?: boolean }) => {
    const cwd = process.cwd();
    const constraints = getEffectiveConstraints(cwd);
    const checkFilter = options?.checks?.split(',') || undefined;
    const graph = promptFile ? loadGraphFromPrompt(promptFile) : undefined;

    const result = verifySource(dir, constraints, graph || undefined, checkFilter);
    process.stdout.write(formatReport(result.checks, options?.json ? 'json' : 'text') + '\n');

    if (!result.passed) {
      process.exit(1);
    }
  });
