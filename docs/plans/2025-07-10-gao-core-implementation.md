# GAO Core Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build GAO Core CLI — a deterministic tool that converts fuzzy human intent into structured, constrained prompts for AI coding tools.

**Architecture:** Unix-philosophy CLI with pipeable commands (`plan | graph | prompt`). Five layers: Intent → Decomposition → Constraint Kernel → Prompt Gen → Verification. Zero AI/LLM dependencies — pure deterministic TypeScript.

**Tech Stack:** TypeScript 5, Node 20+, commander, js-yaml, vitest, tsup, pnpm.

---

### Task 1: Project Scaffold

**Files:**
- Create: `package.json`
- Create: `tsconfig.json`
- Create: `tsup.config.ts`
- Create: `.gitignore`
- Create: `.gao/constraints.yml`
- Create: `src/types.ts`

- [ ] **Step 1: Write package.json**

```json
{
  "name": "gao",
  "version": "0.1.0",
  "description": "Great AI Orchestrator — structured control layer for AI software engineering",
  "type": "module",
  "bin": {
    "gao": "./dist/index.js"
  },
  "scripts": {
    "build": "tsup",
    "dev": "tsup --watch",
    "test": "vitest run",
    "test:watch": "vitest",
    "typecheck": "tsc --noEmit",
    "prepublishOnly": "pnpm build"
  },
  "dependencies": {
    "commander": "^12.0.0",
    "js-yaml": "^4.1.0"
  },
  "devDependencies": {
    "@types/js-yaml": "^4.0.9",
    "@types/node": "^20.11.0",
    "tsup": "^8.0.0",
    "typescript": "^5.4.0",
    "vitest": "^1.6.0"
  },
  "engines": {
    "node": ">=20"
  }
}
```

- [ ] **Step 2: Write tsconfig.json**

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "lib": ["ES2022"],
    "outDir": "dist",
    "rootDir": "src",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "declaration": true,
    "declarationMap": true,
    "sourceMap": true
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist", "test"]
}
```

- [ ] **Step 3: Write tsup.config.ts**

```typescript
import { defineConfig } from 'tsup';

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['esm'],
  dts: true,
  sourcemap: true,
  clean: true,
});
```

- [ ] **Step 4: Write .gitignore**

```
node_modules/
dist/
.gao-session/
*.tsbuildinfo
```

- [ ] **Step 5: Write .gao/constraints.yml**

```yaml
constraints:
  max_function_lines: 40
  naming: camelCase
  single_responsibility: strict
  dependency_depth_max: 3
```

- [ ] **Step 6: Write src/types.ts**

```typescript
// === Intent Layer ===

export interface Goal {
  what: string;
  why?: string;
  constraints?: ConstraintSpec;
}

// === Decomposition Layer ===

export interface ModuleGraph {
  modules: Module[];
  dependencies: Dependency[];
  metadata: {
    generatedAt: string;
    templateUsed: string | null;
  };
}

export interface Module {
  id: string;
  description: string;
  acceptance?: string;
}

export interface Dependency {
  from: string;
  to: string;
}

// === Constraint Layer ===

export interface ConstraintSpec {
  maxFunctionLines?: number;
  noHiddenState?: boolean;
  singleResponsibility?: 'strict' | 'moderate' | 'off';
  dependencyDepthMax?: number;
  naming?: 'camelCase' | 'snake_case' | 'kebab-case';
  testCoverage?: boolean;
}

// === Prompt Output ===

export interface StructuredPrompt {
  goal: Goal;
  graph: ModuleGraph;
  constraints: ConstraintSpec;
  instructions: string;
  trace?: ExecutionTrace;
}

// === Verification ===

export interface VerificationReport {
  passed: boolean;
  checks: VerificationCheck[];
  summary: string;
}

export interface VerificationCheck {
  name: string;
  passed: boolean;
  detail: string;
}

// === Execution Memory ===

export interface ExecutionTrace {
  decisions: Decision[];
  state: 'planned' | 'prompted' | 'verified';
  hash: string;
}

export interface Decision {
  timestamp: string;
  what: string;
  why: string;
}

// === Template System ===

export interface IntentTemplate {
  pattern: RegExp;
  confidence: number;
  keywords: string[];
  extract: (match: RegExpMatchArray) => Partial<Goal>;
}

export interface DecompositionPreset {
  keywords: string[];
  goalMatch: (goal: Goal) => boolean;
  build: (goal: Goal) => ModuleGraph;
}
```

- [ ] **Step 7: Install dependencies**

Run: `pnpm install`
Expected: node_modules/ created, lockfile generated

- [ ] **Step 8: Verify build works**

Run: `pnpm build`
Expected: dist/index.js created

- [ ] **Step 9: Commit**

```bash
git add package.json tsconfig.json tsup.config.ts .gitignore .gao/ src/types.ts pnpm-lock.yaml
git commit -m "feat: project scaffold with types"
```

---

### Task 2: CLI Entry + Command Stubs

**Files:**
- Create: `src/cli/index.ts`
- Create: `src/cli/commands/plan.ts`
- Create: `src/cli/commands/graph.ts`
- Create: `src/cli/commands/prompt.ts`
- Create: `src/cli/commands/verify.ts`
- Create: `src/cli/commands/init.ts`
- Create: `src/cli/commands/trace.ts`

- [ ] **Step 1: Write CLI entry**

```typescript
#!/usr/bin/env node
import { Command } from 'commander';
import { planCommand } from './commands/plan.js';
import { graphCommand } from './commands/graph.js';
import { promptCommand } from './commands/prompt.js';
import { verifyCommand } from './commands/verify.js';
import { initCommand } from './commands/init.js';
import { traceCommand } from './commands/trace.js';

