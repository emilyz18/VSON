# VSON

> **VSON** - Validation Schema Objects in Notation
> A DSL that compiles to JSON Schema Draft 2020-12

---

## Quick Start

```bash
pnpm install          # Install dependencies
pnpm test             # Run tests (3/3 should pass)
pnpm compile:example  # Compile input/user.vson → output/user.json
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
  toBeRemoved: boolean;
}

add(User, "email", string);
addOptional(User, "nickname", string);
remove(User, "toBeRemoved");
```

Mutable statements (`add`, `addOptional`, `remove`) execute after schema declaration and modify the schema state. This allows post-declaration schema modification.

### ANTLR Grammar

**Lexer** (`src/grammars/VSONLexer.g4`):

```antlr
LBRACE: '{';
RBRACE: '}';
LPAREN: '(';
RPAREN: ')';
COLON: ':';
SEMICOLON: ';';
COMMA: ',';
DOUBLE_QUOTE: '"';

STRING: 'string';
INTEGER: 'integer';
FLOAT: 'float';
BOOLEAN: 'boolean';

SCHEMA: 'schema';
MACRO_ADD_OPTIONAL: 'addOptional';
MACRO_ADD: 'add';
MACRO_REMOVE: 'remove';

IDENTIFIER: [A-Z][a-zA-Z]*;    // PascalCase (schema names)
FIELD: [a-z][a-zA-Z]*;         // camelCase (field names)
STRING_ARGUMENT: '"' (~["\\\] | '\\' .)* '"';  // Quoted string arguments

WS: [ \r\t\n]+ -> skip;
```

**Parser** (`src/grammars/VSONParser.g4`):

```antlr
program: schemadecl mutableStatement* EOF;
schemadecl: SCHEMA IDENTIFIER LBRACE fielddef+ RBRACE;
fielddef: FIELD COLON type SEMICOLON;
type: STRING | INTEGER | FLOAT | BOOLEAN;

mutableStatement: mutableAdd | mutableAddOptional | mutableRemove;
mutableAdd: MACRO_ADD LPAREN IDENTIFIER COMMA STRING_ARGUMENT COMMA type RPAREN SEMICOLON;
mutableAddOptional: MACRO_ADD_OPTIONAL LPAREN IDENTIFIER COMMA STRING_ARGUMENT COMMA type RPAREN SEMICOLON;
mutableRemove: MACRO_REMOVE LPAREN IDENTIFIER COMMA STRING_ARGUMENT RPAREN SEMICOLON;
```

---

## AST Types

Defined in `src/AST/ast.ts`:

```typescript
interface Program {
  type: 'Program';
  statements: Statement[];
}

type Statement = SchemaDeclaration | MutableStatement;
type MutableStatement = MutableAdd | MutableAddOptional | MutableRemove;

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

interface MutableAdd {
  type: 'MutableAdd';
  schemaName: string;
  fieldName: string;
  fieldType: TypeExpression;
}

interface MutableAddOptional {
  type: 'MutableAddOptional';
  schemaName: string;
  fieldName: string;
  fieldType: TypeExpression;
}

interface MutableRemove {
  type: 'MutableRemove';
  schemaName: string;
  fieldName: string;
}
```

**Type guards**: `isSchemaDeclaration(node)`, `isFieldDeclaration(node)`, `isMutableStatement(node)`, `isMutableAdd(node)`, `isMutableAddOptional(node)`, `isMutableRemove(node)`

---

## Visitor Pattern

The evaluator uses the visitor pattern to traverse the AST. This separates traversal logic from operations.

**Interface** (`src/AST/visitor.ts`):

```typescript
interface ASTVisitor<T = void> {
  visitProgram(node: Program): T;
  visitSchemaDeclaration(node: SchemaDeclaration): T;
  visitFieldDeclaration(node: FieldDeclaration, ...args: any[]): T;
  visitTypeExpression(node: TypeExpression): T;
  visitMutableStatement(node: MutableStatement): T;
}
```

**Base class** provides default traversal - override methods to add custom behavior:

```typescript
class EvaluationVisitor extends BaseASTVisitor<void> {
  override visitSchemaDeclaration(node: SchemaDeclaration): void {
    // Custom logic here
  }

  override visitMutableStatement(node: MutableStatement): void {
    const schemaState = this.context.schemas[node.schemaName];

    switch (node.type) {
      case 'MutableAdd':
        schemaState.properties[node.fieldName] = resolveType(node.fieldType);
        schemaState.required.push(node.fieldName);
        break;
      case 'MutableAddOptional':
        schemaState.properties[node.fieldName] = resolveType(node.fieldType);
        break;
      case 'MutableRemove':
        delete schemaState.properties[node.fieldName];
        schemaState.required = schemaState.required.filter(p => p !== node.fieldName);
        break;
    }
  }
}
```

