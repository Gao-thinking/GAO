import * as readline from 'node:readline/promises';
import { stdin, stdout } from 'node:process';
import type { Goal, ConstraintSpec } from '../types.js';

function divider() {
  console.log('─'.repeat(40));
}

export async function interactivePlan(): Promise<Goal> {
  const rl = readline.createInterface({ input: stdin, output: stdout });

  divider();
  console.log('Let me help you create a coding plan, step by step.');
  divider();

  const what = await rl.question('\nWhat do you want to build? (e.g., "a login system", "a task scheduler")\n> ');
  const why = await rl.question('\nWhat is it for? (background or purpose, optional)\n> ');
  divider();

  console.log('\nHow complex is this task?');
  console.log('  1) Simple — a few functions, no external dependencies');
  console.log('  2) Medium — a couple of files, standard patterns');
  console.log('  3) Complex — many files, multiple concerns, external APIs');
  const complexityChoice = await rl.question('Enter 1, 2, or 3 [2]: ');
  divider();

  rl.close();

  const constraints: ConstraintSpec = {};
  if (complexityChoice === '1') {
    constraints.maxFunctionLines = 20;
    constraints.dependencyDepthMax = 2;
    constraints.singleResponsibility = 'moderate';
  } else if (complexityChoice === '3') {
    constraints.maxFunctionLines = 60;
    constraints.dependencyDepthMax = 5;
    constraints.singleResponsibility = 'moderate';
  } else {
    constraints.maxFunctionLines = 40;
    constraints.dependencyDepthMax = 3;
    constraints.singleResponsibility = 'strict';
  }

  const goal: Goal = { what, why: why || undefined, constraints };

  console.log('\nGreat! Here is the plan I will generate:');
  console.log(`  Task: ${goal.what}`);
  if (goal.why) console.log(`  For:  ${goal.why}`);
  console.log('');

  return goal;
}

export async function welcomeScreen(): Promise<void> {
  const rl = readline.createInterface({ input: stdin, output: stdout });

  divider();
  console.log('Welcome to GAO — the Great AI Orchestrator.');
  console.log('I help you turn ideas into structured prompts for AI coding tools.');
  divider();
  console.log('');
  console.log('What would you like to do?');
  console.log('');
  console.log('  1) Generate a coding prompt — I describe what I want to build');
  console.log('  2) Check my project quality — scan my code for issues');
  console.log('  3) Initialize GAO config — set up rules for my project');
  console.log('  4) View session history — see what I did before');
  console.log('  5) Exit');
  console.log('');

  const choice = await rl.question('Enter a number [1]: ');

  rl.close();

  switch (choice.trim()) {
    case '2': {
      const { verifySource } = await import('../engine/verify/index.js');
      const { getEffectiveConstraints } = await import('../engine/constraint.js');
      const { formatReport } = await import('../engine/verify/report.js');
      const cwd = process.cwd();
      const constraints = getEffectiveConstraints(cwd);
      const result = verifySource(cwd, constraints);
      console.log(formatReport(result.checks, 'text'));
      if (!result.passed) process.exit(1);
      break;
    }
    case '3': {
      const { initCommand } = await import('./commands/init.js');
      await initCommand.parseAsync(['node', 'gao', 'init']);
      break;
    }
    case '4': {
      const { readTrace } = await import('../memory/trace.js');
      const trace = readTrace(process.cwd());
      if (trace.decisions.length === 0) {
        console.log('Nothing recorded yet. Run a command first!');
      } else {
        console.log('Recent activity:');
        for (const d of trace.decisions) {
          console.log(`  \u2022 ${d.what} (${d.why})`);
        }
      }
      break;
    }
    case '5':
      console.log('Goodbye!');
      process.exit(0);
    default:
      // 1 or any other input: run the interactive plan generator
      const { decompose } = await import('../engine/decompose.js');
      const { generatePrompt } = await import('../engine/prompt-gen.js');
      const goal = await interactivePlan();
      const graph = decompose(goal);
      const prompt = generatePrompt(goal, graph);
      console.log('Here is your structured prompt (copy and paste into your AI tool):\n');
      console.log(prompt.instructions);
      console.log('\nDone! Paste this into Claude, ChatGPT, or any AI coding tool.');
  }
}
