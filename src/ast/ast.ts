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
export type Statement = SchemaDeclaration | MutableStatement;
export type MutableStatement = MutableAdd | MutableAddOptional | MutableRemove;

// Schema declaration: schema User { ... }
export interface SchemaDeclaration extends ASTNode {
  type: 'SchemaDeclaration';
  name: string;
  fields: FieldDeclaration[];
}

// Mutable statements: add, addOptional, remove
export interface MutableAdd extends ASTNode {
  type: 'MutableAdd';
  schemaName: string;
  fieldName: string;
  fieldType: TypeExpression;
}

export interface MutableAddOptional extends ASTNode {
  type: 'MutableAddOptional';
  schemaName: string;
  fieldName: string;
  fieldType: TypeExpression;
}

export interface MutableRemove extends ASTNode {
  type: 'MutableRemove';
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
}

// Type guards
export function isSchemaDeclaration(node: ASTNode): node is SchemaDeclaration {
  return node.type === 'SchemaDeclaration';
}

export function isMutableStatement(node: ASTNode): node is MutableStatement {
  return node.type === 'MutableAdd' || node.type === 'MutableAddOptional' || node.type === 'MutableRemove';
}

export function isMutableAdd(node: ASTNode): node is MutableAdd {
  return node.type === 'MutableAdd';
}

export function isMutableAddOptional(node: ASTNode): node is MutableAddOptional {
  return node.type === 'MutableAddOptional';
}

export function isMutableRemove(node: ASTNode): node is MutableRemove {
  return node.type === 'MutableRemove';
}

export function isFieldDeclaration(node: ASTNode): node is FieldDeclaration {
  return node.type === 'FieldDeclaration';
}
