import { existsSync, mkdirSync, writeFileSync, readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { dump } from 'js-yaml';
import * as readline from 'node:readline/promises';
import { stdin, stdout } from 'node:process';
import { Command } from 'commander';

interface ProjectProfile {
  naming: string;
  maxFn: number;
  depth: number;
}

function detectProject(cwd: string): ProjectProfile | null {
  const pkgPath = resolve(cwd, 'package.json');
  if (existsSync(pkgPath)) {
    try {
      const pkg = JSON.parse(readFileSync(pkgPath, 'utf-8'));
      const hasTS = existsSync(resolve(cwd, 'tsconfig.json'));
      return {
        naming: 'camelCase',
        maxFn: hasTS ? 40 : 80,
        depth: 3,
      };
    } catch { /* fall through */ }
  }

  const pyFiles = ['pyproject.toml', 'setup.py', 'setup.cfg', 'Pipfile'];
  for (const f of pyFiles) {
    if (existsSync(resolve(cwd, f))) {
      return { naming: 'snake_case', maxFn: 60, depth: 3 };
    }
  }

  if (existsSync(resolve(cwd, 'go.mod'))) {
    return { naming: 'camelCase', maxFn: 80, depth: 4 };
  }

  if (existsSync(resolve(cwd, 'Cargo.toml'))) {
    return { naming: 'snake_case', maxFn: 100, depth: 3 };
  }

  return null;
}

export const initCommand = new Command('init')
  .description('set up quality rules for this project')
  .option('-f, --force', 'overwrite existing settings')
  .addHelpText('after', `
Looks at your package.json, go.mod, Cargo.toml, etc. to guess good defaults.
Creates .gao/constraints.yml with rules like "max 40 lines per function".

Examples:
  $ gao init             auto-detect and create .gao/constraints.yml
  $ gao init --force     overwrite existing config
  `)
  .action(async (options?: { force?: boolean }) => {
    const cwd = process.cwd();
    const gaoDir = resolve(cwd, '.gao');

    if (existsSync(gaoDir) && !options?.force) {
      const entries = readdirSync(gaoDir);
      if (entries.length > 0) {
        const rl = readline.createInterface({ input: stdin, output: stdout });
        const answer = await rl.question('.gao/ already exists. Overwrite? (y/N): ');
        rl.close();
        if (answer.toLowerCase() !== 'y') {
          console.log('No changes made.');
          return;
        }
      }
    }

    if (!existsSync(gaoDir)) {
      mkdirSync(gaoDir, { recursive: true });
    }

    const detected = detectProject(cwd);

    let constraints: Record<string, unknown>;
    if (detected) {
      constraints = {
        max_function_lines: detected.maxFn,
        naming: detected.naming,
        single_responsibility: 'strict',
        dependency_depth_max: detected.depth,
      };
      console.log('Detected: ' + detected.naming + ' project');
    } else {
      constraints = {
        max_function_lines: 40,
        naming: 'camelCase',
        single_responsibility: 'strict',
        dependency_depth_max: 3,
      };
      console.log('Could not detect project type — using safe defaults.');
    }

    writeFileSync(resolve(gaoDir, 'constraints.yml'), dump({ constraints }));
    console.log('Created ' + resolve(gaoDir, 'constraints.yml'));
    console.log('You can edit this file to adjust the rules anytime.');
  });
