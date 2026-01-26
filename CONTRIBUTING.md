# Contributing to VSON

This guide helps new developers get up to speed quickly.

---

## Prerequisites

- **Node.js** 20+ (LTS recommended)
- **pnpm** 10.x (`npm install -g pnpm`)
- **Java** (for ANTLR grammar generation only): [Adoptium](https://adoptium.net/) or OpenJDK 17+

---

## Setup

```bash
pnpm install
```

---

## Scripts cheat sheet

| Script | What it does | When to use it |
|--------|--------------|----------------|
| `pnpm dev` | Run the CLI **without building** (via `tsx`) | Day‑to‑day development |
| `pnpm cli` | Same as `dev` | Explicit “run the CLI” alias |
| `pnpm build` | Compile TypeScript → `dist/` | Before `start` or publishing |
| `pnpm start` | Run the **built** CLI (`node dist/index.js`) | Test the compiled artifact |
| `pnpm test` | Run Jest tests | After changes |
| `pnpm compile:example` | Compile `input/user.vson` → `output/user.json` | Quick smoke test |
| `pnpm gen` | Generate ANTLR lexer + parser from `.g4` | After grammar changes |
| `pnpm gen-lexer` | Generate lexer only | |
| `pnpm gen-parser` | Generate parser only | |

---

## Running the CLI

### Development (no build)

Use `pnpm dev` or `pnpm cli`. Pass arguments **after** `--`:

```bash
# Help
pnpm dev -- --help
pnpm dev -- -V

# Compile
pnpm dev -- compile input/user.vson
pnpm dev -- compile input/user.vson -o output/user.json

# Compile subcommand help
pnpm dev -- compile --help
```

### Built CLI (after `pnpm build`)

```bash
pnpm build
pnpm start -- compile input/user.vson -o output/user.json
```

Or run the binary directly:

```bash
node dist/index.js compile input/user.vson -o output/user.json
```

### One‑command smoke test

```bash
pnpm compile:example
```

Compiles `input/user.vson` → `output/user.json`.

---

## CLI reference

- **`vson`** — Validation Schema Objects in Notation; compiles `.vson` → JSON Schema (Draft 2020‑12).

**Global options**

- `-h, --help` — Show main help.
- `-V, --version` — Show version.

**Commands**

- **`compile <input.vson> [-o <output.json>]`**  
  Compile a `.vson` file.  
  Default output: `output/<basename>.json`.  
  Use `-o` / `--out` to set the output path.

**Examples**

```bash
vson compile input/user.vson
vson compile schemas/user.vson -o dist/user.schema.json
```

---

## Project layout

```
src/
├── index.ts       # CLI entry, orchestration
├── cli.ts         # Argument parsing, help text
├── lexer/         # Tokenization
├── parser/        # AST construction
├── ast/           # AST types + visitor
├── evaluator/     # Evaluation + codegen
├── builtin/       # Built‑in type → JSON Schema
└── grammars/      # ANTLR .g4 files
```

See `design.md` for the full pipeline and design.

---

## Workflow

1. **Install** — `pnpm install`
2. **Run CLI** — `pnpm dev -- compile input/user.vson -o output/user.json`
3. **Test** — `pnpm test`
4. **Quick check** — `pnpm compile:example`

---

## Troubleshooting

| Issue | Fix |
|-------|-----|
| `vson: unknown command` | Use `compile` subcommand: `vson compile <file>` |
| `missing input file` | Pass the `.vson` path: `vson compile path/to/file.vson` |
| `input file not found` | Use a correct path; paths are relative to the current directory |
| `pnpm start` fails (module not found) | Run `pnpm build` first. Prefer `pnpm dev` during development. |
| ANTLR `gen` fails | Ensure Java is installed and on `PATH`. |

---

## Where to look

- **CLI / help** — `src/cli.ts`
- **Compile pipeline** — `src/index.ts` → lexer → parser → evaluator → generator
- **AST & visitors** — `src/ast/`, `src/evaluator/*-visitor.ts`
- **Design & specs** — `design.md`, `README.md`
