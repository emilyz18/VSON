import {
  Program,
  SchemaDeclaration,
  FieldDeclaration,
  TypeExpression,
  MutateStatement,
  Statement,
  TopLevelIfStatement,
  LogicalExpression,
  NotExpression,
  HasCallExpression,
  ConditionExpression,
  LiteralExpression,
  ComparisonExpression,
} from './ast.js';

/**
 * Visitor pattern interface for AST traversal.
 *
 * This allows operations on the AST without modifying the AST node classes.
 * Each visitor implements specific behavior (evaluation, type checking, etc.)
 * while the AST nodes remain simple data structures.
 */
export interface ASTVisitor<T = void> {
  visitProgram(node: Program): T;
  visitSchemaDeclaration(node: SchemaDeclaration): T;
  visitMutateStatement(node: MutateStatement): T;
  visitFieldDeclaration(node: FieldDeclaration, ...args: any[]): T;
  visitTypeExpression(node: TypeExpression): T;

  visitTopLevelIfStatement(node: TopLevelIfStatement): T;
  visitLogicalExpression(node: LogicalExpression): T;
  visitNotExpression(node: NotExpression): T;
  visitHasCallExpression(node: HasCallExpression): T;
  visitLiteralExpression(node: LiteralExpression): T;
  visitComparisonExpression(node: ComparisonExpression): T;
}

/**
 * Base visitor implementation that provides default traversal behavior.
 * Subclasses override specific visit methods to implement custom logic.
 */
export abstract class BaseASTVisitor<T = void> implements ASTVisitor<T> {
  visitProgram(node: Program): T {
    // Default: visit all statements
    for (const statement of node.statements) {
      this.visitStatement(statement);
    }
    return undefined as T;
  }

  visitSchemaDeclaration(node: SchemaDeclaration): T {
    // Default: visit all fields
    for (const field of node.fields) {
      this.visitFieldDeclaration(field);
    }
    return undefined as T;
  }

  visitFieldDeclaration(node: FieldDeclaration, ..._args: any[]): T {
    // Default: visit the type expression
    this.visitTypeExpression(node.fieldType);
    return undefined as T;
  }

  visitMutateStatement(_node: MutateStatement): T {
    // Default: leaf node for mutate statements
    return undefined as T;
  }

  visitTypeExpression(_node: TypeExpression): T {
    // Default: leaf node, no children
    return undefined as T;
  }

  visitTopLevelIfStatement(node: TopLevelIfStatement): T {
    // Default: visit the condition and all trueStatements in the if block
    this.visitConditionExpression(node.condition);
    for (const stmt of node.trueStatements) {
      this.visitStatement(stmt);
    }
    return undefined as T;
  }

  visitLogicalExpression(node: LogicalExpression): T {
    // Default: visit both sides
    this.visitConditionExpression(node.left);
    this.visitConditionExpression(node.right);
    return undefined as T;
  }

  visitNotExpression(node: NotExpression): T {
    // Default: visit the argument
    this.visitConditionExpression(node.argument);
    return undefined as T;
  }

  visitHasCallExpression(_node: HasCallExpression): T {
    // Default: leaf node for has() calls
    return undefined as T;
  }

  // TODO: currently do not have a use case, keeping it here for future extensibility
  visitLiteralExpression(_node: LiteralExpression): T {
    // Default: leaf node
    return undefined as T;
  }

  // TODO: currently do not have a use case, keeping it here for future extensibility
  visitComparisonExpression(node: ComparisonExpression): T {
    // Default: visit both sides
    this.visitConditionExpression(node.left);
    this.visitConditionExpression(node.right);
    return undefined as T;
  }

  // Helper to dispatch to the correct visit method for condition expressions
  protected visitConditionExpression(expr: ConditionExpression): T {
    switch (expr.type) {
      case 'LogicalExpression':
        return this.visitLogicalExpression(expr);
      case 'NotExpression':
        return this.visitNotExpression(expr);
      case 'HasCallExpression':
        return this.visitHasCallExpression(expr);
      case 'LiteralExpression':
        return this.visitLiteralExpression(expr);
      case 'ComparisonExpression':
        return this.visitComparisonExpression(expr);
      default:
        return undefined as T;
    }
  }

  // Helper to dispatch to the correct visit method based on node type
  protected visitStatement(statement: Statement): T {
    // TODO: 
    // the current implementaion allows for schema declaration inside the body of if statements, 
    // which we disallow in the grammar. This is not a problem right now since we only read the 0th schema declaration,
    // but we should add a check to disallow this in the future, and any error handling as appropriate.
    if (statement.type === 'SchemaDeclaration') {
      return this.visitSchemaDeclaration(statement);
    } else if (statement.type === 'TopLevelIfStatement') {
      return this.visitTopLevelIfStatement(statement);
    } else if (
      statement.type === 'MutateAdd' ||
      statement.type === 'MutateAddOptional' ||
      statement.type === 'MutateRemove'
    ) {
      return this.visitMutateStatement(statement);
    }
    return undefined as T;
  }
}
