# VSON Design Document

> **VSON** - Validation Schema Objects in Notation
> An external DSL that compiles to JSON Schema Draft 2020-12

**New here?** See [CONTRIBUTING.md](./CONTRIBUTING.md) for setup, scripts, and CLI usage.

---

## Technology Stack

| Category         | Choice         | Version | Notes                                        |
| ---------------- | -------------- | ------- | -------------------------------------------- |
| Package Manager  | pnpm           | 10.28.1 | Stricter dependency management than npm/yarn |
| Language         | TypeScript     | 5.0.0   | Strict mode, ES2020 target, ESM output       |
| Testing          | Jest + ts-jest | 29.0.0  | Configured for ESM in `jest.config.js`       |
| Parser Generator | ANTLR 4        | 4.13.2  | Java JAR in `lib/`, generates JavaScript     |
| Dev Runtime      | tsx            | 4.7.0   | Run TypeScript directly without build step   |
| Module System    | ESM            | -       | `"type": "module"` throughout                |

---

## Project Structure

```
src/
├── index.ts              # CLI entry point + compile() orchestration
├── cli.ts                # CLI help, argument parsing
├── lexer/
│   └── lexer.ts          # Tokenization (Token[] output)
├── parser/
│   └── parser.ts         # AST construction (Program output)
├── ast/
│   └── ast.ts            # AST node type definitions + type guards
├── evaluator/
│   ├── evaluator.ts      # Evaluates AST → EvaluationContext
│   └── generator.ts      # Converts context → JSON Schema objects
├── builtin/
│   └── builtin.ts        # Built-in type definitions and mappings
└── grammars/
    ├── VSONLexer.g4      # ANTLR lexer grammar
    ├── VSONParser.g4     # ANTLR parser grammar
    └── .antlr/           # ANTLR intermediate files

tests/
└── basic.test.ts         # Jest test suite

input/                    # Example .vson input files
output/                   # Compiled JSON Schema output
lib/
└── antlr-4.13.2-complete.jar  # ANTLR tool binary
```

---

## Compilation Pipeline

```
Source Code (.vson)
       │
       ▼
┌─────────────┐
│  1. Tokenize │  src/lexer/lexer.ts
│    (Lexer)   │  Input: string → Output: Token[]
└─────────────┘
       │
       ▼
┌─────────────┐
│  2. Parse    │  src/parser/parser.ts
│   (Parser)   │  Input: Token[] → Output: AST (Program)
└─────────────┘
       │
       ▼
┌─────────────┐
│  3. Evaluate │  src/evaluator/evaluator.ts
│  (Evaluator) │  Input: AST → Output: EvaluationContext
└─────────────┘
       │
       ▼
┌─────────────┐
│  4. Generate │  src/evaluator/generator.ts
│  (Generator) │  Input: Context → Output: JSON Schema
└─────────────┘
       │
       ▼
  JSON Schema (Draft 2020-12)
```

---

## DSL Syntax

### Current Supported Syntax

```
schema User {
  id: uuid
  name: string
  email: email
  age?: integer      # optional field (? suffix)
}
export User
```

### Token Types

Defined in `src/lexer/lexer.ts`:

- `SCHEMA` - schema keyword
- `EXPORT` - export keyword
- `IDENTIFIER` - names (User, id, name, etc.)
- `LBRACE` / `RBRACE` - { }
- `COLON` - :
- `QUESTION` - ? (optional marker)
- `COMMA` - ,
- `EOF` - end of file

---

## AST Node Types

Defined in `src/ast/ast.ts`:

```typescript
interface Program {
  type: 'Program';
  body: Statement[];
}

interface SchemaDeclaration {
  type: 'SchemaDeclaration';
  name: string;
  fields: FieldDefinition[];
}

interface FieldDefinition {
  type: 'FieldDefinition';
  name: string;
  fieldType: string;
  optional: boolean;
}

interface ExportStatement {
  type: 'ExportStatement';
  name: string;
}
```

Type guards available: `isSchemaDeclaration()`, `isExportStatement()`

---

## Built-in Types

Defined in `src/builtin/builtin.ts`:

| VSON Type  | JSON Schema Output                        |
| ---------- | ----------------------------------------- |
| `string`   | `{ type: 'string' }`                      |
| `integer`  | `{ type: 'integer' }`                     |
| `number`   | `{ type: 'number' }`                      |
| `boolean`  | `{ type: 'boolean' }`                     |
| `email`    | `{ type: 'string', format: 'email' }`     |
| `uuid`     | `{ type: 'string', format: 'uuid' }`      |
| `uri`      | `{ type: 'string', format: 'uri' }`       |
| `date`     | `{ type: 'string', format: 'date' }`      |
| `datetime` | `{ type: 'string', format: 'date-time' }` |

---

## ANTLR Grammar

### Lexer (`src/grammars/VSONLexer.g4`)