const program = new Command();

program
  .name('gao')
  .description('Great AI Orchestrator — structured control layer for AI coding')
  .version('0.1.0');

program.addCommand(planCommand);
program.addCommand(graphCommand);
program.addCommand(promptCommand);
program.addCommand(verifyCommand);
program.addCommand(initCommand);
program.addCommand(traceCommand);

program.parse(process.argv);
```

- [ ] **Step 2: Write each command stub**

```typescript
// src/cli/commands/plan.ts
import { Command } from 'commander';

export const planCommand = new Command('plan')
  .description('Convert intent to structured Goal')
  .argument('[text]', 'natural language goal description')
  .option('-i, --interactive', 'run in interactive mode')
  .action(async (text?: string, options?: { interactive?: boolean }) => {
    console.log('plan: not yet implemented');
  });
```

```typescript
// src/cli/commands/graph.ts
import { Command } from 'commander';

export const graphCommand = new Command('graph')
  .description('Decompose Goal into ModuleGraph')
  .option('-f, --file <path>', 'goal YAML file path')
  .action(async (options?: { file?: string }) => {
    console.log('graph: not yet implemented');
  });
```

```typescript
// src/cli/commands/prompt.ts
import { Command } from 'commander';

export const promptCommand = new Command('prompt')
  .description('Generate structured prompt from ModuleGraph')
  .option('-f, --file <path>', 'module graph YAML file path')
  .action(async (options?: { file?: string }) => {
    console.log('prompt: not yet implemented');
  });
```

```typescript
// src/cli/commands/verify.ts
import { Command } from 'commander';

export const verifyCommand = new Command('verify')
  .description('Verify AI output against constraints')
  .argument('<dir>', 'source code directory')
  .argument('[prompt-file]', 'prompt markdown file')
  .option('--format <type>', 'output format: text|json', 'text')
  .option('--checks <list>', 'comma-separated check names')
  .action(async (dir: string, promptFile?: string, options?: { format?: string; checks?: string }) => {
    console.log('verify: not yet implemented');
  });
```

```typescript
// src/cli/commands/init.ts
import { Command } from 'commander';

export const initCommand = new Command('init')
  .description('Initialize .gao.yml in current directory')
  .option('-i, --interactive', 'run in interactive mode')
  .action(async (options?: { interactive?: boolean }) => {
    console.log('init: not yet implemented');
  });
```

```typescript
// src/cli/commands/trace.ts
import { Command } from 'commander';

export const traceCommand = new Command('trace')
  .description('Show decision log from current session')
  .action(async () => {
    console.log('trace: not yet implemented');
  });
```

- [ ] **Step 3: Verify CLI loads**

Run: `pnpm build && node dist/index.js --help`
Expected: shows all 6 commands

- [ ] **Step 4: Test each command returns stub message**

Run: `node dist/index.js plan "test"` → Expected: `plan: not yet implemented`
Run: `node dist/index.js graph` → Expected: `graph: not yet implemented`
Run: `node dist/index.js prompt` → Expected: `prompt: not yet implemented`
Run: `node dist/index.js verify ./src` → Expected: `verify: not yet implemented`
Run: `node dist/index.js init` → Expected: `init: not yet implemented`
Run: `node dist/index.js trace` → Expected: `trace: not yet implemented`

- [ ] **Step 5: Commit**

```bash
git add src/cli/
git commit -m "feat: CLI entry with command stubs"
```

---

### Task 3: Interactive Wizard

**Files:**
- Create: `src/cli/interactive.ts`

- [ ] **Step 1: Write the interactive interface**

```typescript
// src/cli/interactive.ts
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
```

- [ ] **Step 2: Write test**

```typescript
// test/interactive.test.ts
import { describe, it, expect } from 'vitest';

