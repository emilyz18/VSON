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
export type Statement = SchemaDeclaration | MutateStatement;

// Schema declaration: schema User { ... }
export interface SchemaDeclaration extends ASTNode {
  type: 'SchemaDeclaration';
  name: string;
  fields: FieldDeclaration[];
}

// Built-in mutate call: addOptional(...), add(...), remove(...)
export interface MutateStatement extends ASTNode {
  type: 'MutateStatement';
  name: string;
  arguments: Argument[];
}

// Field declaration: name: string  OR  age?: integer ONLY right now
export interface FieldDeclaration extends ASTNode {
  type: 'FieldDeclaration';
  name: string;
  fieldType: TypeExpression;
  optional: boolean;
}

// Argument: schema name (e.g. User), field name (e.g. "key"), type name (e.g. string)
export interface Argument extends ASTNode {
  type: 'Argument';
  value: string
}

// Type expression: string, integer, etc.
export interface TypeExpression extends ASTNode {
  type: 'TypeExpression';
  typeName: string;
}

export function isSchemaDeclaration(node: ASTNode): node is SchemaDeclaration {
  return node.type === 'SchemaDeclaration';
}

export function isMacro(node: ASTNode): node is MutateStatement {
  return node.type === 'Macro';
}

export function isFieldDeclaration(node: ASTNode): node is FieldDeclaration {
  return node.type === 'FieldDeclaration';
}
