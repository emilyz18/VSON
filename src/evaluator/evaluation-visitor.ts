import {
  Program,
  SchemaDeclaration,
  FieldDeclaration,
  ExportStatement,
  TypeExpression,
} from '../ast/ast.js';
import {BaseASTVisitor} from '../ast/visitor.js';
import {EvaluationContext, SchemaState} from './evaluator.js';
import {getBuiltinType, isBuiltinType} from '../builtin/builtin.js';

/**
 * Visitor that evaluates the AST and builds an EvaluationContext.
 * 
 * This separates the traversal logic from the evaluation logic,
 * making it easier to add new operations (type checking, validation, etc.)
 * without modifying the AST structure.
 */
export class EvaluationVisitor extends BaseASTVisitor<void> {
  private context: EvaluationContext = {
    schemas: {},
    exports: [],
  };

  /**
   * Entry point: visit the program root and return the evaluation context.
   */
  evaluate(program: Program): EvaluationContext {
    this.context = {schemas: {}, exports: []};
    this.visitProgram(program);
    return this.context;
  }

  override visitProgram(node: Program): void {
    // Visit all statements (schema declarations and export statements)
    for (const statement of node.statements) {
      if (statement.type === 'SchemaDeclaration') {
        this.visitSchemaDeclaration(statement);
      } else if (statement.type === 'ExportStatement') {
        this.visitExportStatement(statement);
      }
    }
  }

  override visitSchemaDeclaration(node: SchemaDeclaration): void {
    // Initialize a new schema state
    const schemaState: SchemaState = {
      name: node.name,
      properties: {},
      required: [],
    };

    // Visit all fields to populate properties and required
    for (const field of node.fields) {
      this.visitFieldDeclaration(field, schemaState);
    }

    // Store the completed schema
    this.context.schemas[node.name] = schemaState;
  }

  override visitFieldDeclaration(
    node: FieldDeclaration,
    schemaState?: SchemaState,
  ): void {
    if (!schemaState) {
      throw new Error(
        'FieldDeclaration must be visited within a SchemaDeclaration context',
      );
    }

    // Resolve the type to JSON Schema
    const jsonSchemaType = this.resolveType(node.fieldType);
    if (!jsonSchemaType) {
      throw new Error(
        `Unknown type: ${node.fieldType.typeName} in field ${node.name}`,
      );
    }

    // Add to properties
    schemaState.properties[node.name] = jsonSchemaType;

    // Add to required if not optional
    if (!node.optional) {
      schemaState.required.push(node.name);
    }
  }

  override visitExportStatement(node: ExportStatement): void {
    // Record all exported schema names
    for (const schemaName of node.schemaNames) {
      if (!this.context.schemas[schemaName]) {
        throw new Error(
          `Cannot export undefined schema: ${schemaName}`,
        );
      }
      this.context.exports.push(schemaName);
    }
  }

  override visitTypeExpression(node: TypeExpression): void {
    // Type expressions are visited as part of FieldDeclaration,
    // but we don't need to do anything here since resolution
    // happens in visitFieldDeclaration via resolveType()
  }

  /**
   * Resolve a type expression to its JSON Schema representation.
   */
  private resolveType(typeExpr: TypeExpression): object | undefined {
    const typeName = typeExpr.typeName;

    if (!isBuiltinType(typeName)) {
      return undefined;
    }

    return getBuiltinType(typeName);
  }
}
