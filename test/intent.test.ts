import { describe, it, expect } from 'vitest';
import { parseIntent } from '../src/engine/intent.js';

describe('parseIntent', () => {
  it('parses "implement X"', () => {
    const g = parseIntent('implement rate limiter');
    expect(g.what).toBe('rate limiter');
    expect(g.why).toContain('rate limiter');
  });

  it('parses "implement X for Y"', () => {
    const g = parseIntent('implement JWT auth for API gateway');
    expect(g.what).toBe('JWT auth');
    expect(g.why).toContain('API gateway');
  });

  it('parses "add X to Y"', () => {
    const g = parseIntent('add caching to user service');
    expect(g.what).toBe('caching for user service');
  });

  it('parses "refactor X"', () => {
    const g = parseIntent('refactor auth module');
    expect(g.what).toBe('refactor auth module');
  });

  it('parses "fix X in Y"', () => {
    const g = parseIntent('fix null pointer in payment handler');
    expect(g.what).toContain('null pointer');
    expect(g.what).toContain('payment handler');
  });

  it('parses "migrate X to Y"', () => {
    const g = parseIntent('migrate MySQL to PostgreSQL');
    expect(g.what).toBe('migrate MySQL to PostgreSQL');
  });

  it('parses "write tests for X"', () => {
    const g = parseIntent('write tests for rate limiter');
    expect(g.what).toBe('tests for rate limiter');
  });

  it('falls through for unknown text', () => {
    const g = parseIntent('something completely different');
    expect(g.what).toBe('something completely different');
  });
});
