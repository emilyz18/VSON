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
}

// Type guards
export function isSchemaDeclaration(node: ASTNode): node is SchemaDeclaration {
  return node.type === 'SchemaDeclaration';
}

export function isMutateStatement(node: ASTNode): node is MutateStatement {
  return node.type === 'MutateAdd' || node.type === 'MutateAddOptional' || node.type === 'MutateRemove';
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
