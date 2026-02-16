import {parse} from '../src/parser/parser';
import {isSchemaDeclaration} from '../src/ast/ast';

describe('AST Generation', () => {

  it('parses a simple schema', () => {
    const input = `
      schema User {
        name: string;
        age: integer;
      }
    `;
    const ast = parse(input);

    expect(ast).toEqual({
      type: 'Program',
      statements: [
        {
          type: 'SchemaDeclaration',
          name: 'User',
          fields: [
            {
              type: 'FieldDeclaration',
              name: 'name',
              fieldType: {
                type: 'TypeExpression',
                typeName: 'string',
                isArray: false,
              },
              optional: false,
            },
            {
              type: 'FieldDeclaration',
              name: 'age',
              fieldType: {
                type: 'TypeExpression',
                typeName: 'integer',
                isArray: false,
              },
              optional: false,
            },
          ],
        },
      ],
    });
  });

  it('parses a schema with mutate statements', () => {
    const input = `
      schema User {
        name: integer;
        age: integer;
        toBeRemoved: boolean;
      }

      add(User, "requiredField", string);
      addOptional(User, "optionalField", string);
      remove(User, "toBeRemoved");
    `;
    const ast = parse(input);
    expect(ast).toEqual({
      type: 'Program',
      statements: [
        {
          type: 'SchemaDeclaration',
          name: 'User',
          fields: [
            {
              type: 'FieldDeclaration',
              name: 'name',
              fieldType: { type: 'TypeExpression', typeName: 'integer', isArray: false },
              optional: false,
            },
            {
              type: 'FieldDeclaration',
              name: 'age',
              fieldType: { type: 'TypeExpression', typeName: 'integer', isArray: false },
              optional: false,
            },
            {
              type: 'FieldDeclaration',
              name: 'toBeRemoved',
              fieldType: { type: 'TypeExpression', typeName: 'boolean', isArray: false },
              optional: false,
            },
          ],
        },
        {
          type: 'MutateAdd',
          schemaName: 'User',
          fieldName: 'requiredField',
          fieldType: { type: 'TypeExpression', typeName: 'string', isArray: false },
        },
        {
          type: 'MutateAddOptional',
          schemaName: 'User',
          fieldName: 'optionalField',
          fieldType: { type: 'TypeExpression', typeName: 'string', isArray: false },
        },
        {
          type: 'MutateRemove',
          schemaName: 'User',
          fieldName: 'toBeRemoved',
        },
      ],
    });
  });

  it('parses a schema with a top-level if and mutates', () => {
    const input = `
      schema User {
        name: integer;
        age: integer;
        toBeRemoved: boolean;
      }

      if (has(User, "name")) {
        add(User, "requiredField", string);
        addOptional(User, "optionalField", string);
        remove(User, "toBeRemoved");
      }
    `;
    const ast = parse(input);
    expect(ast).toEqual({
      type: 'Program',
      statements: [
        {
          type: 'SchemaDeclaration',
          name: 'User',
          fields: [
            {
              type: 'FieldDeclaration',
              name: 'name',
              fieldType: { type: 'TypeExpression', typeName: 'integer', isArray: false },
              optional: false,
            },
            {
              type: 'FieldDeclaration',
              name: 'age',
              fieldType: { type: 'TypeExpression', typeName: 'integer', isArray: false },
              optional: false,
            },
            {
              type: 'FieldDeclaration',
              name: 'toBeRemoved',
              fieldType: { type: 'TypeExpression', typeName: 'boolean', isArray: false },
              optional: false,
            },
          ],
        },
        {
          type: 'TopLevelIfStatement',
          condition: {
            type: 'HasCallExpression',
            schemaName: 'User',
            fieldName: 'name',
          },
          trueStatements: [
            {
              type: 'MutateAdd',
              schemaName: 'User',
              fieldName: 'requiredField',
              fieldType: { type: 'TypeExpression', typeName: 'string', isArray: false },
            },
            {
              type: 'MutateAddOptional',
              schemaName: 'User',
              fieldName: 'optionalField',
              fieldType: { type: 'TypeExpression', typeName: 'string', isArray: false },
            },
            {
              type: 'MutateRemove',
              schemaName: 'User',
              fieldName: 'toBeRemoved',
            },
          ],
        },
      ],
    });
  });

  it('parses a schema with an if statement with an empty block', () => {
    const input = `
      schema User {
        name: string;
      }

      if (has(User, "name")) {
      }
    `;
    const ast = parse(input);
    expect(ast).toEqual({
      type: 'Program',
      statements: [
        {
          type: 'SchemaDeclaration',
          name: 'User',
          fields: [
            {
              type: 'FieldDeclaration',
              name: 'name',
              fieldType: { type: 'TypeExpression', typeName: 'string', isArray: false },
              optional: false,
            },
          ],
        },
        {
          type: 'TopLevelIfStatement',
          condition: {
            type: 'HasCallExpression',
            schemaName: 'User',
            fieldName: 'name',
          },
          trueStatements: [],
        },
      ],
    });
  });

  it('parses a schema with a negating top-level if', () => {
    const input = `
      schema User {
        name: integer;
        age: integer;
        toBeRemoved: boolean;
      }

      if (!has(User, "name")) {
        add(User, "requiredField", string);
        addOptional(User, "optionalField", string);
        remove(User, "toBeRemoved");
      }
    `;
    const ast = parse(input);
    expect(ast).toEqual({
      type: 'Program',
      statements: [
        {
          type: 'SchemaDeclaration',
          name: 'User',
          fields: [
            {
              type: 'FieldDeclaration',
              name: 'name',
              fieldType: { type: 'TypeExpression', typeName: 'integer', isArray: false },
              optional: false,
            },
            {
              type: 'FieldDeclaration',
              name: 'age',
              fieldType: { type: 'TypeExpression', typeName: 'integer', isArray: false },
              optional: false,
            },
            {
              type: 'FieldDeclaration',
              name: 'toBeRemoved',
              fieldType: { type: 'TypeExpression', typeName: 'boolean', isArray: false },
              optional: false,
            },
          ],
        },
        {
          type: 'TopLevelIfStatement',
          condition: {
            type: 'NotExpression',
            argument: {
              type: 'HasCallExpression',
              schemaName: 'User',
              fieldName: 'name',
            },
          },
          trueStatements: [
            {
              type: 'MutateAdd',
              schemaName: 'User',
              fieldName: 'requiredField',
              fieldType: { type: 'TypeExpression', typeName: 'string', isArray: false },
            },
            {
              type: 'MutateAddOptional',
              schemaName: 'User',
              fieldName: 'optionalField',
              fieldType: { type: 'TypeExpression', typeName: 'string', isArray: false },
            },
            {
              type: 'MutateRemove',
              schemaName: 'User',
              fieldName: 'toBeRemoved',
            },
          ],
        },
      ],
    });
  });

  test('parses AST for nested if statements with add', () => {
    const source = `
      schema User {
        name: integer;
      }

      if (has(User, "name")) {
        if (!has(User, "missingField")) {
          add(User, "missingField", integer);
        }
      }
    `;
    const ast = parse(source);
    expect(ast).toEqual({
      type: 'Program',
      statements: [
        {
          type: 'SchemaDeclaration',
          name: 'User',
          fields: [
            {
              type: 'FieldDeclaration',
              name: 'name',
              fieldType: {type: 'TypeExpression', typeName: 'integer', isArray: false},
              optional: false,
            },
          ],
        },
        {
          type: 'TopLevelIfStatement',
          condition: {
            type: 'HasCallExpression',
            schemaName: 'User',
            fieldName: 'name',
          },
          trueStatements: [
            {
              type: 'TopLevelIfStatement',
              condition: {
                type: 'NotExpression',
                argument: {
                  type: 'HasCallExpression',
                  schemaName: 'User',
                  fieldName: 'missingField',
                },
              },
              trueStatements: [
                {
                  type: 'MutateAdd',
                  schemaName: 'User',
                  fieldName: 'missingField',
                  fieldType: {type: 'TypeExpression', typeName: 'integer', isArray: false},
                },
              ],
            },
          ],
        },
      ],
    });
  });

  it('parses AST with AND logical expression', () => {
    const input = `
      schema User {
        name: string;
        age: integer;
      }
      
      if (has(User, "name") && has(User, "age")) {
        add(User, "email", string);
        addOptional(User, "phone", string);
      }
    `;
    const ast = parse(input);
    expect(ast).toEqual({
      type: 'Program',
      statements: [
        {
          type: 'SchemaDeclaration',
          name: 'User',
          fields: [
            {
              type: 'FieldDeclaration',
              name: 'name',
              fieldType: { type: 'TypeExpression', typeName: 'string', isArray: false },
              optional: false,
            },
            {
              type: 'FieldDeclaration',
              name: 'age',
              fieldType: { type: 'TypeExpression', typeName: 'integer', isArray: false },
              optional: false,
            },
          ],
        },
        {
          type: 'TopLevelIfStatement',
          condition: {
            type: 'LogicalExpression',
            operator: '&&',
            left: {
              type: 'HasCallExpression',
              schemaName: 'User',
              fieldName: 'name',
            },
            right: {
              type: 'HasCallExpression',
              schemaName: 'User',
              fieldName: 'age',
            },
          },
          trueStatements: [
            {
              type: 'MutateAdd',
              schemaName: 'User',
              fieldName: 'email',
              fieldType: { type: 'TypeExpression', typeName: 'string', isArray: false },
            },
            {
              type: 'MutateAddOptional',
              schemaName: 'User',
              fieldName: 'phone',
              fieldType: { type: 'TypeExpression', typeName: 'string', isArray: false },
            },
          ],
        },
      ],
    });
  });

  it('parses AST with OR logical expression and negation', () => {
    const input = `
      schema User {
        name: string;
        age: integer;
      }
      
      if (!has(User, "email") || !has(User, "phone")) {
        add(User, "status", string);
        addOptional(User, "lastLogin", string);
      }
    `;
    const ast = parse(input);
    expect(ast).toEqual({
      type: 'Program',
      statements: [
        {
          type: 'SchemaDeclaration',
          name: 'User',
          fields: [
            {
              type: 'FieldDeclaration',
              name: 'name',
              fieldType: { type: 'TypeExpression', typeName: 'string', isArray: false },
              optional: false,
            },
            {
              type: 'FieldDeclaration',
              name: 'age',
              fieldType: { type: 'TypeExpression', typeName: 'integer', isArray: false },
              optional: false,
            },
          ],
        },
        {
          type: 'TopLevelIfStatement',
          condition: {
            type: 'LogicalExpression',
            operator: '||',
            left: {
              type: 'NotExpression',
              argument: {
                type: 'HasCallExpression',
                schemaName: 'User',
                fieldName: 'email',
              },
            },
            right: {
              type: 'NotExpression',
              argument: {
                type: 'HasCallExpression',
                schemaName: 'User',
                fieldName: 'phone',
              },
            },
          },
          trueStatements: [
            {
              type: 'MutateAdd',
              schemaName: 'User',
              fieldName: 'status',
              fieldType: { type: 'TypeExpression', typeName: 'string', isArray: false },
            },
            {
              type: 'MutateAddOptional',
              schemaName: 'User',
              fieldName: 'lastLogin',
              fieldType: { type: 'TypeExpression', typeName: 'string', isArray: false },
            },
          ],
        },
      ],
    });
  });
});

