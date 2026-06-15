import { describe, it, expect } from 'vitest';
import { load } from 'js-yaml';
import { generatePrompt } from '../src/engine/prompt-gen.js';
import type { Goal, ModuleGraph } from '../src/types.js';

describe('generatePrompt', () => {
  const goal: Goal = { what: 'implement rate limiter', why: 'prevent abuse' };
  const graph: ModuleGraph = {
    modules: [
      { id: 'token-bucket', description: 'sliding window counter', acceptance: '1000 req/min' },
      { id: 'middleware', description: 'Express middleware' },
    ],
    dependencies: [{ from: 'middleware', to: 'token-bucket' }],
    metadata: { generatedAt: '2025-01-01', templateUsed: 'generic' },
  };

  it('returns a StructuredPrompt', () => {
    const result = generatePrompt(goal, graph);
    expect(result.goal.what).toBe('implement rate limiter');
    expect(result.graph.modules.length).toBe(2);
    expect(result.constraints.maxFunctionLines).toBeDefined();
  });

  it('outputs valid YAML', () => {
    const result = generatePrompt(goal, graph);
    const parsed = load(result.instructions) as Record<string, unknown>;
    expect(parsed.gao).toBe('implement rate limiter');
    expect(parsed.mod).toBeDefined();
    expect(parsed.rules).toBeDefined();
  });

  it('compact output has mod with descriptions', () => {
    const result = generatePrompt(goal, graph);
    const parsed = load(result.instructions) as { mod: Record<string, { d: string }> };
    expect(parsed.mod['token-bucket'].d).toBe('sliding window counter');
    expect(parsed.mod['middleware'].d).toBe('Express middleware');
  });

  it('compact output includes dep links', () => {
    const result = generatePrompt(goal, graph);
    const parsed = load(result.instructions) as { mod: Record<string, { dep?: string }> };
    expect(parsed.mod['middleware'].dep).toBe('token-bucket');
  });

  it('compact output includes constraints', () => {
    const result = generatePrompt(goal, graph);
    const parsed = load(result.instructions) as { rules: Record<string, unknown> };
    expect(parsed.rules.maxFn).toBeDefined();
    expect(parsed.rules.naming).toBeDefined();
  });

  it('output is significantly smaller than old format', () => {
    const result = generatePrompt(goal, graph);
    expect(result.instructions.length).toBeLessThan(350);
  });
});
