# GAO — Great AI Orchestrator

Turn fuzzy ideas into structured prompts for AI coding tools — in one command.

```bash
npm install -g @gao-thinking/gao
gao "implement JWT auth with refresh tokens"
```

GAO reads your intent, picks the right architecture template (API, auth, data, infra, test), and outputs a compact YAML prompt that keeps AI tools on track. No more context drift, bloated prompts, or forgotten requirements.

---

## Quick Start

```bash
# Install
npm install -g @gao-thinking/gao

# Generate a prompt in one shot
gao "build a task scheduler with PostgreSQL"

# Or use the interactive wizard
gao

# Check your project quality
gao v .

# Full health report
gao review

# Set up project rules
gao init
```

### Shortcuts

| Command | Alias | What it does |
|---|---|---|
| `gao "..."` | `gao g "..."` | Intent → structured prompt |
| `gao` | — | Interactive wizard |
| `gao verify .` | `gao v .` | Run quality checks |
| `gao review` | `gao r` | Full health report in plain English |
| `gao init` | — | Auto-detect project rules |

---

## How It Works

GAO is a deterministic CLI — no LLM calls, no API keys, no hidden costs.

```
Your idea             GAO                    Structured prompt
"implement login"  →  Intent Engine         →  YAML with modules,
                       + Decomposition           constraints, and
                       + Constraints             dependency ordering
```

### 1. Intent Engine

Understands what you mean, not just what you type. Six built-in patterns:

| You say | GAO infers |
|---|---|
| `"implement JWT auth"` | auth + API architecture |
| `"build a rate limiter"` | infra middleware |
| `"REST API with PostgreSQL"` | API + data layer |
| `"task scheduler with tests"` | generic + test suite |

### 2. Decomposition Engine

Splits the goal into a module graph with dependency ordering. Each module has a clear responsibility:

```yaml
modules:
  authenticator: verify credentials, issue token
  validator:     validate tokens, reject expired
  authorizer:    check permissions/roles
```

Modules compose — overlapping concerns merge automatically.

### 3. Constraint Kernel

Enforces coding standards via three-layer merging (project > package > built-in):

```yaml
rules:
  maxFn: 200        # max lines per function
  naming: camelCase
  strictSR: strict  # single responsibility principle
  depth: 4          # max dependency depth
  tests: true
```

### 4. Verification Engine

Seven checks to keep code quality in check:

| Check | What it catches |
|---|---|
| `max_function_lines` | Functions that grew too long |
| `naming` | Inconsistent naming convention |
| `import_cycles` | Circular dependencies |
| `dep_depth` | Overly nested dependencies |
| `module_coverage` | Missing or extra modules |
| `export_completeness` | Missing exports |
| `unused_exports` | Dead code |

---

## Examples

```bash
# Generate and save
gao "REST API with PostgreSQL" -o prompt.yml

# Interactive mode
gao g -i

# Check specific rules
gao v ./src --checks naming,max_function_lines

# Full health check with plain English output
gao review

# Set up project constraints
gao init

# View session history
gao trace

# Pipe-friendly
echo "implement a login system" | gao
```

### Sample Output

```bash
$ gao "implement JWT auth"

Prompt ready — 3 modules: authenticator, validator, authorizer
Tells the AI to: JWT auth

gao: JWT auth
mod:
  authenticator:
    d: verify credentials and issue token
    a: rejects invalid credentials
  validator:
    d: validate token on each request
    a: rejects expired tokens
    dep: authenticator
  authorizer:
    d: check permissions / roles
    a: enforces RBAC rules
    dep: validator
rules:
  maxFn: 200
  noState: true
  strictSR: moderate
  depth: 4
  naming: camelCase
  tests: true
why: Implement JWT auth
```

---

## Architecture

GAO is a five-layer pipeline:

```
Intent Layer       →  Fuzzy request → structured goal
Decomposition      →  Goal → module graph + dependency tree
Constraint Kernel  →  Enforce rules (depth, naming, etc.)
Prompt Generator   →  Module graph → compact YAML prompt
Verification Loop  →  Self-checks against constraints
```

Each layer is independent. You can use just the verification engine (`gao v .`) without ever generating a prompt.

---

## Project Structure

```
.gao/                  Project-level constraints
.opencode/tools/       Integration with opencode AI CLI
src/
  cli/                 Commander setup, commands, interactive wizard
  engine/
    intent.ts          Pattern-matching intent parser
    decompose.ts       Scoring-based preset composition
    constraint.ts      Three-layer constraint merge
    prompt-gen.ts      Compact YAML generator
    verify/            Seven-code quality checks
  memory/              File-based session and trace storage
  templates/           Six built-in preset JSON files
test/                  34 tests, 6 test files
```

---

## Why Not Just Use...

**A template?** Templates are static. GAO composes presets based on your intent — API + auth + data layers merge automatically.

**A linter?** Linters catch style issues. GAO checks architecture-level concerns: module coverage, dependency depth, export completeness.

**An AI prompt?** AI prompts drift. GAO outputs structured YAML that constrains the AI to a specific module graph with explicit rules.

---

## Roadmap

- [x] **v0.1.0** — Core CLI: intent parsing, decomposition, constraints, verification
- [ ] Skill loading — `.gao/skills/` for custom presets
- [ ] Global install — `npm install -g`
- [ ] AI tool adapters — native output for Claude Code, Copilot, Cursor
- [ ] GAO Studio — minimal three-panel editor

---

## License

MIT
