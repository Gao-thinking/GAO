import type { Goal, ModuleGraph, ConstraintSpec, StructuredPrompt, ExecutionTrace } from '../types.js';
import { getEffectiveConstraints } from './constraint.js';

function renderAsciiGraph(graph: ModuleGraph): string {
  const lines: string[] = [];
  const depMap = new Map<string, string[]>();
  for (const d of graph.dependencies) {
    if (!depMap.has(d.from)) depMap.set(d.from, []);
    depMap.get(d.from)!.push(d.to);
  }

  const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const idToLetter = new Map<string, string>();
  graph.modules.forEach((m, i) => idToLetter.set(m.id, letters[i] || `?${i}`));

  for (const m of graph.modules) {
    const letter = idToLetter.get(m.id) || '?';
    const deps = depMap.get(m.id);
    if (deps && deps.length > 0) {
      for (const dep of deps) {
        const depLetter = idToLetter.get(dep) || '?';
        lines.push(`${letter}. ${m.id} ---> ${depLetter}. ${dep}`);
      }
    } else {
      lines.push(`${letter}. ${m.id}`);
    }
  }

  return lines.join('\n');
}

export function generatePrompt(
  goal: Goal,
  graph: ModuleGraph,
  trace?: ExecutionTrace,
): StructuredPrompt {
  const cwd = process.cwd();
  const constraints = getEffectiveConstraints(cwd, goal.constraints);

  const sections: string[] = [
    `# Goal`,
    goal.what,
    '',
  ];

  if (goal.why) {
    sections.push(`Background: ${goal.why}`, '');
  }

  sections.push(
    `## Module Graph`,
    '```',
    renderAsciiGraph(graph),
    '```',
    '',
    `## Module Details`,
  );

  for (const m of graph.modules) {
    const deps = graph.dependencies
      .filter((d) => d.from === m.id)
      .map((d) => d.to);
    sections.push(
      `### ${m.id}`,
      `- Description: ${m.description}`,
      m.acceptance ? `- Acceptance: ${m.acceptance}` : '',
      `- Dependencies: ${deps.join(', ') || 'none'}`,
      '',
    );
  }

  sections.push(`## Constraints`);
  for (const [k, v] of Object.entries(constraints)) {
    sections.push(`- ${k}: ${v}`);
  }
  sections.push('');

  if (trace && trace.decisions.length > 0) {
    sections.push(
      `## Execution Trace`,
      ...trace.decisions.map((d) => `- [${d.timestamp}] ${d.what}: ${d.why}`),
      '',
    );
  }

  return {
    goal,
    graph,
    constraints,
    instructions: sections.filter(Boolean).join('\n'),
    trace,
  };
}
