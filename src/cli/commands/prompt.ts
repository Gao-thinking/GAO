import { Command } from 'commander';
import { load } from 'js-yaml';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { generatePrompt } from '../../engine/prompt-gen.js';
import { readGoal, readGraph } from '../../memory/session.js';
import { readTrace } from '../../memory/trace.js';
import type { Goal, ModuleGraph } from '../../types.js';

export const promptCommand = new Command('prompt')
  .alias('p')
  .description('Generate structured prompt from ModuleGraph')
  .option('-f, --file <path>', 'module graph YAML file path')
  .option('-o, --output <path>', 'output file path')
  .action(async (options?: { file?: string; output?: string }) => {
    const cwd = process.cwd();

    let goal: Goal | null;
    let graph: ModuleGraph | null;

    if (options?.file) {
      const raw = load(readFileSync(options.file, 'utf-8')) as { graph?: ModuleGraph };
      graph = raw.graph || (raw as ModuleGraph) || null;
      goal = readGoal(cwd);
    } else {
      goal = readGoal(cwd);
      graph = readGraph(cwd);
    }

    if (!graph) {
      console.error('No module graph. Run `gao g` or `gao graph` first, or use --file.');
      process.exit(1);
    }
    if (!goal) goal = { what: 'untitled task' };

    const trace = readTrace(cwd);
    const prompt = generatePrompt(goal, graph, trace);

    if (options?.output) {
      writeFileSync(resolve(cwd, options.output), prompt.instructions, 'utf-8');
      process.stdout.write(`Written to ${options.output}\n`);
    } else {
      process.stdout.write(prompt.instructions + '\n');
    }
  });
