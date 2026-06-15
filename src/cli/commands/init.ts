import { Command } from 'commander';
import { existsSync, mkdirSync, writeFileSync, readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { dump } from 'js-yaml';
import * as readline from 'node:readline/promises';
import { stdin, stdout } from 'node:process';

interface ProjectProfile {
  naming: string;
  maxFn: number;
  depth: number;
}

function detectProject(cwd: string): ProjectProfile | null {
  // Node.js / TypeScript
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

  // Python
  const pyFiles = ['pyproject.toml', 'setup.py', 'setup.cfg', 'Pipfile'];
  for (const f of pyFiles) {
    if (existsSync(resolve(cwd, f))) {
      return { naming: 'snake_case', maxFn: 60, depth: 3 };
    }
  }

  // Go
  if (existsSync(resolve(cwd, 'go.mod'))) {
    return { naming: 'camelCase', maxFn: 80, depth: 4 };
  }

  // Rust
  if (existsSync(resolve(cwd, 'Cargo.toml'))) {
    return { naming: 'snake_case', maxFn: 100, depth: 3 };
  }

  return null;
}

export const initCommand = new Command('init')
  .description('initialize .gao/ constraints in current project')
  .option('-f, --force', 'overwrite existing .gao/')
  .addHelpText('after', `
Detects project language from package.json, go.mod, Cargo.toml, etc.
Generates sensible defaults for naming, line limits, and dependency depth.

Examples:
  $ gao init              auto-detect and create .gao/
  $ gao init --force      overwrite existing config
  `)
  .action(async (options?: { force?: boolean }) => {
    const cwd = process.cwd();
    const gaoDir = resolve(cwd, '.gao');

    if (existsSync(gaoDir) && !options?.force) {
      const entries = readdirSync(gaoDir);
      if (entries.length > 0) {
        const rl = readline.createInterface({ input: stdin, output: stdout });
        const answer = await rl.question('.gao/ already exists. Overwrite? (y/N) ');
        rl.close();
        if (answer.toLowerCase() !== 'y') {
          process.stdout.write('Aborted.\n');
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
      process.stdout.write(`Detected: ${detected.naming} project\n`);
    } else {
      constraints = {
        max_function_lines: 40,
        naming: 'camelCase',
        single_responsibility: 'strict',
        dependency_depth_max: 3,
      };
      process.stdout.write('No project config detected, using defaults.\n');
    }

    writeFileSync(resolve(gaoDir, 'constraints.yml'), dump({ constraints }));
    process.stdout.write(`Created ${resolve(gaoDir, 'constraints.yml')}\n`);
  });


