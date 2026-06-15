import { readFileSync } from 'node:fs';
import { Command } from 'commander';
import { parseIntent } from '../../engine/intent.js';
import { decompose } from '../../engine/decompose.js';
import { generatePrompt } from '../../engine/prompt-gen.js';
import { interactivePlan } from '../interactive.js';
import { appendDecision } from '../../memory/trace.js';
import { green, bold } from '../color.js';
import type { Goal } from '../../types.js';

export const generateCommand = new Command('generate')
  .alias('g')
  .description('describe what to build, get a structured prompt')
  .argument('[text]', 'what to build, e.g. "implement JWT auth for API"')
  .option('-i, --interactive', 'run step-by-step wizard')
  .option('-o, --output <path>', 'save prompt to file')
  .addHelpText('after', `
Examples:
  $ gao g "implement JWT auth"           get a structured prompt
  $ gao g -i                              step-by-step wizard
  $ gao g "rate limiter" -o prompt.yml    save to a file
  $ gao g "REST API with PostgreSQL"      auto-detects api + data modules
  $ echo "login system" | gao g           pipe from another command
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
      console.log(green('Saved to ' + options.output));
    } else {
      const moduleList = graph.modules.map(m => m.id).join(', ');
      console.log(green('Prompt ready') + ' — ' + graph.modules.length + ' modules: ' + moduleList);
      console.log(bold('Tells the AI to: ') + goal.what);
      console.log('');
      process.stdout.write(prompt.instructions + '\n');
    }
  });
