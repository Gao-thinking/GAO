import { Command } from 'commander';
import { verifySource, loadGraphFromPrompt } from '../../engine/verify/index.js';
import { formatReport } from '../../engine/verify/report.js';
import { getEffectiveConstraints } from '../../engine/constraint.js';

export const verifyCommand = new Command('verify')
  .description('Verify AI output against constraints')
  .argument('<dir>', 'source code directory')
  .argument('[prompt-file]', 'prompt markdown file')
  .option('--format <type>', 'output format: text|json', 'text')
  .option('--checks <list>', 'comma-separated check names')
  .action(async (dir: string, promptFile?: string, options?: { format?: string; checks?: string }) => {
    const cwd = process.cwd();
    const constraints = getEffectiveConstraints(cwd);
    const checkFilter = options?.checks?.split(',') || undefined;
    const graph = promptFile ? loadGraphFromPrompt(promptFile) : undefined;

    const result = verifySource(dir, constraints, graph || undefined, checkFilter);
    process.stdout.write(formatReport(result.checks, options?.format || 'text'));

    if (!result.passed) {
      process.exit(1);
    }
  });
