import { describe, it, expect } from 'vitest';
import { decompose } from '../src/engine/decompose.js';
import type { Goal } from '../src/types.js';

describe('decompose', () => {
  it('returns modules for API goal', () => {
    const goal: Goal = { what: 'implement REST API for users', why: 'user management' };
    const graph = decompose(goal);
    expect(graph.modules.length).toBeGreaterThanOrEqual(2);
    expect(graph.modules.some((m) => m.id === 'handler')).toBe(true);
  });

  it('returns modules for auth goal', () => {
    const goal: Goal = { what: 'add JWT auth', why: 'secure API' };
    const graph = decompose(goal);
    expect(graph.modules.some((m) => m.id === 'authenticator')).toBe(true);
  });

  it('returns modules for data goal', () => {
    const goal: Goal = { what: 'implement user CRUD', why: 'data storage' };
    const graph = decompose(goal);
    expect(graph.modules.some((m) => m.id === 'repository')).toBe(true);
  });

  it('returns generic fallback for unknown goal', () => {
    const goal: Goal = { what: 'build a quantum compiler', why: 'research' };
    const graph = decompose(goal);
    expect(graph.modules.length).toBe(1);
    expect(graph.modules[0]!.id).toBe('core');
  });

  it('sets metadata correctly', () => {
    const goal: Goal = { what: 'write tests for entire project', why: 'coverage' };
    const graph = decompose(goal);
    expect(graph.metadata.generatedAt).toBeDefined();
    expect(graph.metadata.templateUsed).toBe('test');
  });
});
