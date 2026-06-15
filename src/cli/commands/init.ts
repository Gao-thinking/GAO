import { Command } from 'commander';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { dump } from 'js-yaml';
import * as readline from 'node:readline/promises';
import { stdin, stdout } from 'node:process';

export const initCommand = new Command('init')
  .description('Initialize .gao.yml in current directory')
  .option('-i, --interactive', 'run in interactive mode')
  .action(async (options?: { interactive?: boolean }) => {
    const cwd = process.cwd();
    const gaoDir = resolve(cwd, '.gao');

    if (!existsSync(gaoDir)) {
      mkdirSync(gaoDir, { recursive: true });
    }

    let constraints: Record<string, unknown> = {
      max_function_lines: 40,
      naming: 'camelCase',
      single_responsibility: 'strict',
    };

    if (options?.interactive) {
      const rl = readline.createInterface({ input: stdin, output: stdout });
      constraints.max_function_lines = parseInt(
        await rl.question(`Max function lines [${constraints.max_function_lines}]: `) || String(constraints.max_function_lines),
      );
      constraints.naming = await rl.question(`Naming convention (camelCase/snake_case) [${constraints.naming}]: `) || constraints.naming;
      rl.close();
    }

    const filePath = resolve(gaoDir, 'constraints.yml');
    writeFileSync(filePath, dump({ constraints }));
    process.stdout.write(`Created ${filePath}\n`);
  });
