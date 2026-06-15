import { Command } from 'commander';
import { verifySource, loadGraphFromPrompt } from '../../engine/verify/index.js';
import { formatReport } from '../../engine/verify/report.js';
import { getEffectiveConstraints } from '../../engine/constraint.js';
import { green, bold } from '../color.js';

export const verifyCommand = new Command('verify')
  .alias('v')
  .description('check your project for code quality issues')
  .argument('[dir]', 'source directory to inspect', '.')
  .argument('[prompt-file]', 'prompt file for module coverage check (optional)')
  .option('--checks <list>', 'comma-separated checks: naming,max_function_lines,import_cycles,...')
  .option('--json', 'JSON output format (for tools)')
  .addHelpText('after', `
Checks: max_function_lines, naming, module_coverage, import_cycles,
        dep_depth, export_completeness, unused_exports

Examples:
  $ gao v .                        all checks on current directory
  $ gao v ./src --checks naming    only check naming convention
  $ gao v ./src prompt.yml --json  check against a prompt, JSON output
  `)
  .action(async (dir: string, promptFile?: string, options?: { checks?: string; json?: boolean }) => {
    const cwd = process.cwd();
    const constraints = getEffectiveConstraints(cwd);
    const checkFilter = options?.checks?.split(',') || undefined;
    const graph = promptFile ? loadGraphFromPrompt(promptFile) : undefined;

    console.log(bold('Checking ') + dir + ' ...\n');
    const result = verifySource(dir, constraints, graph || undefined, checkFilter);
    process.stdout.write(formatReport(result.checks, options?.json ? 'json' : 'text') + '\n');

    if (!result.passed) {
      process.exit(1);
    }
  });