---

## Mutable State Operations

Mutable operations allow post-declaration schema modification. They execute sequentially after the schema declaration.

### Syntax

| Operation | Syntax | Description |
|-----------|--------|-------------|
| `add` | `add(SchemaName, "fieldName", type);` | Adds a required field to an existing schema |
| `addOptional` | `addOptional(SchemaName, "fieldName", type);` | Adds an optional field to an existing schema |
| `remove` | `remove(SchemaName, "fieldName");` | Removes a field from an existing schema |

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

### Execution Flow

```mermaid
sequenceDiagram
    participant Source as VSON Source
    participant Parser as Parser
    participant AST as AST
    participant Evaluator as Evaluator
    participant Schema as Schema State

    Source->>Parser: schema User { name: string; }
    Parser->>AST: Create SchemaDeclaration
    AST->>Evaluator: Visit SchemaDeclaration
    Evaluator->>Schema: Initialize { name: string }

    Source->>Parser: add(User, "age", integer);
    Parser->>AST: Create MutableAdd
    AST->>Evaluator: Visit MutableAdd
    Evaluator->>Schema: Add age to properties & required

    Source->>Parser: addOptional(User, "email", string);
    Parser->>AST: Create MutableAddOptional
    AST->>Evaluator: Visit MutableAddOptional
    Evaluator->>Schema: Add email to properties only

    Source->>Parser: remove(User, "name");
    Parser->>AST: Create MutableRemove
    AST->>Evaluator: Visit MutableRemove
    Evaluator->>Schema: Remove name from properties & required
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
LPAREN: '(';
RPAREN: ')';
COLON: ':';
SEMICOLON: ';';
COMMA: ',';
DOUBLE_QUOTE: '"';

STRING: 'string';
INTEGER: 'integer';
FLOAT: 'float';
BOOLEAN: 'boolean';

SCHEMA: 'schema';
MACRO_ADD_OPTIONAL: 'addOptional';
MACRO_ADD: 'add';
MACRO_REMOVE: 'remove';

IDENTIFIER: [A-Z][a-zA-Z]*;
FIELD: [a-z][a-zA-Z]*;
STRING_ARGUMENT: '"' (~["\\\] | '\\' .)* '"';

WS : [ \r\t\n]+ -> skip ;
```

### Parser (`src/grammars/VSONParser.g4`)

```antlr
program: schemadecl mutableStatement* EOF;
schemadecl: SCHEMA IDENTIFIER LBRACE fielddef+ RBRACE;
fielddef: FIELD COLON type SEMICOLON;
type: STRING
    | INTEGER
    | FLOAT
    | BOOLEAN
    ;

mutableStatement: mutableAdd | mutableAddOptional | mutableRemove;
mutableAdd: MACRO_ADD LPAREN IDENTIFIER COMMA STRING_ARGUMENT COMMA type RPAREN SEMICOLON;
mutableAddOptional: MACRO_ADD_OPTIONAL LPAREN IDENTIFIER COMMA STRING_ARGUMENT COMMA type RPAREN SEMICOLON;
mutableRemove: MACRO_REMOVE LPAREN IDENTIFIER COMMA STRING_ARGUMENT RPAREN SEMICOLON;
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
| Add new AST node          | `src/AST/ast.ts`, `src/AST/visitor.ts`     |
| Change how AST is built   | `src/parser/parser.ts` (buildAST function) |
| Change evaluation logic   | `src/evaluator/evaluation-visitor.ts`      |
| Change JSON Schema output | `src/evaluator/generator.ts`               |
| Add new built-in type     | `src/builtin/builtin.ts`                   |
| Add CLI commands          | `src/cli.ts`, `src/index.ts`               |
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

> **Note:** Uses `antlr4ts` for native TypeScript ANTLR support. No Java installation required.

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
- [ ] Multiple schemas per file
- [ ] Array types (`tags: string[]`)
- [ ] Nested objects
- [ ] Schema references (`address: Address`)
- [ ] Custom format types (email, uuid, uri, date)
- [ ] Ajv validation integration
