// Base node
export interface ASTNode {
  type: string;
}

// Program is the root node containing all statements
export interface Program extends ASTNode {
  type: 'Program';
  statements: Statement[];
}

// Statement types
export type Statement =
  | SchemaDeclaration
  | MutateStatement
  | TopLevelIfStatement;
export type MutateStatement = MutateAdd | MutateAddOptional | MutateRemove;

// Schema declaration: schema User { ... }
export interface SchemaDeclaration extends ASTNode {
  type: 'SchemaDeclaration';
  name: string;
  fields: FieldDeclaration[];
}

// Mutate statements: add, addOptional, remove
export interface MutateAdd extends ASTNode {
  type: 'MutateAdd';
  schemaName: string;
  fieldName: string;
  fieldType: TypeExpression;
}

export interface MutateAddOptional extends ASTNode {
  type: 'MutateAddOptional';
  schemaName: string;
  fieldName: string;
  fieldType: TypeExpression;
}

export interface MutateRemove extends ASTNode {
  type: 'MutateRemove';
  schemaName: string;
  fieldName: string;
}

// Field declaration: name: string  OR  age?: integer ONLY right now
export interface FieldDeclaration extends ASTNode {
  type: 'FieldDeclaration';
  name: string;
  fieldType: TypeExpression;
  optional: boolean;
}

// Type expression: string, integer, etc.
export interface TypeExpression extends ASTNode {
  type: 'TypeExpression';
  typeName: string;
  isArray: boolean;
}

// Top-level if statement (no else for now)
export interface TopLevelIfStatement extends ASTNode {
  type: 'TopLevelIfStatement';
  condition: ConditionExpression;
  trueStatements: Statement[];
}

export type ConditionExpression =
  | LogicalExpression
  | NotExpression
  | FunctionCallExpression
  | LiteralExpression
  | ComparisonExpression;

export interface LogicalExpression extends ASTNode {
  type: 'LogicalExpression';
  operator: '&&' | '||';
  left: ConditionExpression;
  right: ConditionExpression;
}

export interface NotExpression extends ASTNode {
  type: 'NotExpression';
  argument: ConditionExpression;
}

// extendable function call expression for conditions, currently only has() but can add more later
export type FunctionCallExpression = HasCallExpression;

export interface HasCallExpression extends ASTNode {
  type: 'HasCallExpression';
  schemaName: string;
  fieldName: string;
}

// TODO: currently do not have a use case, keeping it here for future extensibility
export interface LiteralExpression extends ASTNode {
  type: 'LiteralExpression';
  value: boolean | number | string;
}

// TODO: currently do not have a use case, keeping it here for future extensibility
export interface ComparisonExpression extends ASTNode {
  type: 'ComparisonExpression';
  operator: '>' | '<' | '>=' | '<=' | '==' | '!=';
  left: ConditionExpression;
  right: ConditionExpression;
}

// Type guards
export function isSchemaDeclaration(node: ASTNode): node is SchemaDeclaration {
  return node.type === 'SchemaDeclaration';
}

export function isMutateStatement(node: ASTNode): node is MutateStatement {
  return (
    node.type === 'MutateAdd' ||
    node.type === 'MutateAddOptional' ||
    node.type === 'MutateRemove'
  );
}

export function isMutateAdd(node: ASTNode): node is MutateAdd {
  return node.type === 'MutateAdd';
}

export function isMutateAddOptional(node: ASTNode): node is MutateAddOptional {
  return node.type === 'MutateAddOptional';
}

export function isMutateRemove(node: ASTNode): node is MutateRemove {
  return node.type === 'MutateRemove';
}

export function isFieldDeclaration(node: ASTNode): node is FieldDeclaration {
  return node.type === 'FieldDeclaration';
}

export function isTopLevelIfStatement(
  node: ASTNode,
): node is TopLevelIfStatement {
  return node.type === 'TopLevelIfStatement';
}

export function isLogicalExpression(node: ASTNode): node is LogicalExpression {
  return node.type === 'LogicalExpression';
}

export function isNotExpression(node: ASTNode): node is NotExpression {
  return node.type === 'NotExpression';
}

export function isFunctionCallExpression(
  node: ASTNode,
): node is FunctionCallExpression {
  return node.type === 'HasCallExpression';
}

export function isLiteralExpression(node: ASTNode): node is LiteralExpression {
  return node.type === 'LiteralExpression';
}

export function isComparisonExpression(
  node: ASTNode,
): node is ComparisonExpression {
  return node.type === 'ComparisonExpression';
}

export function isHasCallExpression(node: ASTNode): node is HasCallExpression {
  return node.type === 'HasCallExpression';
}
