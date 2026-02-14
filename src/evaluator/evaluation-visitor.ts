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

    switch (node.type) {
      case 'MutateAdd':
        const addType = this.resolveType(node.fieldType);
        if (!addType) {
          throw new Error(
            `Schema reference type '${node.fieldType.typeName}' is not yet supported in add(). ` +
              'Use built-in types: string, integer, float, boolean (or array forms like string[]).',
          );
        }
        schemaState.properties[node.fieldName] = addType;
        schemaState.required.push(node.fieldName);
        break;
      case 'MutateAddOptional':
        const addOptionalType = this.resolveType(node.fieldType);
        if (!addOptionalType) {
          throw new Error(
            `Schema reference type '${node.fieldType.typeName}' is not yet supported in addOptional(). ` +
              'Use built-in types: string, integer, float, boolean (or array forms like string[]).',
          );
        }
        schemaState.properties[node.fieldName] = addOptionalType;
        break;
      case 'MutateRemove':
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
      const t = node.fieldType.typeName;
      throw new Error(
        `Schema reference type '${t}' is not yet supported in field '${node.name}'. ` +
          'Use built-in types: string, integer, float, boolean (or array forms like string[]).',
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

    // Support any array from current base types
    const baseType = getBuiltinType(typeName);
    if (typeExpr.isArray) {
      // currently JavaScript object literal -> later JSON.stringify() to JSON Schema
      return {type: 'array', items: baseType};
    }

    return baseType;
  }
}