- Uses lexer modes: `DEFAULT_MODE`, `TEXT_MODE`
- Tokens: `TITLE_START`, `TABLE_START`, `ROW_START`, `ROW_END`, `SEP`, `TEXT`, `WS`

### Parser (`src/grammars/VSONParser.g4`)

```antlr
program : title table* EOF ;
title   : TITLE_START TEXT ;
table   : TABLE_START row (row)* ;
row     : ROW_START (item (SEP item)*)? ROW_END ;
item    : TEXT ;
```

### Generation Commands

```bash
pnpm gen-lexer   # Generate lexer from VSONLexer.g4
pnpm gen-parser  # Generate parser from VSONParser.g4
pnpm gen         # Generate both
```

Generated files output to `src/lexer/` and `src/parser/` (git-ignored).

---

## JSON Schema Output Format

Target: **JSON Schema Draft 2020-12**

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "id": {"type": "string", "format": "uuid"},
    "name": {"type": "string"},
    "email": {"type": "string", "format": "email"},
    "age": {"type": "integer"}
  },
  "required": ["id", "name", "email"]
}
```

---

## CLI Usage

```bash
# Development (no build): run CLI via tsx
pnpm dev -- --help
pnpm dev -- compile input/user.vson
pnpm dev -- compile input/user.vson -o output/user.json

# Built CLI (after pnpm build)
pnpm build
pnpm start -- compile input/user.vson -o output/user.json

# Quick smoke test
pnpm compile:example
```

- **Help:** `vson --help`, `vson -V`, `vson compile --help`
- **Default output:** `output/<basename>.json`; use `-o` / `--out` to override.

See **CONTRIBUTING.md** for a full CLI reference and dev workflow.

---

## Scripts Reference

| Command             | Description                                      |
| ------------------- | ------------------------------------------------ |
| `pnpm build`        | Compile TypeScript to `dist/`                    |
| `pnpm start`        | Run **built** CLI (`node dist/index.js`)         |
| `pnpm dev`          | Run CLI via tsx (no build)                       |
| `pnpm cli`          | Same as `dev`; explicit CLI alias                |
| `pnpm compile:example` | Compile `input/user.vson` → `output/user.json` |
| `pnpm test`         | Run Jest test suite                              |
| `pnpm gen`          | Generate ANTLR lexer + parser                    |
| `pnpm gen-lexer`    | Generate lexer only                              |
| `pnpm gen-parser`   | Generate parser only                             |

---

## Dependencies

### Production

- `antlr4` (^4.13.2) - JavaScript runtime for ANTLR-generated parsers

### Development

- `typescript` (^5.0.0) - TypeScript compiler
- `@types/node` (^20.0.0) - Node.js type definitions
- `@types/jest` (^29.0.0) - Jest type definitions
- `jest` (^29.0.0) - Testing framework
- `ts-jest` (^29.0.0) - Jest TypeScript preprocessor
- `tsx` (^4.7.0) - TypeScript execution for development

---

## Current Implementation Status

| Component         | Status     | Notes                                 |
| ----------------- | ---------- | ------------------------------------- |
| Project structure | Complete   | All directories and configs set up    |
| TypeScript config | Complete   | ESM, strict mode, ES2020 target       |
| Jest testing      | Complete   | ESM support configured                |
| ANTLR grammars    | Defined    | `.g4` files ready, not yet integrated |
| Lexer             | Scaffold   | Hardcoded token output                |
| Parser            | Scaffold   | Hardcoded AST output                  |
| Evaluator         | Scaffold   | Hardcoded evaluation                  |
| Generator         | Functional | Produces valid JSON Schema            |
| Built-in types    | Functional | All basic types mapped                |
| CLI               | Functional | compile command works                 |

---

## Planned Features

- [ ] Wire up real ANTLR-generated lexer/parser
- [ ] Conditionals (`if` statements in schema)
- [ ] Functions/macros for reusable patterns
- [ ] Complex/aggregated data types (arrays, nested objects)
- [ ] Ajv validation integration
- [ ] Detailed error reporting with JSON paths
- [ ] Custom annotations (@check, @email, @uuid, @phone)

---

## Team Responsibilities

| Member         | Area                   |
| -------------- | ---------------------- |
| Angelina       | Lexing and Parsing     |
| Emily, Jeffrey | AST Generation         |
| Kyaw           | JSON Schema Evaluation |
| Brian          | Ajv + CLI Validation   |

---

## Key Design Decisions

1. **ANTLR 4 for parsing** - Industrial-strength parser generator with excellent tooling and error recovery
2. **TypeScript with strict mode** - Type safety throughout the codebase with proper AST typing
3. **ESM modules** - Modern JavaScript module system for better tree-shaking and compatibility
4. **4-stage pipeline** - Clear separation between tokenization, parsing, evaluation, and generation
5. **pnpm package manager** - Faster installs, stricter dependency resolution
6. **JSON Schema Draft 2020-12** - Latest stable JSON Schema specification
7. **tsx for development** - Fast iteration without build step during development
