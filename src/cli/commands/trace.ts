import { Command } from 'commander';
import { readTrace } from '../../memory/trace.js';

export const traceCommand = new Command('trace')
  .description('Show decision log from current session')
  .action(async () => {
    const cwd = process.cwd();
    const trace = readTrace(cwd);

    if (trace.decisions.length === 0) {
      process.stdout.write('No decisions recorded.\n');
      return;
    }

    for (const d of trace.decisions) {
      process.stdout.write(`[${d.timestamp}] ${d.what}\n`);
      process.stdout.write(`  -> ${d.why}\n\n`);
    }
  });
