import type { Goal, IntentTemplate } from '../types.js';

const builtinTemplates: IntentTemplate[] = [
  {
    pattern: /^implement\s+(.+?)(?:\s+for\s+(.+))?$/i,
    confidence: 0.9,
    keywords: ['implement', 'add', 'create', 'build'],
    extract: (m: RegExpMatchArray) => ({
      what: m[1]!.trim(),
      why: m[2]?.trim() || `Implement ${m[1]!.trim()}`,
    }),
  },
  {
    pattern: /^add\s+(.+?)\s+to\s+(.+)$/i,
    confidence: 0.9,
    keywords: ['add'],
    extract: (m: RegExpMatchArray) => ({
      what: `${m[1]!.trim()} for ${m[2]!.trim()}`,
      why: `Add ${m[1]!.trim()} to ${m[2]!.trim()}`,
    }),
  },
  {
    pattern: /^refactor\s+(.+)$/i,
    confidence: 0.85,
    keywords: ['refactor', 'improve', 'clean'],
    extract: (m: RegExpMatchArray) => ({
      what: `refactor ${m[1]!.trim()}`,
      why: `Improve code quality of ${m[1]!.trim()}`,
    }),
  },
  {
    pattern: /^fix\s+(.+?)(?:\s+in\s+(.+))?$/i,
    confidence: 0.85,
    keywords: ['fix', 'bug', 'repair'],
    extract: (m: RegExpMatchArray) => ({
      what: `fix ${m[1]!.trim()}${m[2] ? ` in ${m[2]!.trim()}` : ''}`,
      why: `Fix issue: ${m[1]!.trim()}`,
    }),
  },
  {
    pattern: /^migrate\s+(.+?)\s+to\s+(.+)$/i,
    confidence: 0.8,
    keywords: ['migrate', 'migration', 'upgrade'],
    extract: (m: RegExpMatchArray) => ({
      what: `migrate ${m[1]!.trim()} to ${m[2]!.trim()}`,
      why: `Migrate from ${m[1]!.trim()} to ${m[2]!.trim()}`,
    }),
  },
  {
    pattern: /^write\s+tests?\s+for\s+(.+)$/i,
    confidence: 0.8,
    keywords: ['test', 'tests', 'testing'],
    extract: (m: RegExpMatchArray) => ({
      what: `tests for ${m[1]!.trim()}`,
      why: `Add test coverage for ${m[1]!.trim()}`,
    }),
  },
];

const fallbackTemplate: IntentTemplate = {
  pattern: /^(.+)$/,
  confidence: 0.3,
  keywords: [],
  extract: (m: RegExpMatchArray) => ({
    what: m[1]!.trim(),
    why: m[1]!.trim(),
  }),
};

export function parseIntent(text: string, customTemplates?: IntentTemplate[]): Goal {
  const allTemplates = [...(customTemplates || []), ...builtinTemplates, fallbackTemplate];

  for (const tpl of allTemplates) {
    const match = text.match(tpl.pattern);
    if (match) {
      const partial = tpl.extract(match);
      return {
        what: partial.what || text,
        why: partial.why,
      };
    }
  }

  return { what: text, why: text };
}