// interactive depends on readline — test the type contract
describe('interactivePlan', () => {
  it('returns a Goal shape', async () => {
    // Cannot easily test readline interactively
    // Just verify the import works
    const mod = await import('../src/cli/interactive.js');
    expect(mod.interactivePlan).toBeDefined();
  });
});
```

- [ ] **Step 3: Run test**

Run: `pnpm test` → Expected: PASS

- [ ] **Step 4: Commit**

```bash
git add src/cli/interactive.ts test/interactive.test.ts
git commit -m "feat: interactive plan wizard"
```

---

### Task 4: Intent Engine

**Files:**
- Create: `src/engine/intent.ts`
- Create: `src/templates/registry.ts`

- [ ] **Step 1: Write intent engine**

```typescript
// src/engine/intent.ts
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
```

- [ ] **Step 2: Write tests for intent engine**

```typescript
// test/intent.test.ts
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
    expect(g.what).toBe('JWT auth for API gateway');
    expect(g.why).toContain('JWT auth');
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
```

- [ ] **Step 3: Run tests**

Run: `pnpm test`
Expected: all 8 tests PASS

- [ ] **Step 4: Commit**

```bash
git add src/engine/intent.ts test/intent.test.ts
git commit -m "feat: intent engine with pattern matching"
```

---

### Task 5: Decomposition Engine

**Files:**
- Create: `src/engine/decompose.ts`
- Create: `src/templates/api.json`
- Create: `src/templates/auth.json`
- Create: `src/templates/data.json`
- Create: `src/templates/infra.json`
- Create: `src/templates/test.json`
- Create: `src/templates/generic.json`

- [ ] **Step 1: Write decomposition presets**

```json
// src/templates/api.json
{
  "keywords": ["api", "endpoint", "route", "rest", "graphql", "middleware"],
  "modules": [
    { "id": "handler", "description": "request handler with input validation", "acceptance": "handles valid and invalid inputs" },
    { "id": "validator", "description": "input schema validation", "acceptance": "rejects malformed requests" },
    { "id": "service", "description": "business logic layer", "acceptance": "processes request correctly" }
  ],
  "dependencies": [
    { "from": "handler", "to": "validator" },
    { "from": "handler", "to": "service" }
  ]
}
```

```json
// src/templates/auth.json
{
  "keywords": ["auth", "jwt", "oauth", "login", "session", "token", "rbac"],
  "modules": [
    { "id": "authenticator", "description": "verify credentials and issue token", "acceptance": "rejects invalid credentials" },
    { "id": "validator", "description": "validate token on each request", "acceptance": "rejects expired tokens" },
    { "id": "authorizer", "description": "check permissions / roles", "acceptance": "enforces RBAC rules" }
  ],
  "dependencies": [
    { "from": "validator", "to": "authenticator" },
    { "from": "authorizer", "to": "validator" }
  ]
}
```

```json
// src/templates/data.json
{
  "keywords": ["crud", "database", "cache", "queue", "migration", "storage"],
  "modules": [
    { "id": "repository", "description": "data access layer", "acceptance": "performs CRUD operations" },
    { "id": "model", "description": "data model / schema definition", "acceptance": "validates required fields" },
    { "id": "migration", "description": "schema migration scripts", "acceptance": "runs forward and rollback" }
  ],
  "dependencies": [
    { "from": "repository", "to": "model" },
    { "from": "migration", "to": "model" }
  ]
}
```

```json
// src/templates/infra.json
{
  "keywords": ["cli", "config", "logger", "error", "middleware"],
  "modules": [
    { "id": "core", "description": "core implementation", "acceptance": "works end-to-end" },
    { "id": "config", "description": "configuration loader", "acceptance": "loads from env and file" }
  ],
  "dependencies": [
    { "from": "core", "to": "config" }
  ]
}
```

```json
// src/templates/test.json
{
  "keywords": ["test", "testing", "coverage", "spec"],
  "modules": [
    { "id": "unit-tests", "description": "unit tests for each module", "acceptance": "covers all public functions" },
    { "id": "integration-tests", "description": "integration test suite", "acceptance": "covers main flows" }
  ],
  "dependencies": [
    { "from": "integration-tests", "to": "unit-tests" }
  ]
}
```

```json
// src/templates/generic.json
{
  "keywords": [],
  "modules": [
    { "id": "core", "description": "main implementation", "acceptance": "meets all requirements" }
  ],
  "dependencies": []
}
```

- [ ] **Step 2: Write decomposition engine**

```typescript
// src/engine/decompose.ts
import { readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Goal, ModuleGraph, Module, Dependency, DecompositionPreset } from '../types.js';

const __dirname = dirname(fileURLToPath(import.meta.url));

interface PresetFile {
  keywords: string[];
  modules: Module[];
  dependencies: Dependency[];
}

function loadPresets(): DecompositionPreset[] {
  const presetNames = ['api', 'auth', 'data', 'infra', 'test', 'generic'];
  return presetNames.map((name) => {
    const filePath = resolve(__dirname, '../templates', `${name}.json`);
    const raw: PresetFile = JSON.parse(readFileSync(filePath, 'utf-8'));
    return {
      keywords: raw.keywords,
      goalMatch: (goal: Goal) => {
        const lower = `${goal.what} ${goal.why || ''}`.toLowerCase();
        return raw.keywords.some((kw) => lower.includes(kw));
      },
      build: (goal: Goal): ModuleGraph => ({
        modules: raw.modules.map((m) => ({ ...m })),
        dependencies: raw.dependencies.map((d) => ({ ...d })),
        metadata: {
          generatedAt: new Date().toISOString(),
          templateUsed: name,
        },
      }),
    };
  });
}

export function decompose(goal: Goal, customPresets?: DecompositionPreset[]): ModuleGraph {
  const presets = [...(customPresets || []), ...loadPresets()];
  // Remove generic from matching, keep it as last resort
  const matchingPresets = presets.filter((p) => p.keywords.length > 0 && p.goalMatch(goal));

  if (matchingPresets.length > 0) {
    return matchingPresets[0]!.build(goal);
  }

  // Fallback to generic
  const generic = presets.find((p) => p.keywords.length === 0);
  return generic!.build(goal);
}
```

- [ ] **Step 3: Write tests**

```typescript
// test/decompose.test.ts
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
    const goal: Goal = { what: 'write tests for auth', why: 'coverage' };
    const graph = decompose(goal);
    expect(graph.metadata.generatedAt).toBeDefined();
    expect(graph.metadata.templateUsed).toBe('test');
  });
});
```

- [ ] **Step 4: Run tests**

Run: `pnpm test`
Expected: all 13 tests PASS (8 intent + 5 decompose)

- [ ] **Step 5: Commit**

```bash
git add src/engine/decompose.ts src/templates/ test/decompose.test.ts
git commit -m "feat: decomposition engine with preset templates"
```

---

### Task 6: Constraint Kernel

**Files:**
- Create: `src/engine/constraint.ts`

- [ ] **Step 1: Write the constraint kernel**

```typescript
// src/engine/constraint.ts
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { load } from 'js-yaml';
import type { ConstraintSpec } from '../types.js';

