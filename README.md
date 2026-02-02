# VSON

> **VSON** - Validation Schema Objects in Notation
> A DSL that compiles to JSON Schema Draft 2020-12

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
│   ├── parser.ts           # Parser class, buildAST()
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
│   ├── type-check-visitor.ts   # Type checking visitor
│   └── generator.ts        # Converts context → JSON Schema
│
└── builtin/
    └── builtin.ts          # Built-in type → JSON Schema mappings

tests/
├── lexer.test.ts           # Token output tests
├── parser.test.ts          # CST structure tests
└── basic.test.ts           # End-to-end compile() tests
```

---

## Compilation Pipeline

```
Source (.vson)
    ↓
┌─────────────────────────────────────────────────────────────┐
│ 1. PARSE            src/parser/parser.ts                    │
│    parse(source: string): Program                           │
│    CharStreams → VSONLexer → CommonTokenStream → VSONParser │
│    (lexer + parser both native TypeScript via antlr4ts)     │
└─────────────────────────────────────────────────────────────┘
    ↓
┌─────────────────────────────────────────────────────────────┐
│ 2. EVALUATE         src/evaluator/evaluator.ts              │
│    Evaluator.evaluate(ast): EvaluationContext               │
│    Uses visitor pattern to traverse AST                     │
└─────────────────────────────────────────────────────────────┘
    ↓
┌─────────────────────────────────────────────────────────────┐
│ 3. GENERATE         src/evaluator/generator.ts              │
│    Generator.generate(context): GeneratorOutput             │
│    Converts internal representation → JSON Schema           │
└─────────────────────────────────────────────────────────────┘
    ↓
JSON Schema (Draft 2020-12)
```

**In code** (`src/index.ts`):

```typescript
function compile(source: string): Record<string, object> {
  const ast = parse(source);
  const evaluator = new Evaluator();
  const context = evaluator.evaluate(ast);
  const generator = new Generator();
  const output = generator.generate(context);
  return output.schemas;
}
```

**Lexer** (`src/lexer/lexer.ts`): `tokenize(source)` uses VSONLexer for tests. The main pipeline uses the lexer inside `parse()` (CharStreams → VSONLexer → TokenStream → VSONParser → AST).

---

## DSL Syntax

### Current Syntax

```
schema User {
  name: string;
  age: integer;
}
```

### ANTLR Grammar

**Lexer** (`src/grammars/VSONLexer.g4`):

```antlr
LBRACE: '{';
RBRACE: '}';
COLON: ':';
SEMICOLON: ';';

STRING: 'string';
INTEGER: 'integer';
FLOAT: 'float';
BOOLEAN: 'boolean';

SCHEMA: 'schema';

IDENTIFIER: [A-Z][a-zA-Z]*;    // PascalCase (schema names)
FIELD: [a-z][a-zA-Z]*;         // camelCase (field names)

WS: [ \r\t\n]+ -> skip;
```

**Parser** (`src/grammars/VSONParser.g4`):

```antlr
program: schemadecl EOF;
schemadecl: SCHEMA IDENTIFIER LBRACE fielddef+ RBRACE;
fielddef: FIELD COLON type SEMICOLON;
type: STRING | INTEGER | FLOAT | BOOLEAN;
```

---

## AST Types

Defined in `src/ast/ast.ts`:

```typescript
interface Program {
  type: 'Program';
  statements: Statement[]; // Currently only SchemaDeclaration
}

interface SchemaDeclaration {
  type: 'SchemaDeclaration';
  name: string; // e.g., "User"
  fields: FieldDeclaration[];
}

interface FieldDeclaration {
  type: 'FieldDeclaration';
  name: string; // e.g., "name", "age"
  fieldType: TypeExpression;
  optional: boolean; // For future optional field support
}

