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
export type Statement = SchemaDeclaration | ExportStatement;

// Schema declaration: schema User { ... }
export interface SchemaDeclaration extends ASTNode {
  type: 'SchemaDeclaration';
  name: string;
  fields: FieldDeclaration[];
}

// Field declaration: name: string  OR  age?: integer ONLY right now
export interface FieldDeclaration extends ASTNode {
  type: 'FieldDeclaration';
  name: string;
  fieldType: TypeExpression;
  optional: boolean;
}

// Type expression: string, integer, email, etc.
export interface TypeExpression extends ASTNode {
  type: 'TypeExpression';
  typeName: string;
}

// Export statement: export User  OR  export User, Address
export interface ExportStatement extends ASTNode {
  type: 'ExportStatement';
  schemaNames: string[];
}

export function isSchemaDeclaration(node: ASTNode): node is SchemaDeclaration {
  return node.type === 'SchemaDeclaration';
}

export function isExportStatement(node: ASTNode): node is ExportStatement {
  return node.type === 'ExportStatement';
}

export function isFieldDeclaration(node: ASTNode): node is FieldDeclaration {
  return node.type === 'FieldDeclaration';
}