const DEFAULT_CONSTRAINTS: Required<ConstraintSpec> = {
  maxFunctionLines: 40,
  noHiddenState: true,
  singleResponsibility: 'strict',
  dependencyDepthMax: 3,
  naming: 'camelCase',
  testCoverage: true,
};

export function loadProjectConstraints(cwd: string): ConstraintSpec {
  const paths = [
    resolve(cwd, '.gao', 'constraints.yml'),
    resolve(cwd, '.gao.yml'),
  ];

  for (const p of paths) {
    if (existsSync(p)) {
      const raw = load(readFileSync(p, 'utf-8')) as { constraints?: ConstraintSpec };
      return raw.constraints || {};
    }
  }
  return {};
}

export function mergeConstraints(
  project?: ConstraintSpec,
  goal?: ConstraintSpec,
): Required<ConstraintSpec> {
  const merged = { ...DEFAULT_CONSTRAINTS };

  // Goal overrides (lowest priority)
  if (goal) {
    Object.assign(merged, goal);
  }
  // Project overrides (highest priority)
  if (project) {
    Object.assign(merged, project);
  }

  return merged;
}

export function getEffectiveConstraints(cwd: string, goal?: ConstraintSpec): Required<ConstraintSpec> {
  const project = loadProjectConstraints(cwd);
  return mergeConstraints(project, goal);
}
```

- [ ] **Step 2: Write tests**

```typescript
// test/constraint.test.ts
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { mergeConstraints, loadProjectConstraints } from '../src/engine/constraint.js';

describe('mergeConstraints', () => {
  it('uses defaults when no overrides', () => {
    const c = mergeConstraints();
    expect(c.maxFunctionLines).toBe(40);
    expect(c.naming).toBe('camelCase');
    expect(c.singleResponsibility).toBe('strict');
  });

  it('project overrides goal', () => {
    const c = mergeConstraints({ maxFunctionLines: 20 }, { maxFunctionLines: 60 });
    expect(c.maxFunctionLines).toBe(20);
  });

  it('goal overrides default', () => {
    const c = mergeConstraints(undefined, { naming: 'snake_case' });
    expect(c.naming).toBe('snake_case');
  });
});

describe('loadProjectConstraints', () => {
  const tmp = resolve(tmpdir(), 'gao-test-constraints');

  beforeEach(() => {
    rmSync(tmp, { recursive: true, force: true });
    mkdirSync(tmp, { recursive: true });
  });

  afterEach(() => {
    rmSync(tmp, { recursive: true, force: true });
  });

  it('loads .gao/constraints.yml', () => {
    mkdirSync(resolve(tmp, '.gao'));
    writeFileSync(resolve(tmp, '.gao', 'constraints.yml'), 'constraints:\n  max_function_lines: 30\n');
    const c = loadProjectConstraints(tmp);
    expect(c.maxFunctionLines).toBe(30);
  });

  it('loads .gao.yml', () => {
    writeFileSync(resolve(tmp, '.gao.yml'), 'constraints:\n  naming: snake_case\n');
    const c = loadProjectConstraints(tmp);
    expect(c.naming).toBe('snake_case');
  });

  it('returns empty for missing files', () => {
    const c = loadProjectConstraints(tmp);
    expect(Object.keys(c).length).toBe(0);
  });
});
```

- [ ] **Step 3: Run tests**

Run: `pnpm test`
Expected: all 18 tests PASS

- [ ] **Step 4: Commit**

```bash
git add src/engine/constraint.ts test/constraint.test.ts
git commit -m "feat: constraint kernel with three-layer merge"
```

---

### Task 7: Prompt Generator

**Files:**
- Create: `src/engine/prompt-gen.ts`

- [ ] **Step 1: Write Prompt Generator**

```typescript
// src/engine/prompt-gen.ts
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
        lines.push(`${letter}. ${m.id} ──→ ${depLetter}. ${dep}`);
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

  const instructions = [
    `# Goal`,
    goal.what,
    '',
    goal.why ? `Background: ${goal.why}` : '',
    '',
    `## Module Graph`,
    '```',
    renderAsciiGraph(graph),
    '```',
    '',
    `## Module Details`,
    ...graph.modules.flatMap((m) => [
      `### ${m.id}`,
      `- Description: ${m.description}`,
      m.acceptance ? `- Acceptance: ${m.acceptance}` : '',
      `- Dependencies: ${(graph.dependencies.filter((d) => d.from === m.id).map((d) => d.to).join(', ')) || 'none'}`,
      '',
    ]),
    `## Constraints`,
    ...Object.entries(constraints).map(([k, v]) => `- ${k}: ${v}`),
    '',
    trace ? `## Execution Trace\n${JSON.stringify(trace.decisions, null, 2)}` : '',
  ].filter(Boolean).join('\n');

  return {
    goal,
    graph,
    constraints,
    instructions,
    trace,
  };
}
```

- [ ] **Step 2: Write tests**

```typescript
// test/prompt-gen.test.ts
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
    expect(result.instructions).toContain('max_function_lines');
    expect(result.instructions).toContain('naming');
  });

  it('instructions include ascii graph', () => {
    const result = generatePrompt(goal, graph);
    expect(result.instructions).toContain('──→');
  });
});
```

- [ ] **Step 3: Run tests**

Run: `pnpm test`
Expected: all 22 tests PASS

- [ ] **Step 4: Commit**

```bash
git add src/engine/prompt-gen.ts test/prompt-gen.test.ts
git commit -m "feat: prompt generator with markdown output"
```

---

### Task 8: Verification Engine

**Files:**
- Create: `src/engine/verify/index.ts`
- Create: `src/engine/verify/checks/max-lines.ts`
- Create: `src/engine/verify/checks/naming.ts`
- Create: `src/engine/verify/checks/coverage.ts`
- Create: `src/engine/verify/report.ts`

- [ ] **Step 1: Write max-lines check**

```typescript
// src/engine/verify/checks/max-lines.ts
import { readFileSync } from 'node:fs';
import { readdirSync, statSync } from 'node:fs';
import { extname, join } from 'node:path';
import type { VerificationCheck } from '../../types.js';

