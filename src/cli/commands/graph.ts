import { Command } from 'commander';
import { dump, load } from 'js-yaml';
import { readFileSync } from 'node:fs';
import { decompose } from '../../engine/decompose.js';
import { readGoal, writeGraph } from '../../memory/session.js';
import { appendDecision } from '../../memory/trace.js';
import type { Goal } from '../../types.js';

export const graphCommand = new Command('graph')
  .description('decompose Goal into module dependency graph')
  .option('-f, --file <path>', 'goal YAML file (from gao plan)')
  .addHelpText('after', `
Second step of the pipeline. Reads goal from session (after plan) or --file.
Output can be piped to \`gao prompt\`.

Examples:
  $ gao plan "rate limiter" | gao graph -f -    pipe from plan
  $ gao graph --file goal.yml                    from file
  $ gao graph                                    from session
  `)
  .action(async (options?: { file?: string }) => {
    const cwd = process.cwd();

    let goal: Goal | null;
    if (options?.file) {
      const raw = load(readFileSync(options.file, 'utf-8')) as { goal?: Goal };
      goal = raw.goal || (raw as Goal) || null;
    } else {
      goal = readGoal(cwd);
    }

    if (!goal || !goal.what) {
      console.error('No goal found. Run `gao plan` first or use --file.');
      process.exit(1);
    }

    const graph = decompose(goal);
    writeGraph(cwd, graph);
    appendDecision(cwd, 'decomposed goal', `Generated ${graph.modules.length} modules using ${graph.metadata.templateUsed}`);

    process.stdout.write(dump({ graph }));
  });
