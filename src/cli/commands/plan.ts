import { Command } from 'commander';
import { dump } from 'js-yaml';
import { parseIntent } from '../../engine/intent.js';
import { interactivePlan } from '../interactive.js';
import { writeGoal } from '../../memory/session.js';
import { appendDecision } from '../../memory/trace.js';
import type { Goal } from '../../types.js';

export const planCommand = new Command('plan')
  .description('parse intent into structured Goal (YAML)')
  .argument('[text]', 'natural language goal')
  .option('-i, --interactive', 'interactive input mode')
  .addHelpText('after', `
First step of the pipeline. Output can be piped to \`gao graph\`.

Examples:
  $ gao plan "implement rate limiter"         parse and output YAML
  $ gao plan -i                               interactive wizard
  `)
  .action(async (text?: string, options?: { interactive?: boolean }) => {
    let goal: Goal;

    if (options?.interactive || !text) {
      goal = await interactivePlan();
    } else {
      goal = parseIntent(text);
    }

    const cwd = process.cwd();
    writeGoal(cwd, goal);
    appendDecision(cwd, 'parsed goal', `Goal: ${goal.what}`);

    process.stdout.write(dump({ goal }));
  });
