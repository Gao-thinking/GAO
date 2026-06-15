export interface Goal {
  what: string;
  why?: string;
  constraints?: ConstraintSpec;
}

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

export interface ConstraintSpec {
  maxFunctionLines?: number;
  noHiddenState?: boolean;
  singleResponsibility?: 'strict' | 'moderate' | 'off';
  dependencyDepthMax?: number;
  naming?: 'camelCase' | 'snake_case' | 'kebab-case';
  testCoverage?: boolean;
}

export interface StructuredPrompt {
  goal: Goal;
  graph: ModuleGraph;
  constraints: ConstraintSpec;
  instructions: string;
  trace?: ExecutionTrace;
}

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
