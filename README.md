# VSON

> **VSON** - Validation Schema Objects in Notation
> A DSL that compiles to JSON Schema Draft 2020-12

---

## Prerequisites

- **Node.js** v20 or higher ([download](https://nodejs.org/))
- **pnpm** v10 or higher

To install pnpm:

```bash
npm install -g pnpm
```

---

## Quick Start

```bash
pnpm install          # Install dependencies
pnpm test             # Run tests
pnpm test tests/ast.test.ts # Run specific test files, eg. tests/ast.test.ts
pnpm compile:example  # Compile input/user.vson → output/user.json
pnpm gen             # Run ANTLR files

```

---

## Project Structure

```
src/
├── index.ts                # Entry point, compile() function, CLI runner
├── cli.ts                  # CLI argument parsing and help text
│
├── grammars/               # ANTLR grammar definitions
│   ├── VSONLexer.g4        # Token definitions
│   └── VSONParser.g4       # Grammar rules
│
├── lexer/
│   ├── lexer.ts            # tokenize(source) → Token[]
│   └── VSONLexer.ts        # ANTLR-generated TypeScript (do not edit)
│
├── parser/
│   ├── parser.ts           # parse(), parseToCST(), Parser class
│   ├── VSONParser.ts       # ANTLR-generated TypeScript (do not edit)
│   ├── VSONParserListener.ts   # ANTLR-generated listener (do not edit)
│   └── VSONParserVisitor.ts    # ANTLR-generated visitor (do not edit)
│
├── ast/
│   ├── ast.ts              # AST node interfaces + type guards
│   └── visitor.ts          # Visitor pattern base class
│
├── evaluator/
│   ├── evaluator.ts        # Evaluator class, EvaluationContext
│   ├── evaluation-visitor.ts   # Visitor that builds context from AST
│   ├── type-check-visitor.ts   # Example type-check visitor (optional)
│   └── generator.ts        # Converts context → JSON Schema
│
└── builtin/
    └── builtin.ts          # Built-in type → JSON Schema mappings

tests/
├── lexer.test.ts           # Token output tests
├── parser.test.ts          # CST structure tests
├── ast.test.ts             # AST / parse() error handling and shape
└── basic.test.ts           # End-to-end compile() tests
```

---

## DSL Syntax

### Current Syntax

```
schema User {
  name: string;
  age: integer;
  toBeRemoved: boolean;
}

add(User, "email", string);
addOptional(User, "nickname", string);
remove(User, "toBeRemoved");
```

**Built-in types** (`src/builtin/builtin.ts`): `string`, `integer`, `float`, `number`, `boolean` → JSON Schema types. Mutable statements (`add`, `addOptional`, `remove`) run after the schema declaration and modify the schema state.

---

## Mutable State Operations

Mutable operations allow post-declaration schema modification. They execute sequentially after the schema declaration.

### Syntax

| Operation     | Syntax                                        | Description                                  |
| ------------- | --------------------------------------------- | -------------------------------------------- |
| `add`         | `add(SchemaName, "fieldName", type);`         | Adds a required field to an existing schema  |
| `addOptional` | `addOptional(SchemaName, "fieldName", type);` | Adds an optional field to an existing schema |
| `remove`      | `remove(SchemaName, "fieldName");`            | Removes a field from an existing schema      |

### Example

Input:

```
schema User {
  name: string;
}
add(User, "age", integer);
```

Output:

```json
{
  "type": "object",
  "properties": {
    "name": {"type": "string"},
    "age": {"type": "integer"}
  },
  "required": ["name", "age"]
}
```

---

## JSON Schema Output Format

Target: **JSON Schema Draft 2020-12**

Input:

```
schema User {
  name: string;
  age: integer;
}
add(User, "email", string);
addOptional(User, "nickname", string);
```

Output:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "name": {"type": "string"},
    "age": {"type": "integer"},
    "email": {"type": "string"},
    "nickname": {"type": "string"}
  },
  "required": ["name", "age", "email"]
}
```

---

## Scripts

| Command                | Description                                                |
| ---------------------- | ---------------------------------------------------------- |
| `pnpm install`         | Install dependencies                                       |
| `pnpm test`            | Run Jest tests (pretest runs scripts/pretest.ts first)     |
| `pnpm build`           | Compile TypeScript to `dist/`                              |
| `pnpm dev -- <args>`   | Run CLI without building (e.g. `pnpm dev -- compile ...`)  |
| `pnpm start -- <args>` | Run built CLI (`node dist/index.js`)                       |
| `pnpm compile:example` | Compile `input/user.vson` → `output/user.json`             |
| `pnpm gen`             | Regenerate lexer/parser (run manually if you change grammars; requires Java). Not used by other scripts. |
| `pnpm check`           | Full validation: build, test, compile:example, conflicts, strict TS. **No Java** — scripts do not run or require Java. |

> **Note:** All scripts are cross-platform and work on Windows, macOS, and Linux.

---

## Key Files to Modify

| Task                      | Files                                                   |
| ------------------------- | ------------------------------------------------------- |
| Add new token/keyword     | `src/grammars/VSONLexer.g4` → `pnpm gen`                |
| Change grammar rules      | `src/grammars/VSONParser.g4` → `pnpm gen`               |
| Add new AST node          | `src/ast/ast.ts`, `src/ast/visitor.ts`                  |
| Change how AST is built   | `src/parser/parser.ts` (buildAST function)              |
| Change evaluation logic   | `src/evaluator/evaluation-visitor.ts`                   |
| Change JSON Schema output | `src/evaluator/generator.ts`                            |
| Add new built-in type     | `src/builtin/builtin.ts`                                |
| Add CLI commands          | `src/cli.ts`, `src/index.ts`                            |
| Add mutable operations    | `src/ast/ast.ts`, `src/evaluator/evaluation-visitor.ts` |

---

## Technology Stack

| Category         | Choice         | Version       |
| ---------------- | -------------- | ------------- |
| Package Manager  | pnpm           | 10.x          |
| Language         | TypeScript     | 5.x           |
| Parser Generator | antlr4ts       | 0.5.0-alpha.4 |
| ANTLR Runtime    | antlr4ts       | 0.5.0-alpha.4 |
| Testing          | Jest + ts-jest | 29.x          |
| Dev Runtime      | tsx            | 4.x           |
| Module System    | ESM            | -             |

> **Note:** **Lexer and parser use only native TypeScript and antlr4ts** — no Java at runtime. **Scripts do not run or require Java.** All scripts (`scripts/*.ts`) are in TypeScript and run via tsx. To regenerate lexer/parser after grammar changes, run `pnpm gen` manually (that command uses Java via antlr4ts-cli). `pnpm check` works the same on Windows, macOS, and Linux.

---

## Current Limitations

- Only one schema per file
- No inline optional fields (`?` syntax) - optional fields are supported via `addOptional()`
- No arrays or nested objects
- No schema references/imports
- Limited to 4 primitive types in grammar

---

## Planned Features

- [x] Optional fields (via `addOptional()` - inline `age?: integer` syntax pending)
- [x] Mutable state operations (`add`, `addOptional`, `remove`)
- [ ] Array types (`tags: string[]`)
- [ ] Nested objects
- [ ] Schema Composition (`address: Address`)
- [ ] Ajv validation integration
