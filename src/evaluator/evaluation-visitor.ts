import {
  Program,
  SchemaDeclaration,
  FieldDeclaration,
  TypeExpression,
  MutateStatement,
  TopLevelIfStatement,
  // LogicalExpression,
  // NotExpression,
  HasCallExpression,
  ConditionExpression,
} from '../ast/ast.js';
import {BaseASTVisitor} from '../ast/visitor.js';
import {EvaluationContext, SchemaState} from './evaluator.js';
import {getBuiltinType, isBuiltinType} from '../builtin/builtin.js';

/**
 * Visitor that evaluates the AST and builds an EvaluationContext.
 * EvaluationContext is an essential data container for generating JSON Schema.
 *
 * Class created to separates the traversal logic from the evaluation logic,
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

  /**
   * Mutable state: statements run in source order and modify the schema.
   * - MutateAdd: add a required property.
   * - MutateAddOptional: add an optional property (not in required[]).
   * - MutateRemove: remove the property and its entry in required[].
   */
  override visitMutateStatement(node: MutateStatement): void {
    const schemaState = this.context.schemas[node.schemaName];
    if (!schemaState) {
      throw new Error(`Schema ${node.schemaName} not found`);
    }

    const hasField = Object.prototype.hasOwnProperty.call(
      schemaState.properties,
      node.fieldName,
    );

    switch (node.type) {
      case 'MutateAdd':
        if (hasField) {
          throw new Error(
            `Field '${node.fieldName}' already exists in schema '${node.schemaName}'. Use remove() first to replace it.`,
          );
        }
        schemaState.properties[node.fieldName] = this.resolveType(
          node.fieldType,
          'add()',
        );
        schemaState.required.push(node.fieldName);
        break;
      case 'MutateAddOptional':
        if (hasField) {
          throw new Error(
            `Field '${node.fieldName}' already exists in schema '${node.schemaName}'. Use remove() first to replace it.`,
          );
        }
        schemaState.properties[node.fieldName] = this.resolveType(
          node.fieldType,
          'addOptional()',
        );
        break;
      case 'MutateRemove':
        if (!hasField) {
          throw new Error(
            `Field '${node.fieldName}' does not exist in schema '${node.schemaName}'. Cannot remove a field that was not declared.`,
          );
        }
        delete schemaState.properties[node.fieldName];
        schemaState.required = schemaState.required.filter(
          prop => prop !== node.fieldName,
        );
        break;
    }
  }

  override visitTopLevelIfStatement(node: TopLevelIfStatement): void {
    // Evaluate the condition
    const conditionResult = this.evaluateCondition(node.condition);
    if (conditionResult) {
      for (const stmt of node.trueStatements) {
        this.visitStatement(stmt);
      }
    }
  }

  private evaluateCondition(expr: ConditionExpression): boolean {
    switch (expr.type) {
      case 'HasCallExpression':
        return this.evaluateHasCall(expr);
      case 'NotExpression':
        return !this.evaluateCondition(expr.argument);

      case 'LogicalExpression':
        if (expr.operator === '&&') {
          return (
            this.evaluateCondition(expr.left) &&
            this.evaluateCondition(expr.right)
          );
        } else {
          return (
            this.evaluateCondition(expr.left) ||
            this.evaluateCondition(expr.right)
          );
        }

      // TODO: support LiteralExpression, ComparisonExpression if needed
      default:
        return false;
    }
  }

  private evaluateHasCall(expr: HasCallExpression): boolean {
    const schemaState = this.context.schemas[expr.schemaName];
    if (!schemaState) {
      throw new Error(`Schema ${expr.schemaName} not found`);
    }

    return Object.prototype.hasOwnProperty.call(
      schemaState.properties,
      expr.fieldName,
    );
  }

  override visitSchemaDeclaration(node: SchemaDeclaration): void {
    if (this.context.schemas[node.name]) {
      throw new Error(
        `Schema '${node.name}' is already declared. Each schema must have a unique name.`,
      );
    }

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
        'vson semantic error: FieldDeclaration must be visited within a SchemaDeclaration context',
      );
    }

    // Resolve the type to JSON Schema
    const jsonSchemaType = this.resolveType(
      node.fieldType,
      `field '${node.name}'`,
    );

    if (Object.prototype.hasOwnProperty.call(schemaState.properties, node.name)) {
      throw new Error(
        `Duplicate field '${node.name}' in schema '${schemaState.name}'.`,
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
  private resolveType(typeExpr: TypeExpression, context?: string): object {
    const typeName = typeExpr.typeName;
    const baseType = isBuiltinType(typeName)
      ? getBuiltinType(typeName)!
      : this.resolveSchemaRef(typeName, context);

    if (typeExpr.isArray) {
      return {type: 'array', items: baseType};
    }
    return baseType;
  }

  /**
   * Look up a non-builtin type name as a schema reference.
   * Returns the inline object schema, or throws with a helpful error.
   */
  private resolveSchemaRef(typeName: string, context?: string): object {
    const state = this.context.schemas[typeName];
    if (state) {
      const inlineSchema: Record<string, unknown> = {
        type: 'object',
        properties: state.properties,
      };
      if (state.required.length > 0) {
        inlineSchema.required = state.required;
      }
      return inlineSchema;
    }

    // Not found — error with hints
    const where = context ? ` in ${context}` : '';
    const capitalized = typeName.charAt(0).toUpperCase() + typeName.slice(1);
    if (this.context.schemas[capitalized]) {
      throw new Error(
        `Schema names must be PascalCase style. Unknown type '${typeName}'${where}. Did you mean '${capitalized}'?`,
      );
    }

    throw new Error(
      `Schema '${typeName}' is not declared. Declare it before use${where}.`,
    );
  }
}
