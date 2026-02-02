import {
  Program,
  SchemaDeclaration,
  FieldDeclaration,
  TypeExpression,
  MutateStatement,
  Argument,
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
      else if (statement.type === 'MutateStatement') {
        this.visitMutateStatement(statement);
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

  override visitMutateStatement(node: MutateStatement): void {
    // TODO: check order of args, validate args, and if schema exists?

    // Schema name
    // node.arguments[0].value
    // Field name
    // node.arguments[1].value
    // Type name (if exists)
    // node.arguments[2].value

    // Update schema as needed
    const schemaState = this.context.schemas[node.arguments[0].value]
    switch (node.name) {
      case 'add':
        schemaState.properties[node.arguments[1].value] = this.resolveType({type: 'TypeExpression', typeName: node.arguments[2].value}) as object;
        schemaState.required.push(node.arguments[1].value);
        break;
      case 'addOptional':
        schemaState.properties[node.arguments[1].value] = this.resolveType({type: 'TypeExpression', typeName: node.arguments[2].value}) as object;
        break;
      case 'remove':
        delete schemaState.properties[node.arguments[1].value];
        if (schemaState.required.includes(node.arguments[1].value)) {
          schemaState.required = schemaState.required.filter(prop => prop !== node.arguments[1].value);
        }
        
    }
  }

  override visitArgument(node: Argument): void {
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