interface TypeExpression {
  type: 'TypeExpression';
  typeName: string; // e.g., "string", "integer"
}
```

**Type guards**: `isSchemaDeclaration(node)`, `isFieldDeclaration(node)`

---

## Visitor Pattern

The evaluator uses the visitor pattern to traverse the AST. This separates traversal logic from operations.

**Interface** (`src/ast/visitor.ts`):

```typescript
interface ASTVisitor<T = void> {
  visitProgram(node: Program): T;
  visitSchemaDeclaration(node: SchemaDeclaration): T;
  visitFieldDeclaration(node: FieldDeclaration, ...args: any[]): T;
  visitTypeExpression(node: TypeExpression): T;
}
```

**Base class** provides default traversal - override methods to add custom behavior:

```typescript
class EvaluationVisitor extends BaseASTVisitor<void> {
  override visitSchemaDeclaration(node: SchemaDeclaration): void {
    // Custom logic here
  }
}
```

---

## Extending the Language

### Adding a New Type

1. **Add token** in `src/grammars/VSONLexer.g4`:

   ```antlr
   EMAIL: 'email';
   ```

2. **Add to type rule** in `src/grammars/VSONParser.g4`:

   ```antlr
   type: STRING | INTEGER | FLOAT | BOOLEAN | EMAIL;
   ```

3. **Regenerate parser** (no Java required):

   ```bash
   pnpm gen
   ```

4. **Add mapping** in `src/builtin/builtin.ts`:

   ```typescript
   email: {
     jsonSchema: { type: 'string', format: 'email' },
   },
   ```

5. **Update parser** in `src/parser/parser.ts` to handle new type in `buildAST()`.

6. **Add tests** and run `pnpm test`.

### Adding New Syntax (e.g., Optional Fields)

1. **Update lexer** - add `QUESTION: '?';` token
2. **Update parser** - modify `fielddef: FIELD QUESTION? COLON type SEMICOLON;`
3. **Regenerate**: `pnpm gen`
4. **Update `buildAST()`** in `src/parser/parser.ts` to detect `?` and set `optional: true`
5. **Update evaluator** if needed (already handles `optional` field)

---

## Built-in Types

Defined in `src/builtin/builtin.ts`:

| VSON Type  | JSON Schema Output                        |
| ---------- | ----------------------------------------- | ------------------------------------- |
| `string`   | `{ type: 'string' }`                      |
| `integer`  | `{ type: 'integer' }`                     |
| `number`   | `{ type: 'number' }`                      |
| `boolean`  | `{ type: 'boolean' }`                     |
| <!--       | `email`                                   | `{ type: 'string', format: 'email' }` |
| `uuid`     | `{ type: 'string', format: 'uuid' }`      |
| `uri`      | `{ type: 'string', format: 'uri' }`       |
| `date`     | `{ type: 'string', format: 'date' }`      |
| `datetime` | `{ type: 'string', format: 'date-time' }` | -->                                   |

---

## ANTLR Grammar

### Lexer (`src/grammars/VSONLexer.g4`)

```antlr
LBRACE: '{';
RBRACE: '}';
COLON: ':';
SEMICOLON: ';';

STRING: 'string';
INTEGER: 'integer';
FLOAT: 'float';
BOOLEAN: 'boolean';

SCHEMA: 'schema';

IDENTIFIER: [A-Z][a-zA-Z]*;
FIELD: [a-z][a-zA-Z]*;

WS : [ \r\t\n]+ -> skip ;
```

### Parser (`src/grammars/VSONParser.g4`)

```antlr
program: schemadecl EOF;
schemadecl: SCHEMA IDENTIFIER LBRACE fielddef+ RBRACE;
fielddef: FIELD COLON type SEMICOLON;
type: STRING
    | INTEGER
    | FLOAT
    | BOOLEAN
    ;
```

### Generation Commands

```bash
pnpm gen-lexer   # Generate lexer from VSONLexer.g4
pnpm gen-parser  # Generate parser from VSONParser.g4
pnpm gen         # Generate both
```

Uses `antlr4ts-cli` to generate TypeScript files. **No Java required.**

Generated files output to `src/lexer/` and `src/parser/`:

- `VSONLexer.ts` - Generated lexer
- `VSONParser.ts` - Generated parser
- `VSONParserListener.ts` - Generated listener interface
- `VSONParserVisitor.ts` - Generated visitor interface

---

## JSON Schema Output Format

Target: **JSON Schema Draft 2020-12**

Input:

```
schema User {
  name: string;
  age: integer;
}
```

Output:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "name": {"type": "string"},
    "age": {"type": "integer"}
  },
  "required": ["name", "age"]
}
```

---

## Scripts

| Command                | Description                     |
| ---------------------- | ------------------------------- |
| `pnpm install`         | Install dependencies            |
| `pnpm test`            | Run Jest tests                  |
| `pnpm build`           | Compile to `dist/`              |
| `pnpm dev -- <args>`   | Run CLI without building        |
| `pnpm start -- <args>` | Run built CLI                   |
| `pnpm compile:example` | Compile example file            |
| `pnpm gen`             | Regenerate ANTLR lexer + parser |

---

## Key Files to Modify

| Task                      | Files                                      |
| ------------------------- | ------------------------------------------ |
| Add new token/keyword     | `src/grammars/VSONLexer.g4` → `pnpm gen`   |
| Change grammar rules      | `src/grammars/VSONParser.g4` → `pnpm gen`  |
| Add new AST node          | `src/ast/ast.ts`, `src/ast/visitor.ts`     |
| Change how AST is built   | `src/parser/parser.ts` (buildAST function) |
| Change evaluation logic   | `src/evaluator/evaluation-visitor.ts`      |
| Change JSON Schema output | `src/evaluator/generator.ts`               |
| Add new built-in type     | `src/builtin/builtin.ts`                   |
| Add CLI commands          | `src/cli.ts`, `src/index.ts`               |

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

> **Note:** Uses `antlr4ts` for native TypeScript ANTLR support. No Java installation required.

---

## Current Limitations

- Only one schema per file
- No optional fields (`?` syntax)
- No arrays or nested objects
- No schema references/imports
- Limited to 4 primitive types in grammar

---

## Planned Features

- [ ] Optional fields (`age?: integer`)
- [ ] Multiple schemas per file
- [ ] Array types (`tags: string[]`)
- [ ] Nested objects
- [ ] Schema references (`address: Address`)
- [ ] Custom format types (email, uuid, uri, date)
- [ ] Ajv validation integration