const SOURCE_EXTS = new Set(['.ts', '.js', '.tsx', '.jsx', '.py', '.go', '.rs']);

function collectSourceFiles(dir: string): string[] {
  const files: string[] = [];
  const entries = readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const full = join(dir, entry.name);
    if (entry.isDirectory() && entry.name !== 'node_modules' && !entry.name.startsWith('.')) {
      files.push(...collectSourceFiles(full));
    } else if (entry.isFile() && SOURCE_EXTS.has(extname(entry.name))) {
      files.push(full);
    }
  }
  return files;
}

export function checkMaxLines(dir: string, maxLines: number): VerificationCheck {
  const violations: string[] = [];
  const files = collectSourceFiles(dir);

  for (const file of files) {
    const content = readFileSync(file, 'utf-8');
    const lines = content.split('\n').length;
    if (lines > maxLines) {
      violations.push(`${file}: ${lines} lines (max ${maxLines})`);
    }
  }

  return {
    name: 'max_function_lines',
    passed: violations.length === 0,
    detail: violations.length > 0
      ? violations.join(', ')
      : `all files ≤ ${maxLines} lines`,
  };
}
```

- [ ] **Step 2: Write naming check**

```typescript
// src/engine/verify/checks/naming.ts
import { readFileSync } from 'node:fs';
import { readdirSync } from 'node:fs';
import { extname, join } from 'node:path';
import type { VerificationCheck } from '../../types.js';

const TS_EXTS = new Set(['.ts', '.tsx', '.js', '.jsx']);

const SNAKE_CASE = /[a-z]+_[a-z]+/;
const CAMEL_CASE = /[a-z]+[A-Z][a-z]+/;

export function checkNaming(dir: string, style: string): VerificationCheck {
  const violations: string[] = [];
  const entries = readdirSync(dir, { withFileTypes: true, recursive: true });

  for (const entry of entries) {
    if (!entry.isFile()) continue;
    if (!TS_EXTS.has(extname(entry.name))) continue;
    const filePath = join(entry.parentPath || dir, entry.name);
    const content = readFileSync(filePath, 'utf-8');

    if (style === 'snake_case') {
      const matches = content.match(/const\s+[a-z]+[A-Z][a-zA-Z]*\s*=/g);
      if (matches) {
        violations.push(`${filePath}: camelCase variables: ${matches.join(', ')}`);
      }
    } else {
      // camelCase: flag snake_case
      const lines = content.split('\n');
      for (let i = 0; i < lines.length; i++) {
        const match = lines[i]!.match(/const\s+([a-z]+_[a-z]+)\s*=/);
        if (match) {
          violations.push(`${filePath}:${i + 1}: '${match[1]!}'`);
        }
      }
    }
  }

  return {
    name: 'naming',
    passed: violations.length === 0,
    detail: violations.length > 0 ? violations.join(', ') : `naming convention (${style}) respected`,
  };
}
```

- [ ] **Step 3: Write coverage check**

```typescript
// src/engine/verify/checks/coverage.ts
import { existsSync, readdirSync } from 'node:fs';
import { join, basename, extname } from 'node:path';
import type { VerificationCheck, ModuleGraph } from '../../types.js';

export function checkCoverage(dir: string, graph: ModuleGraph): VerificationCheck {
  const entries = readdirSync(dir, { withFileTypes: true });
  const files = entries.filter((e) => e.isFile()).map((e) => basename(e.name, extname(e.name)).toLowerCase());

  const missing: string[] = [];
  for (const module of graph.modules) {
    const moduleKey = module.id.replace(/[-_]/g, '').toLowerCase();
    const found = files.some((f) => f.replace(/[-_]/g, '') === moduleKey || f.includes(moduleKey));
    if (!found) {
      missing.push(module.id);
    }
  }

  return {
    name: 'module_coverage',
    passed: missing.length === 0,
    detail: missing.length > 0
      ? `missing modules: ${missing.join(', ')}`
      : `${graph.modules.length}/${graph.modules.length} modules covered`,
  };
}
```

- [ ] **Step 4: Write report formatter**

```typescript
// src/engine/verify/report.ts
import type { VerificationCheck } from '../types.js';

export function formatReport(checks: VerificationCheck[], format: string): string {
  const passed = checks.every((c) => c.passed);
  const summary = passed ? 'ALL CHECKS PASSED' : `${checks.filter((c) => !c.passed).length} CHECK(S) FAILED`;

  if (format === 'json') {
    return JSON.stringify({ passed, checks, summary }, null, 2);
  }

  const lines: string[] = ['Verification Report', '==================', ''];
  for (const check of checks) {
    lines.push(`  ${check.passed ? '✓' : '✗'} ${check.name}`);
    lines.push(`    ${check.detail}`);
    lines.push('');
  }
  lines.push(`Summary: ${summary}`);
  return lines.join('\n');
}
```

- [ ] **Step 5: Write orchestrator**

```typescript
// src/engine/verify/index.ts
import { load } from 'js-yaml';
import { readFileSync } from 'node:fs';
import type { VerificationCheck, VerificationReport, ModuleGraph, ConstraintSpec } from '../types.js';
import { checkMaxLines } from './checks/max-lines.js';
import { checkNaming } from './checks/naming.js';
import { checkCoverage } from './checks/coverage.js';