describe('AST array types and type shapes', () => {
  it('schema field with array type has isArray true and correct typeName', () => {
    const ast = parse(`
      schema Item {
        tags: float[];
      }
    `);
    const stmt = ast.statements[0];
    if (!isSchemaDeclaration(stmt)) throw new Error('expected schema');
    const field = stmt.fields[0];
    expect(field.fieldType.type).toBe('TypeExpression');
    expect(field.fieldType.typeName).toBe('float');
    expect(field.fieldType.isArray).toBe(true);
  });

  it('schema field with optional array has optional true and isArray true', () => {
    const ast = parse(`
      schema Item {
        ids: integer[] @optional;
      }
    `);
    const stmt = ast.statements[0];
    if (!isSchemaDeclaration(stmt)) throw new Error('expected schema');
    const field = stmt.fields[0];
    expect(field.optional).toBe(true);
    expect(field.fieldType.isArray).toBe(true);
    expect(field.fieldType.typeName).toBe('integer');
  });

  it('MutateAdd with array type has fieldType.isArray true', () => {
    const ast = parse(`
      schema User { name: string; }
      add(User, "tags", float[]);
    `);
    const addStmt = ast.statements.find(s => s.type === 'MutateAdd');
    expect(addStmt).toBeDefined();
    if (!addStmt || addStmt.type !== 'MutateAdd')
      throw new Error('expected MutateAdd');
    expect(addStmt.fieldType.typeName).toBe('float');
    expect(addStmt.fieldType.isArray).toBe(true);
  });

  it('MutateAddOptional with array type has fieldType.isArray true', () => {
    const ast = parse(`
      schema User { name: string; }
      addOptional(User, "tags", string[]);
    `);
    const stmt = ast.statements.find(s => s.type === 'MutateAddOptional');
    expect(stmt).toBeDefined();
    if (!stmt || stmt.type !== 'MutateAddOptional')
      throw new Error('expected MutateAddOptional');
    expect(stmt.fieldType.typeName).toBe('string');
    expect(stmt.fieldType.isArray).toBe(true);
  });

  it('non-array schema fields have isArray false', () => {
    const ast = parse(`
      schema User {
        name: string;
        age: integer;
        score: float;
        active: boolean;
      }
    `);
    const stmt = ast.statements[0];
    if (!isSchemaDeclaration(stmt)) throw new Error('expected schema');
    stmt.fields.forEach(f => {
      expect(f.fieldType.isArray).toBe(false);
    });
    expect(stmt.fields.map(f => f.fieldType.typeName)).toEqual([
      'string',
      'integer',
      'float',
      'boolean',
    ]);
  });
});

describe('AST Error Handling', () => {
  describe('Schema Validation Errors', () => {
    test('throws for duplicate field names in schema', () => {
      const source = `
        schema User {
          name: string;
          name: integer;
        }
      `;
      expect(() => parse(source)).toThrow(/duplicate.*field.*name/i);
    });
  });

  describe('Field Reference Validation', () => {

    test('throws for remove statement on non-existent field', () => {
      const source = `
        schema User { name: string; }
        remove(User, "nonExistentField");
      `;
      expect(() => parse(source)).toThrow(/field.*not.*found/i);
    });

    test('throws for adding field that already exists', () => {
      const source = `
        schema User { name: string; }
        add(User, "name", integer);
      `;
      expect(() => parse(source)).toThrow(/field.*already.*exists/i);
    });
  });
});
