import { stdin } from 'node:process';
import { Command } from 'commander';
import { generateCommand } from './commands/generate.js';
import { planCommand } from './commands/plan.js';
import { graphCommand } from './commands/graph.js';
import { promptCommand } from './commands/prompt.js';
import { verifyCommand } from './commands/verify.js';
import { initCommand } from './commands/init.js';
import { traceCommand } from './commands/trace.js';
import { reviewCommand } from './commands/review.js';
import { green, bold } from './color.js';

function isPiped(): boolean {
  return !stdin.isTTY;
}

const program = new Command();

program
  .name('gao')
  .description('Great AI Orchestrator — help AI write better code, your way')
  .version('0.1.0')
  .argument('[text]', 'what to build, e.g. "a login system"')
  .usage('[text]')
  .addHelpText('after', `
Examples:
  $ gao "implement JWT auth"          get a coding prompt
  $ gao                               show the welcome menu
  $ gao v .                           check code quality
  $ gao review                        full project health check
  $ gao init                          set up quality rules

Shortcuts:
  gao g "..."    "generate"
  gao v .        "verify" current dir
  gao r          "review"
  `)
  .action(async (text?: string) => {
    try {
      let input = text;

      if (!input && isPiped()) {
        const chunks: Buffer[] = [];
        for await (const chunk of stdin) chunks.push(chunk as Buffer);
        input = Buffer.concat(chunks).toString('utf-8').trim();
      }

      if (input) {
        const { parseIntent } = await import('../engine/intent.js');
        const { decompose } = await import('../engine/decompose.js');
        const { generatePrompt } = await import('../engine/prompt-gen.js');
        const goal = parseIntent(input);
        const graph = decompose(goal);
        const prompt = generatePrompt(goal, graph);

        const moduleList = graph.modules.map(m => m.id).join(', ');
        console.log(green('Prompt ready') + ' — ' + graph.modules.length + ' modules: ' + moduleList);
        console.log(bold('Tells the AI to: ') + goal.what);
        console.log('');
        console.log(prompt.instructions);
      } else {
        const { welcomeScreen } = await import('./interactive.js');
        await welcomeScreen();
      }
    } catch (err) {
      console.error('\nSorry, I ran into a problem:');
      console.error('  ' + (err instanceof Error ? err.message : String(err)));
      process.exit(1);
    }
  });

program.addCommand(generateCommand);
program.addCommand(planCommand);
program.addCommand(graphCommand);
program.addCommand(promptCommand);
program.addCommand(verifyCommand);
program.addCommand(reviewCommand);
program.addCommand(initCommand);
program.addCommand(traceCommand);

program.parse(process.argv);
