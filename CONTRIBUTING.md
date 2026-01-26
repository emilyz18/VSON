# Contributing to VSON

## Prerequisites

- **Node.js** 20+
- **pnpm** (`npm install -g pnpm`)
- **Java 17+** (only needed if modifying grammar files)

## Quick Start

```bash
pnpm install    # Install dependencies
pnpm test       # Run tests (should all pass)
pnpm build      # Compile TypeScript
```

## Scripts

| Script | Description |
|--------|-------------|
| `pnpm install` | Install dependencies |
| `pnpm test` | Run tests |
| `pnpm build` | Compile TypeScript to `dist/` |
| `pnpm dev -- <args>` | Run CLI without building |
| `pnpm compile:example` | Compile `input/user.vson` → `output/user.json` |
| `pnpm gen` | Regenerate lexer/parser from grammar (requires Java) |

## CLI Usage

```bash
# During development (no build needed)
pnpm dev -- compile input/user.vson
pnpm dev -- compile input/user.vson -o output/user.json
pnpm dev -- --help

# After building
pnpm build
pnpm start -- compile input/user.vson
```

## Project Structure

```
src/
├── index.ts          # Entry point + compile()
├── cli.ts            # CLI argument parsing
├── AST/              # AST types + visitor pattern
├── lexer/            # Tokenization (ANTLR-generated)
├── parser/           # Parsing (ANTLR-generated)
├── evaluator/        # AST evaluation + JSON Schema generation
├── builtin/          # Built-in type mappings
└── grammars/         # ANTLR .g4 grammar files
```

## Modifying the Grammar

If you change `src/grammars/VSONLexer.g4` or `VSONParser.g4`:

```bash
pnpm gen      # Regenerate lexer + parser
pnpm test     # Verify tests still pass
```

Requires Java 17+ installed.

## Troubleshooting

| Issue | Solution |
|-------|----------|
| `pnpm start` fails | Run `pnpm build` first, or use `pnpm dev` |
| `pnpm gen` fails | Install Java 17+ |
| Tests fail after grammar change | Run `pnpm gen` to regenerate parser |
