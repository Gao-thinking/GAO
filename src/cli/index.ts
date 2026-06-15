import { Command } from 'commander';
import { planCommand } from './commands/plan.js';
import { graphCommand } from './commands/graph.js';
import { promptCommand } from './commands/prompt.js';
import { generateCommand } from './commands/generate.js';
import { verifyCommand } from './commands/verify.js';
import { initCommand } from './commands/init.js';
import { traceCommand } from './commands/trace.js';

const program = new Command();

program
  .name('gao')
  .description('Great AI Orchestrator — structured control layer for AI coding')
  .version('0.1.0');

program.addCommand(generateCommand);
program.addCommand(planCommand);
program.addCommand(graphCommand);
program.addCommand(promptCommand);
program.addCommand(verifyCommand);
program.addCommand(initCommand);
program.addCommand(traceCommand);

program.parse(process.argv);
