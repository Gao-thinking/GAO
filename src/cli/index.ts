import { Command } from 'commander';
import { generateCommand } from './commands/generate.js';
import { planCommand } from './commands/plan.js';
import { graphCommand } from './commands/graph.js';
import { promptCommand } from './commands/prompt.js';
import { verifyCommand } from './commands/verify.js';
import { initCommand } from './commands/init.js';
import { traceCommand } from './commands/trace.js';

const program = new Command();

program
  .name('gao')
  .description('Great AI Orchestrator — structured control layer for AI coding')
  .version('0.1.0')
  .argument('[text]', 'goal description — shortcut for `gao generate`')
  .usage('[text] [options]')
  .addHelpText('after', `
Examples:
  $ gao "implement JWT auth for API gateway"     one-shot: generate compact prompt
  $ gao g "rate limiter"                          same, explicit generate command
  $ gao init                                      init .gao/ constraints
  $ gao verify ./src --checks naming,max_lines    verify code quality
  $ gao trace                                     show decision log
  $ gao plan "refactor auth"                      step 1: parse intent
  $ gao graph --file goal.yml                     step 2: decompose
  $ gao prompt --file graph.yml                   step 3: build prompt
  `)
  .action(async (text?: string) => {
    if (text) {
      const { parseIntent } = await import('../engine/intent.js');
      const { decompose } = await import('../engine/decompose.js');
      const { generatePrompt } = await import('../engine/prompt-gen.js');
      const goal = parseIntent(text);
      const graph = decompose(goal);
      const prompt = generatePrompt(goal, graph);
      process.stdout.write(prompt.instructions + '\n');
    } else {
      // No arg, no subcommand: interactive mode
      const { interactivePlan } = await import('./interactive.js');
      const { decompose } = await import('../engine/decompose.js');
      const { generatePrompt } = await import('../engine/prompt-gen.js');
      const goal = await interactivePlan();
      const graph = decompose(goal);
      const prompt = generatePrompt(goal, graph);
      process.stdout.write(prompt.instructions + '\n');
    }
  });

program.addCommand(generateCommand);
program.addCommand(planCommand);
program.addCommand(graphCommand);
program.addCommand(promptCommand);
program.addCommand(verifyCommand);
program.addCommand(initCommand);
program.addCommand(traceCommand);

program.parse(process.argv);
