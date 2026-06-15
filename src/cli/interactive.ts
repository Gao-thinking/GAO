import * as readline from 'node:readline/promises';
import { stdin, stdout } from 'node:process';
import type { Goal, ConstraintSpec } from '../types.js';

export async function interactivePlan(): Promise<Goal> {
  const rl = readline.createInterface({ input: stdin, output: stdout });

  const what = await rl.question('What do you want to build? ');
  const why = await rl.question('Why? (background / purpose) ');
  const complexity = await rl.question('Complexity? (low/medium/high) [medium]: ') || 'medium';

  rl.close();

  const constraints: ConstraintSpec = {};
  if (complexity === 'low') {
    constraints.maxFunctionLines = 20;
    constraints.dependencyDepthMax = 2;
  } else if (complexity === 'high') {
    constraints.maxFunctionLines = 60;
    constraints.dependencyDepthMax = 4;
  }

  return { what, why, constraints: Object.keys(constraints).length > 0 ? constraints : undefined };
}
