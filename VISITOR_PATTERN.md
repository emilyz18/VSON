# Visitor Pattern Implementation Guide

## Where to Apply the Visitor Pattern

### ✅ **Primary Location: Evaluator** (RECOMMENDED)

**File**: `src/evaluator/evaluation-visitor.ts`

**Why here?**
- The evaluator needs to traverse the entire AST to build `EvaluationContext`
- This is the most complex traversal logic in your pipeline
- Clean separation: AST nodes remain simple data structures, evaluation logic is separate
- Easy to test: You can test evaluation logic independently

**Benefits:**
```typescript
// Before (manual traversal with type guards):
evaluate(program: Program) {
  const context = { schemas: {}, exports: [] };
  for (const stmt of program.statements) {
    if (isSchemaDeclaration(stmt)) {
      // ... manual traversal ...
      for (const field of stmt.fields) {
        // ... more manual traversal ...
      }
    }
  }
}

// After (visitor pattern):
evaluate(program: Program) {
  const visitor = new EvaluationVisitor();
  return visitor.evaluate(program);
}
```

---

### ✅ **Secondary Location: Parser** (If using ANTLR)

**When**: If you use ANTLR's generated parser

**Why**: ANTLR generates visitor/listener patterns automatically. You can:
- Use ANTLR's visitor to traverse the parse tree
- Build your AST nodes during visitation
- Clean separation between ANTLR's parse tree and your AST

**Example**:
```typescript
// In parser.ts, using ANTLR's generated visitor
class ASTBuilderVisitor extends VSONParserBaseVisitor<ASTNode> {
  visitSchemaDecl(ctx: SchemaDeclContext): SchemaDeclaration {
    // Build SchemaDeclaration from ANTLR parse tree
  }
}
```

---

### ✅ **Future Operations** (Extensibility)

The visitor pattern makes it trivial to add new operations:

#### 1. **Type Checking** (`type-check-visitor.ts`)
- Validate all types exist
- Check for undefined schema references
- Collect errors without modifying AST

#### 2. **Error Collection**
```typescript
class ErrorCollectorVisitor extends BaseASTVisitor<Error[]> {
  // Collect all errors during traversal
}
```

#### 3. **Multiple Output Formats**
```typescript
class OpenAPIGeneratorVisitor extends BaseASTVisitor<OpenAPISchema> {
  // Generate OpenAPI instead of JSON Schema
}

class TypeScriptGeneratorVisitor extends BaseASTVisitor<string> {
  // Generate TypeScript type definitions
}
```

#### 4. **AST Transformations** (Future features)
```typescript
class MacroExpansionVisitor extends BaseASTVisitor<Program> {
  // Expand macros/conditionals
}

class OptimizationVisitor extends BaseASTVisitor<Program> {
  // Optimize the AST
}
```

---

## Architecture Overview

```
AST Nodes (ast.ts)
    ↓
Visitor Interface (ast/visitor.ts)
    ↓
Base Visitor (default traversal)
    ↓
Specific Visitors:
  ├─ EvaluationVisitor → EvaluationContext
  ├─ TypeCheckVisitor → ValidationError[]
  ├─ OpenAPIGeneratorVisitor → OpenAPI Schema
  └─ ... (extensible)
```

---

## Benefits Summary

| Benefit | Description |
|---------|-------------|
| **Separation of Concerns** | AST nodes are pure data; operations are separate |
| **Open/Closed Principle** | Add new operations without modifying AST |
| **Testability** | Test visitors independently of AST structure |
| **Extensibility** | Easy to add type checking, validation, multiple generators |
| **Maintainability** | Clear, single-responsibility classes |
| **Type Safety** | TypeScript ensures all node types are handled |

---

## When NOT to Use Visitor Pattern

- **Simple, single-purpose traversal**: If you only ever need one operation, visitor might be overkill
- **Performance-critical**: Visitor adds a small overhead (method calls vs direct traversal)
- **Very shallow AST**: If your AST is only 1-2 levels deep, direct traversal is simpler

**For VSON**: The visitor pattern is **highly recommended** because:
- You'll likely add type checking, validation, error reporting
- The AST will grow (conditionals, macros, nested types)
- Multiple team members working on different operations
- Clean architecture is more important than micro-optimizations

---

## Usage Example

```typescript
// In evaluator/evaluator.ts
export class Evaluator {
  private visitor: EvaluationVisitor;

  constructor() {
    this.visitor = new EvaluationVisitor();
  }

  evaluate(program: Program): EvaluationContext {
    return this.visitor.evaluate(program);
  }
}

// In index.ts (or wherever you want type checking)
import { TypeCheckVisitor } from './evaluator/type-check-visitor';

function compile(source: string): Record<string, object> {
  const ast = parser.parse();
  
  // Optional: Type check before evaluation
  const typeChecker = new TypeCheckVisitor();
  const errors = typeChecker.check(ast);
  if (errors.length > 0) {
    throw new Error(`Type errors: ${errors.map(e => e.message).join(', ')}`);
  }
  
  // Evaluate
  const context = evaluator.evaluate(ast);
  return generator.generate(context).schemas;
}
```

---

## Next Steps

1. ✅ **Visitor infrastructure** - Already created (`ast/visitor.ts`)
2. ✅ **EvaluationVisitor** - Already created (`evaluator/evaluation-visitor.ts`)
3. ✅ **Updated Evaluator** - Now uses visitor pattern
4. ⏳ **Wire up real parser** - When parser is implemented, it can use ANTLR visitor
5. ⏳ **Add type checking** - Use `TypeCheckVisitor` before evaluation
6. ⏳ **Future visitors** - As features are added (macros, conditionals, etc.)
