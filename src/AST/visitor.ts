import {
  Program,
  SchemaDeclaration,
  FieldDeclaration,
  ExportStatement,
  TypeExpression,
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
  visitFieldDeclaration(node: FieldDeclaration, ...args: any[]): T;
  visitExportStatement(node: ExportStatement): T;
  visitTypeExpression(node: TypeExpression): T;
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

  visitFieldDeclaration(node: FieldDeclaration, ...args: any[]): T {
    // Default: visit the type expression
    this.visitTypeExpression(node.fieldType);
    return undefined as T;
  }

  visitExportStatement(node: ExportStatement): T {
    // Default: no children to visit
    return undefined as T;
  }

  visitTypeExpression(node: TypeExpression): T {
    // Default: leaf node, no children
    return undefined as T;
  }

  // Helper to dispatch to the correct visit method based on node type
  protected visitStatement(statement: SchemaDeclaration | ExportStatement): T {
    if (statement.type === 'SchemaDeclaration') {
      return this.visitSchemaDeclaration(statement);
    } else if (statement.type === 'ExportStatement') {
      return this.visitExportStatement(statement);
    }
    return undefined as T;
  }
}
