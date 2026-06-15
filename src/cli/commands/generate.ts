import { readFileSync } from 'node:fs';
import { Command } from 'commander';
import { parseIntent } from '../../engine/intent.js';
import { decompose } from '../../engine/decompose.js';
import { generatePrompt } from '../../engine/prompt-gen.js';
import { interactivePlan } from '../interactive.js';
import { appendDecision } from '../../memory/trace.js';
import type { Goal } from '../../types.js';

export const generateCommand = new Command('generate')
  .alias('g')
  .description('one-shot: intent → compact YAML prompt')
  .argument('[text]', 'natural language goal, e.g. "implement JWT auth for API"')
  .option('-i, --interactive', 'run in interactive wizard mode')
  .option('-o, --output <path>', 'write prompt to file')
  .addHelpText('after', `
Examples:
  $ gao g "implement JWT auth"             compact YAML prompt
  $ gao g -i                                interactive wizard
  $ gao g "rate limiter" -o prompt.yml      write to file
  $ gao g "REST API with PostgreSQL"        auto-merges api+data presets
  `)
  .action(async (text?: string, options?: { interactive?: boolean; output?: string }) => {
    let goal: Goal;

    if (options?.interactive || !text) {
      goal = await interactivePlan();
    } else {
      goal = parseIntent(text);
    }

    const graph = decompose(goal);
    appendDecision(process.cwd(), 'generated prompt', `Goal: ${goal.what} → ${graph.modules.length} modules`);

    const prompt = generatePrompt(goal, graph);

    if (options?.output) {
      const { writeFileSync } = await import('node:fs');
      const { resolve } = await import('node:path');
      writeFileSync(resolve(process.cwd(), options.output), prompt.instructions, 'utf-8');
      process.stdout.write(`Written to ${options.output}\n`);
    } else {
      process.stdout.write(prompt.instructions + '\n');
    }
  });
