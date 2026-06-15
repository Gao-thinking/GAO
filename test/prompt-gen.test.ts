import { describe, it, expect } from 'vitest';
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

  it('instructions include goal', () => {
    const result = generatePrompt(goal, graph);
    expect(result.instructions).toContain('# Goal');
    expect(result.instructions).toContain('implement rate limiter');
  });

  it('instructions include module graph', () => {
    const result = generatePrompt(goal, graph);
    expect(result.instructions).toContain('token-bucket');
    expect(result.instructions).toContain('middleware');
  });

  it('instructions include constraints', () => {
    const result = generatePrompt(goal, graph);
    expect(result.instructions).toContain('maxFunctionLines');
    expect(result.instructions).toContain('naming');
  });

  it('instructions include ascii graph', () => {
    const result = generatePrompt(goal, graph);
    expect(result.instructions).toContain('--->');
  });
});
