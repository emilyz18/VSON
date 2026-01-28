import {
  Program,
  SchemaDeclaration,
  FieldDeclaration,
  TypeExpression,
  ComposedType,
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
      let typeDesc = '';
      if (node.fieldType.type === 'TypeExpression') {
        typeDesc = node.fieldType.typeName;
      } else if (node.fieldType.type === 'ComposedType') {
        typeDesc = `(composed) ${node.fieldType.schema}`; // for better error reporting
      } else {
        typeDesc = '(unknown type)';
      }
      throw new Error(
        `Unknown type: ${typeDesc} in field ${node.name}`,
      );
    }

    // Add to properties
    schemaState.properties[node.name] = jsonSchemaType;

    // Add to required if not optional
    if (!node.optional) {
      schemaState.required.push(node.name);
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
  private resolveType(typeExpr: TypeExpression | ComposedType): object | undefined {
    if (typeExpr.type === 'TypeExpression') {
      const typeName = typeExpr.typeName;

      if (!isBuiltinType(typeName)) {
        return undefined;
      }

      return getBuiltinType(typeName);
    } else if (typeExpr.type === 'ComposedType') {
    // Handle composed types (references to other schemas)
    // reference another schema
      return { $ref: `#/schemas/${typeExpr.schema}` };
    }

    return undefined;
  }
}