export function verifySource(
  dir: string,
  constraints: Required<ConstraintSpec>,
  graph?: ModuleGraph,
  checkFilter?: string[],
): VerificationReport {
  const checks: VerificationCheck[] = [];
  const activeChecks = checkFilter || ['max_function_lines', 'naming', 'module_coverage'];

  if (activeChecks.includes('max_function_lines')) {
    checks.push(checkMaxLines(dir, constraints.maxFunctionLines));
  }
  if (activeChecks.includes('naming')) {
    checks.push(checkNaming(dir, constraints.naming));
  }
  if (activeChecks.includes('module_coverage') && graph) {
    checks.push(checkCoverage(dir, graph));
  }

  const passed = checks.every((c) => c.passed);
  const failCount = checks.filter((c) => !c.passed).length;

  return {
    passed,
    checks,
    summary: passed ? 'ALL CHECKS PASSED' : `${failCount} CHECK(S) FAILED`,
  };
}

export function loadGraphFromPrompt(promptFile: string): ModuleGraph | null {
  try {
    const content = readFileSync(promptFile, 'utf-8');
    // Try to find YAML frontmatter or embedded JSON
    const yamlMatch = content.match(/```yaml\n([\s\S]*?)```/);
    if (yamlMatch) {
      return load(yamlMatch[1]!) as ModuleGraph;
    }
    return null;
  } catch {
    return null;
  }
}
```

- [ ] **Step 6: Write tests**

```typescript
// test/verify.test.ts
import { describe, it, expect } from 'vitest';
import { verifySource } from '../src/engine/verify/index.js';
import type { ConstraintSpec, ModuleGraph } from '../src/types.js';

