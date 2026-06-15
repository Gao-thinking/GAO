import { describe, it, expect } from 'vitest';

describe('interactivePlan', () => {
  it('exports interactivePlan function', async () => {
    const mod = await import('../src/cli/interactive.js');
    expect(mod.interactivePlan).toBeDefined();
    expect(typeof mod.interactivePlan).toBe('function');
  });
});
