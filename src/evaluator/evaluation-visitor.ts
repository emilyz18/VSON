import {
  Program,
  SchemaDeclaration,
  FieldDeclaration,
  TypeExpression,
  MutableStatement,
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
  };

  /**
   * Entry point: visit the program root and return the evaluation context.
   */
  evaluate(program: Program): EvaluationContext {
    this.context = {schemas: {}};
    this.visitProgram(program);
    return this.context;
  }

  override visitProgram(node: Program): void {
    // Visit all statements (schema declarations)
    for (const statement of node.statements) {
      if (statement.type === 'SchemaDeclaration') {
        this.visitSchemaDeclaration(statement);
      }
      else if (statement.type === 'MutableAdd' || statement.type === 'MutableAddOptional' || statement.type === 'MutableRemove') {
        this.visitMutableStatement(statement);
      }
    }
  }

  /**
   * Mutable state: statements run in source order and modify the schema.
   * - MutableAdd: add a required property.
   * - MutableAddOptional: add an optional property (not in required[]).
   * - MutableRemove: remove the property and its entry in required[].
   */
  override visitMutableStatement(node: MutableStatement): void {
    const schemaState = this.context.schemas[node.schemaName];
    if (!schemaState) {
      throw new Error(`Schema ${node.schemaName} not found`);
    }

    switch (node.type) {
      case 'MutableAdd':
        schemaState.properties[node.fieldName] = this.resolveType(node.fieldType) as object;
        schemaState.required.push(node.fieldName);
        break;
      case 'MutableAddOptional':
        schemaState.properties[node.fieldName] = this.resolveType(node.fieldType) as object;
        break;
      case 'MutableRemove':
        delete schemaState.properties[node.fieldName];
        schemaState.required = schemaState.required.filter(prop => prop !== node.fieldName);
        break;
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
