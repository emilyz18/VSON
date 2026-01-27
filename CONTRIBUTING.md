# Contributing to VSON

## Prerequisites

- **Node.js** 20+
- **pnpm** (`npm install -g pnpm`)

> **Note:** Java is **not required**. We use `antlr4ts-cli` for native TypeScript code generation.

## Quick Start

```bash
pnpm install    # Install dependencies (use --no-frozen-lockfile if lockfile is stale)
pnpm gen        # Regenerate lexer/parser (required before first build/test)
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
| `pnpm gen` | Regenerate lexer/parser from grammar (uses antlr4ts-cli) |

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
├── ast/              # AST types + visitor pattern
├── lexer/            # tokenize() + VSONLexer* (generated)
├── parser/           # Parser, parseToCST() + VSONParser* (generated)
├── evaluator/        # AST evaluation + JSON Schema generation
├── builtin/          # Built-in type mappings
└── grammars/         # ANTLR .g4 grammar files
```

Generated TypeScript files:
- `src/lexer/VSONLexer.ts`
- `src/parser/VSONParser.ts`
- `src/parser/VSONParserListener.ts`
- `src/parser/VSONParserVisitor.ts`

## Modifying the Grammar

If you change `src/grammars/VSONLexer.g4` or `VSONParser.g4`:

```bash
pnpm gen      # Regenerate lexer + parser (generates TypeScript files)
pnpm test     # Verify tests still pass
```

Uses `antlr4ts-cli` — no Java required.

## Troubleshooting

| Issue | Solution |
|-------|----------|
| `pnpm start` fails | Run `pnpm build` first, or use `pnpm dev` |
| `pnpm gen` fails | Run `pnpm install` to ensure `antlr4ts-cli` is installed |
| Tests fail after grammar change | Run `pnpm gen` to regenerate parser |
| Import errors for generated files | Run `pnpm gen` to regenerate TypeScript files |
