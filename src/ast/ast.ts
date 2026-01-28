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
export type Statement = SchemaDeclaration;

// Schema declaration: schema User { ... }
export interface SchemaDeclaration extends ASTNode {
  type: 'SchemaDeclaration';
  name: string;
  fields: FieldDeclaration[];
  extends?: string | null; // e.g., 'User' for schema AffiliatedUser @extends User
  checks?: CheckBlock[];   // Validation logic blocks
  macros?: Macro[];        // Schema-level macros
}

// Field declaration: name: string  OR  age?: integer ONLY right now
export interface FieldDeclaration extends ASTNode {
  type: 'FieldDeclaration';
  name: string;
  fieldType: TypeExpression | ComposedType;
  optional: boolean;
  macros?: Macro[]; // Field-level macros/annotations
}

// Type expression: string, integer, etc.
export interface TypeExpression extends ASTNode {
  type: 'TypeExpression';
  typeName: string;
}

// TODO: not yet used, but planned for future features
///////////////////////////////////////////////////////////////

// ComposedType: reference to another schema (for fieldType)
export interface ComposedType extends ASTNode {
  type: 'ComposedType';
  schema: string;
}

// Macro for fields or schemas
// Example: { type: 'Macro', name: 'uuid', args: [] }
export interface Macro extends ASTNode {
  type: 'Macro';
  name: string;
  args: any[];
}

// Check block for validation logic
// Example:
// {
//   type: 'CheckBlock',
//   conditions: [IfCondition, ...]
// }
export interface CheckBlock extends ASTNode {
  type: 'CheckBlock';
  conditions: IfCondition[];
}

// IfCondition for conditional validation
// Example:
// {
//   type: 'IfCondition',
//   left: { type: 'Identifier', name: 'role' },
//   operator: '==',
//   right: { type: 'Literal', value: 'admin' },
//   body: [RequireConstraint, ...]
// }
export interface IfCondition extends ASTNode {
  type: 'IfCondition';
  left: Identifier;
  operator: string;
  right: Literal;
  body: RequireConstraint[];
}

// RequireConstraint for validation requirements
// Example:
// {
//   type: 'RequireConstraint',
//   left: { type: 'Identifier', name: 'age' },
//   operator: '>=',
//   right: { type: 'Literal', value: 18 }
// }
export interface RequireConstraint extends ASTNode {
  type: 'RequireConstraint';
  left: Identifier;
  operator: string;
  right: Literal;
}

// Identifier node for variable/field references
// Example: { type: 'Identifier', name: 'age' }
export interface Identifier extends ASTNode {
  type: 'Identifier';
  name: string;
}

// Literal node for constant values
// Example: { type: 'Literal', value: 18 }
export interface Literal extends ASTNode {
  type: 'Literal';
  value: string | number | boolean;
}

///////////////////////////////////////////////////////////////


export function isSchemaDeclaration(node: ASTNode): node is SchemaDeclaration {
  return node.type === 'SchemaDeclaration';
}

export function isFieldDeclaration(node: ASTNode): node is FieldDeclaration {
  return node.type === 'FieldDeclaration';
}
