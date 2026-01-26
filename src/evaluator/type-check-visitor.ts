import {
  Program,
  SchemaDeclaration,
  FieldDeclaration,
  ExportStatement,
  TypeExpression,
} from '../ast/ast.js';
import {BaseASTVisitor} from '../ast/visitor.js';
import {isBuiltinType} from '../builtin/builtin.js';

/**
 * Example of another visitor: Type checking/validation.
 * 
 * This demonstrates how the visitor pattern allows you to add
 * new operations without modifying the AST or existing visitors.
 */
export interface ValidationError {
  message: string;
  node: string; // Node type
  location?: {line?: number; column?: number};
}

export class TypeCheckVisitor extends BaseASTVisitor<void> {
  private errors: ValidationError[] = [];
  private declaredSchemas: Set<string> = new Set();

  /**
   * Entry point: check the program and return any validation errors.
   */
  check(program: Program): ValidationError[] {
    this.errors = [];
    this.declaredSchemas.clear();
    this.visitProgram(program);
    return this.errors;
  }

  override visitProgram(node: Program): void {
    // First pass: collect all schema declarations
    for (const statement of node.statements) {
      if (statement.type === 'SchemaDeclaration') {
        this.declaredSchemas.add(statement.name);
      }
    }

    // Second pass: validate everything
    for (const statement of node.statements) {
      if (statement.type === 'SchemaDeclaration') {
        this.visitSchemaDeclaration(statement);
      } else if (statement.type === 'ExportStatement') {
        this.visitExportStatement(statement);
      }
    }
  }

  override visitSchemaDeclaration(node: SchemaDeclaration): void {
    // Check for duplicate schema names
    if (this.declaredSchemas.has(node.name)) {
      // Note: This would only catch duplicates if we track during first pass
      // For now, just validate fields
    }

    // Visit all fields to check their types
    for (const field of node.fields) {
      this.visitFieldDeclaration(field);
    }
  }

  override visitFieldDeclaration(node: FieldDeclaration): void {
    // Validate that the field type is a known builtin type
    const typeName = node.fieldType.typeName;
    if (!isBuiltinType(typeName)) {
      this.errors.push({
        message: `Unknown type "${typeName}" in field "${node.name}"`,
        node: 'FieldDeclaration',
      });
    }
  }

  override visitExportStatement(node: ExportStatement): void {
    // Validate that all exported schemas exist
    for (const schemaName of node.schemaNames) {
      if (!this.declaredSchemas.has(schemaName)) {
        this.errors.push({
          message: `Cannot export undefined schema: ${schemaName}`,
          node: 'ExportStatement',
        });
      }
    }
  }
}
