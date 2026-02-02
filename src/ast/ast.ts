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
export type Statement = SchemaDeclaration | Macro;

// Schema declaration: schema User { ... }
export interface SchemaDeclaration extends ASTNode {
  type: 'SchemaDeclaration';
  name: string;
  fields: FieldDeclaration[];
}

// Macro call: addOptional(...), add(...), remove(...)
export interface Macro extends ASTNode {
  type: 'Macro';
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

export function isMacro(node: ASTNode): node is Macro {
  return node.type === 'Macro';
}

export function isFieldDeclaration(node: ASTNode): node is FieldDeclaration {
  return node.type === 'FieldDeclaration';
}
