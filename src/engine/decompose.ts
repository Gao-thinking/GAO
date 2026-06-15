import type { Goal, ModuleGraph, Module, Dependency, DecompositionPreset } from '../types.js';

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

function buildPresets(): DecompositionPreset[] {
  return Object.entries(BUILTIN_PRESETS).map(([name, data]) => ({
    keywords: data.keywords,
    goalMatch: (goal: Goal) => {
      const lower = `${goal.what} ${goal.why || ''}`.toLowerCase();
      return data.keywords.some((kw) => lower.includes(kw));
    },
    build: (goal: Goal): ModuleGraph => ({
      modules: data.modules.map((m) => ({ ...m })),
      dependencies: data.dependencies.map((d) => ({ ...d })),
      metadata: {
        generatedAt: new Date().toISOString(),
        templateUsed: name,
      },
    }),
  }));
}

function scorePreset(preset: DecompositionPreset, goal: Goal): number {
  const lower = `${goal.what} ${goal.why || ''}`.toLowerCase();
  return preset.keywords.filter((kw) => lower.includes(kw)).length;
}

export function decompose(goal: Goal, customPresets?: DecompositionPreset[]): ModuleGraph {
  const presets = [...(customPresets || []), ...buildPresets()];
  const scored = presets
    .filter((p) => p.keywords.length > 0 && p.goalMatch(goal))
    .sort((a, b) => scorePreset(b, goal) - scorePreset(a, goal));

  if (scored.length > 0) {
    return scored[0]!.build(goal);
  }

  const generic = presets.find((p) => p.keywords.length === 0);
  return generic!.build(goal);
}
