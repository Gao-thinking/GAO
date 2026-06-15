import { Command } from 'commander';
import { dump } from 'js-yaml';
import { parseIntent } from '../../engine/intent.js';
import { interactivePlan } from '../interactive.js';
import { writeGoal } from '../../memory/session.js';
import { appendDecision } from '../../memory/trace.js';
import type { Goal } from '../../types.js';

export const planCommand = new Command('plan')
  .description('Convert intent to structured Goal')
  .argument('[text]', 'natural language goal description')
  .option('-i, --interactive', 'run in interactive mode')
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