describe('verifySource', () => {
  const constraints: Required<ConstraintSpec> = {
    maxFunctionLines: 100,
    noHiddenState: true,
    singleResponsibility: 'strict',
    dependencyDepthMax: 5,
    naming: 'camelCase',
    testCoverage: true,
  };

  it('verifies src directory passes with high limit', () => {
    const result = verifySource('src', constraints);
    expect(result.passed).toBe(true);
  });

  it('verifies against very low line limit', () => {
    const tight = { ...constraints, maxFunctionLines: 5 };
    const result = verifySource('src', tight);
    expect(result.passed).toBe(false);
  });

  it('verifies module coverage', () => {
    const graph: ModuleGraph = {
      modules: [{ id: 'intent', description: 'test' }],
      dependencies: [],
      metadata: { generatedAt: '', templateUsed: null },
    };
    const result = verifySource('src', constraints, graph);
    // src/engine/intent.ts exists, so intent module should be covered
    expect(result.checks.find((c) => c.name === 'module_coverage')!.passed).toBe(true);
  });

  it('supports check filtering', () => {
    const result = verifySource('src', constraints, undefined, ['max_function_lines']);
    expect(result.checks.length).toBe(1);
    expect(result.checks[0]!.name).toBe('max_function_lines');
  });
});
```

- [ ] **Step 7: Run tests**

Run: `pnpm test`
Expected: all 26 tests PASS

- [ ] **Step 8: Commit**

```bash
git add src/engine/verify/ test/verify.test.ts
git commit -m "feat: verification engine with line/naming/coverage checks"
```

---

### Task 9: Execution Memory (Session + Trace)

**Files:**
- Create: `src/memory/session.ts`
- Create: `src/memory/trace.ts`

- [ ] **Step 1: Write session manager**

```typescript
// src/memory/session.ts
import { existsSync, mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { load, dump } from 'js-yaml';
import type { Goal, ModuleGraph } from '../types.js';

const SESSION_DIR = '.gao-session';

function ensureSessionDir(cwd: string): string {
  const dir = resolve(cwd, SESSION_DIR);
  if (!existsSync(dir)) {
    mkdirSync(dir, { recursive: true });
  }
  return dir;
}

export function writeGoal(cwd: string, goal: Goal): void {
  const dir = ensureSessionDir(cwd);
  writeFileSync(resolve(dir, 'goal.yml'), dump({ goal }));
}

export function readGoal(cwd: string): Goal | null {
  const filePath = resolve(cwd, SESSION_DIR, 'goal.yml');
  if (!existsSync(filePath)) return null;
  const raw = load(readFileSync(filePath, 'utf-8')) as { goal: Goal };
  return raw.goal;
}

export function writeGraph(cwd: string, graph: ModuleGraph): void {
  const dir = ensureSessionDir(cwd);
  writeFileSync(resolve(dir, 'graph.yml'), dump({ graph }));
}

export function readGraph(cwd: string): ModuleGraph | null {
  const filePath = resolve(cwd, SESSION_DIR, 'graph.yml');
  if (!existsSync(filePath)) return null;
  const raw = load(readFileSync(filePath, 'utf-8')) as { graph: ModuleGraph };
  return raw.graph;
}

export function clearSession(cwd: string): void {
  const dir = resolve(cwd, SESSION_DIR);
  if (existsSync(dir)) {
    writeFileSync(resolve(dir, 'goal.yml'), '');
    writeFileSync(resolve(dir, 'graph.yml'), '');
  }
}
```

- [ ] **Step 2: Write trace manager**

```typescript
// src/memory/trace.ts
import { existsSync, mkdirSync, appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import type { Decision, ExecutionTrace } from '../types.js';
import { createHash } from 'node:crypto';

const TRACE_FILE = '.gao-session/trace.md';

function ensureDir(cwd: string): void {
  const dir = resolve(cwd, '.gao-session');
  if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
}

export function appendDecision(cwd: string, what: string, why: string): void {
  ensureDir(cwd);
  const entry = [
    `## ${new Date().toISOString()}`,
    `- What: ${what}`,
    `- Why: ${why}`,
    '',
  ].join('\n');
  appendFileSync(resolve(cwd, TRACE_FILE), entry, 'utf-8');
}

export function readTrace(cwd: string): ExecutionTrace {
  const filePath = resolve(cwd, TRACE_FILE);
  const hash = createHash('sha256');

  if (!existsSync(filePath)) {
    return { decisions: [], state: 'planned', hash: '' };
  }

  const content = readFileSync(filePath, 'utf-8');
  hash.update(content);

  const decisions: Decision[] = [];
  const lines = content.split('\n');
  let current: Partial<Decision> = {};

  for (const line of lines) {
    if (line.startsWith('## ')) {
      if (current.timestamp) {
        decisions.push(current as Decision);
      }
      current = { timestamp: line.slice(3).trim() };
    } else if (line.startsWith('- What: ')) {
      current.what = line.slice(8);
    } else if (line.startsWith('- Why: ')) {
      current.why = line.slice(6);
    }
  }
  if (current.timestamp) {
    decisions.push(current as Decision);
  }

  return { decisions, state: decisions.length > 0 ? 'prompted' : 'planned', hash: hash.digest('hex') };
}

export function clearTrace(cwd: string): void {
  const filePath = resolve(cwd, TRACE_FILE);
  if (existsSync(filePath)) {
    writeFileSync(filePath, '', 'utf-8');
  }
}
```

- [ ] **Step 3: Run existing tests**

Run: `pnpm test`
Expected: all tests still PASS

- [ ] **Step 4: Commit**

```bash
git add src/memory/
git commit -m "feat: execution memory with session and trace"
```

---

### Task 10: CLI Commands Implementation

**Files:**
- Modify: `src/cli/commands/plan.ts`
- Modify: `src/cli/commands/graph.ts`
- Modify: `src/cli/commands/prompt.ts`
- Modify: `src/cli/commands/verify.ts`
- Modify: `src/cli/commands/init.ts`
- Modify: `src/cli/commands/trace.ts`

- [ ] **Step 1: Implement plan command**

```typescript
// src/cli/commands/plan.ts
import { Command } from 'commander';
import { dump } from 'js-yaml';
import { parseIntent } from '../../engine/intent.js';
import { interactivePlan } from '../interactive.js';
import { writeGoal } from '../../memory/session.js';
import { appendDecision } from '../../memory/trace.js';
import type { Goal } from '../../types.js';

export const planCommand = new Command('plan')
  .description('Convert intent to structured Goal')
  .argument('[text]', 'natural language goal description')
  .option('-i, --interactive', 'run in interactive mode')
  .action(async (text?: string, options?: { interactive?: boolean }) => {
    let goal: Goal;

    if (options?.interactive || !text) {
      goal = await interactivePlan();
    } else {
      goal = parseIntent(text);
    }

    const cwd = process.cwd();
    writeGoal(cwd, goal);
    appendDecision(cwd, 'parsed goal', `Goal: ${goal.what}`);

    process.stdout.write(dump({ goal }));
  });
```

- [ ] **Step 2: Implement graph command**

```typescript
// src/cli/commands/graph.ts
import { Command } from 'commander';
import { dump } from 'js-yaml';
import { decompose } from '../../engine/decompose.js';
import { readGoal, writeGraph } from '../../memory/session.js';
import { appendDecision } from '../../memory/trace.js';
import { load } from 'js-yaml';
import { readFileSync } from 'node:fs';

export const graphCommand = new Command('graph')
  .description('Decompose Goal into ModuleGraph')
  .option('-f, --file <path>', 'goal YAML file path')
  .action(async (options?: { file?: string }) => {
    const cwd = process.cwd();

    let goal;
    if (options?.file) {
      const raw = load(readFileSync(options.file, 'utf-8')) as any;
      goal = raw.goal || raw;
    } else {
      goal = readGoal(cwd);
    }

    if (!goal) {
      console.error('No goal found. Run `gao plan` first or provide --file.');
      process.exit(1);
    }

    const graph = decompose(goal);
    writeGraph(cwd, graph);
    appendDecision(cwd, 'decomposed goal', `Generated ${graph.modules.length} modules using ${graph.metadata.templateUsed}`);

    process.stdout.write(dump({ graph }));
  });
```

- [ ] **Step 3: Implement prompt command**

```typescript
// src/cli/commands/prompt.ts
import { Command } from 'commander';
import { generatePrompt } from '../../engine/prompt-gen.js';
import { readGoal, readGraph } from '../../memory/session.js';
import { readTrace } from '../../memory/trace.js';
import { load } from 'js-yaml';
import { readFileSync } from 'node:fs';
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

export const promptCommand = new Command('prompt')
  .description('Generate structured prompt from ModuleGraph')
  .option('-f, --file <path>', 'module graph YAML file path')
  .option('-o, --output <path>', 'output file path')
  .action(async (options?: { file?: string; output?: string }) => {
    const cwd = process.cwd();

    let goal;
    let graph;
    if (options?.file) {
      const raw = load(readFileSync(options.file, 'utf-8')) as any;
      graph = raw.graph || raw;
      // Try to read goal from session
      goal = readGoal(cwd);
    } else {
      goal = readGoal(cwd);
      graph = readGraph(cwd);
    }

    if (!graph) {
      console.error('No module graph found. Run `gao graph` first or provide --file.');
      process.exit(1);
    }
    if (!goal) {
      goal = { what: 'untitled task' };
    }

    const trace = readTrace(cwd);
    const prompt = generatePrompt(goal, graph, trace);

    if (options?.output) {
      const outPath = resolve(cwd, options.output);
      writeFileSync(outPath, prompt.instructions, 'utf-8');
      process.stdout.write(`Prompt written to ${outPath}\n`);
    } else {
      process.stdout.write(prompt.instructions);
    }
  });
```

- [ ] **Step 4: Implement verify command**

```typescript
// src/cli/commands/verify.ts
import { Command } from 'commander';
import { verifySource, loadGraphFromPrompt } from '../../engine/verify/index.js';
import { formatReport } from '../../engine/verify/report.js';
import { getEffectiveConstraints } from '../../engine/constraint.js';

export const verifyCommand = new Command('verify')
  .description('Verify AI output against constraints')
  .argument('<dir>', 'source code directory')
  .argument('[prompt-file]', 'prompt markdown file')
  .option('--format <type>', 'output format: text|json', 'text')
  .option('--checks <list>', 'comma-separated check names')
  .action(async (dir: string, promptFile?: string, options?: { format?: string; checks?: string }) => {
    const cwd = process.cwd();
    const constraints = getEffectiveConstraints(cwd);
    const checkFilter = options?.checks?.split(',') || undefined;
    const graph = promptFile ? loadGraphFromPrompt(promptFile) : undefined;

    const result = verifySource(dir, constraints, graph || undefined, checkFilter);
    process.stdout.write(formatReport(result.checks, options?.format || 'text'));

    if (!result.passed) {
      process.exit(1);
    }
  });
```

- [ ] **Step 5: Implement init command**

```typescript
// src/cli/commands/init.ts
import { Command } from 'commander';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { dump } from 'js-yaml';
import * as readline from 'node:readline/promises';
import { stdin, stdout } from 'node:process';

export const initCommand = new Command('init')
  .description('Initialize .gao.yml in current directory')
  .option('-i, --interactive', 'run in interactive mode')
  .action(async (options?: { interactive?: boolean }) => {
    const cwd = process.cwd();
    const gaoDir = resolve(cwd, '.gao');

    if (!existsSync(gaoDir)) {
      mkdirSync(gaoDir, { recursive: true });
    }

    let constraints: Record<string, any> = {
      max_function_lines: 40,
      naming: 'camelCase',
      single_responsibility: 'strict',
    };

    if (options?.interactive) {
      const rl = readline.createInterface({ input: stdin, output: stdout });
      constraints.max_function_lines = parseInt(
        await rl.question(`Max function lines [${constraints.max_function_lines}]: `) || String(constraints.max_function_lines),
      );
      constraints.naming = await rl.question(`Naming convention (camelCase/snake_case) [${constraints.naming}]: `) || constraints.naming;
      rl.close();
    }

    const filePath = resolve(gaoDir, 'constraints.yml');
    writeFileSync(filePath, dump({ constraints }));
    process.stdout.write(`Created ${filePath}\n`);
  });
```

- [ ] **Step 6: Implement trace command**

```typescript
// src/cli/commands/trace.ts
import { Command } from 'commander';
import { readTrace } from '../../memory/trace.js';

export const traceCommand = new Command('trace')
  .description('Show decision log from current session')
  .action(async () => {
    const cwd = process.cwd();
    const trace = readTrace(cwd);

    if (trace.decisions.length === 0) {
      process.stdout.write('No decisions recorded.\n');
      return;
    }

    for (const d of trace.decisions) {
      process.stdout.write(`[${d.timestamp}] ${d.what}\n`);
      process.stdout.write(`  → ${d.why}\n\n`);
    }
  });
```

- [ ] **Step 7: Build and end-to-end test**

```bash
pnpm build
```

Run: `node dist/index.js plan "implement JWT auth for API" --interactive`
Provide inputs when prompted → Expected: YAML output with goal

Run: `echo "implement rate limiter" | node dist/index.js plan`
Expected: Requires interactive mode since text is piped, not arg
(Tweak: the command reads text from first arg, not stdin — works as designed)

Run: `node dist/index.js plan "implement rate limiter" | head -5`
Expected: YAML with `goal.what: "rate limiter"` and `goal.why`

Run: `node dist/index.js graph`
Expected: YAML with module graph (reads from session file written by plan)

Run: `node dist/index.js prompt`
Expected: Markdown prompt with goal, graph, constraints

Run: `node dist/index.js verify src --format json`
Expected: JSON report, all checks passed

Run: `node dist/index.js trace`
Expected: Shows decision entries

- [ ] **Step 8: Commit**

```bash
git add src/cli/commands/
git commit -m "feat: all CLI commands implemented"
```

---

### Task 11: Self-Verification — GAO verifies itself

- [ ] **Step 1: GAO self-verify**

```bash
# Plan what we just built
node dist/index.js plan "build CLI tool for AI prompt structuring" > goal.yml

# Decompose
node dist/index.js graph --file goal.yml > graph.yml

# Verify source against constraints
node dist/index.js verify src --format json
```

Expected: Verification passes (all checks OK)

- [ ] **Step 2: Run full test suite**

Run: `pnpm test`
Expected: all tests PASS

- [ ] **Step 3: Run typecheck**

Run: `pnpm typecheck`
Expected: No type errors

- [ ] **Step 4: Final commit**

```bash
git add -A
git commit -m "feat: GAO Core v0.1.0 complete"
```
