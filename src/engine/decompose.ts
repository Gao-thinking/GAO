import { existsSync, readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Goal, ModuleGraph, Module, Dependency, DecompositionPreset } from '../types.js';

const __dirname = dirname(fileURLToPath(import.meta.url));

interface PresetData {
  keywords: string[];
  modules: Module[];
  dependencies: Dependency[];
}

const BUILTIN_PRESETS: Record<string, PresetData> = {
  api: {
    keywords: ["api", "endpoint", "route", "rest", "graphql", "middleware"],
    modules: [
      { id: "handler", description: "request handler with input validation", acceptance: "handles valid and invalid inputs" },
      { id: "validator", description: "input schema validation", acceptance: "rejects malformed requests" },
      { id: "service", description: "business logic layer", acceptance: "processes request correctly" },
    ],
    dependencies: [
      { from: "handler", to: "validator" },
      { from: "handler", to: "service" },
    ],
  },
  auth: {
    keywords: ["auth", "jwt", "oauth", "login", "session", "token", "rbac"],
    modules: [
      { id: "authenticator", description: "verify credentials and issue token", acceptance: "rejects invalid credentials" },
      { id: "validator", description: "validate token on each request", acceptance: "rejects expired tokens" },
      { id: "authorizer", description: "check permissions / roles", acceptance: "enforces RBAC rules" },
    ],
    dependencies: [
      { from: "validator", to: "authenticator" },
      { from: "authorizer", to: "validator" },
    ],
  },
  data: {
    keywords: ["crud", "database", "cache", "queue", "migration", "storage"],
    modules: [
      { id: "repository", description: "data access layer", acceptance: "performs CRUD operations" },
      { id: "model", description: "data model / schema definition", acceptance: "validates required fields" },
      { id: "migration", description: "schema migration scripts", acceptance: "runs forward and rollback" },
    ],
    dependencies: [
      { from: "repository", to: "model" },
      { from: "migration", to: "model" },
    ],
  },
  infra: {
    keywords: ["cli", "config", "logger", "error"],
    modules: [
      { id: "core", description: "core implementation", acceptance: "works end-to-end" },
      { id: "config", description: "configuration loader", acceptance: "loads from env and file" },
    ],
    dependencies: [
      { from: "core", to: "config" },
    ],
  },
  test: {
    keywords: ["test", "testing", "coverage", "spec"],
    modules: [
      { id: "unit-tests", description: "unit tests for each module", acceptance: "covers all public functions" },
      { id: "integration-tests", description: "integration test suite", acceptance: "covers main flows" },
    ],
    dependencies: [
      { from: "integration-tests", to: "unit-tests" },
    ],
  },
  generic: {
    keywords: [],
    modules: [
      { id: "core", description: "main implementation", acceptance: "meets all requirements" },
    ],
    dependencies: [],
  },
};

function tryLoadPresetsFromDir(dir: string): Record<string, PresetData> {
  const result: Record<string, PresetData> = {};
  if (!existsSync(dir)) return result;
  for (const name of Object.keys(BUILTIN_PRESETS)) {
    const filePath = resolve(dir, `${name}.json`);
    if (existsSync(filePath)) {
      try {
        result[name] = JSON.parse(readFileSync(filePath, 'utf-8')) as PresetData;
      } catch { /* skip */ }
    }
  }
  return result;
}

function resolvePresets(cwd: string): Record<string, PresetData> {
  const user = tryLoadPresetsFromDir(resolve(cwd, '.gao', 'templates'));
  const pkg = tryLoadPresetsFromDir(resolve(__dirname, 'templates'));
  return { ...BUILTIN_PRESETS, ...pkg, ...user };
}

function toDecompositionPreset(name: string, data: PresetData): DecompositionPreset {
  return {
    keywords: data.keywords,
    goalMatch: (goal: Goal) => {
      const lower = `${goal.what} ${goal.why || ''}`.toLowerCase();
      return data.keywords.some((kw) => lower.includes(kw));
    },
    build: () => ({
      modules: data.modules.map((m) => ({ ...m })),
      dependencies: data.dependencies.map((d) => ({ ...d })),
      metadata: { generatedAt: new Date().toISOString(), templateUsed: name },
    }),
  };
}

function mergeGraphs(graphs: ModuleGraph[]): ModuleGraph {
  const seen = new Set<string>();
  const modules: Module[] = [];
  const dependencies: Dependency[] = [];

  for (const g of graphs) {
    for (const m of g.modules) {
      if (!seen.has(m.id)) {
        seen.add(m.id);
        modules.push(m);
      }
    }
    for (const d of g.dependencies) {
      if (!dependencies.some((x) => x.from === d.from && x.to === d.to)) {
        dependencies.push(d);
      }
    }
  }

  return {
    modules,
    dependencies,
    metadata: {
      generatedAt: new Date().toISOString(),
      templateUsed: graphs.length === 1 ? graphs[0]!.metadata.templateUsed : `merged:${graphs.map((g) => g.metadata.templateUsed).join('+')}`,
    },
  };
}

function scorePreset(preset: DecompositionPreset, goal: Goal): number {
  const lower = `${goal.what} ${goal.why || ''}`.toLowerCase();
  return preset.keywords.filter((kw) => lower.includes(kw)).length;
}

export function decompose(goal: Goal, customPresets?: DecompositionPreset[]): ModuleGraph {
  const cwd = process.cwd();
  const allData = resolvePresets(cwd);
  const presets: DecompositionPreset[] = [
    ...(customPresets || []),
    ...Object.entries(allData).map(([name, data]) => toDecompositionPreset(name, data)),
  ];

  const matched = presets
    .filter((p) => p.keywords.length > 0 && p.goalMatch(goal))
    .sort((a, b) => scorePreset(b, goal) - scorePreset(a, goal));

  if (matched.length === 0) {
    const generic = presets.find((p) => p.keywords.length === 0)!;
    return generic.build(goal);
  }

  if (matched.length === 1) {
    return matched[0]!.build(goal);
  }

  // Multiple matches → merge graphs (preset composition)
  const graphs = matched.map((p) => p.build(goal));
  return mergeGraphs(graphs);
}
