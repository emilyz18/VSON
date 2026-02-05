import { parse } from '../src/parser/parser.js';

describe('AST Error Handling', () => {
  it('throws an error on unknown field type', () => {
    const input = `
      schema User {
        name: mysterytype;
      }
    `;
    expect(() => parse(input)).toThrow();
  });
});

describe('AST Generation', () => {
  it('returns an empty AST on empty input', () => {
    const input = '';
    const ast = parse(input);
    expect(ast).toEqual({ type: 'Program', statements: [] });
  });
  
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
              fieldType: { type: 'TypeExpression', typeName: 'string' },
              optional: false,
            },
            {
              type: 'FieldDeclaration',
              name: 'age',
              fieldType: { type: 'TypeExpression', typeName: 'integer' },
              optional: false,
            },
          ],
        },
      ],
    });
  });

  it('Mutable state: parses schema', () => {
    const input = `
      schema User {
        name: string;
        age: integer;
      }
      add(User, "name", string);
      addOptional(User, "age", integer);
      remove(User, "name");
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
              fieldType: { type: 'TypeExpression', typeName: 'string' },
              optional: false,
            },
            {
              type: 'FieldDeclaration',
              name: 'age',
              fieldType: { type: 'TypeExpression', typeName: 'integer' },
              optional: false,
            },
          ],
        },
        {
          type: 'MutableAdd',
          schemaName: 'User',
          fieldName: 'name',
          fieldType: { type: 'TypeExpression', typeName: 'string' },
        },
        {
          type: 'MutableAddOptional',
          schemaName: 'User',
          fieldName: 'age',
          fieldType: { type: 'TypeExpression', typeName: 'integer' },
        },
        {
          type: 'MutableRemove',
          schemaName: 'User',
          fieldName: 'name',
        },
      ],
    });
  });
});


describe('AST Error Handling', () => {

  beforeEach(() => {
    jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });
  
  it('throws an error on empty input', () => {
    const input = '';
    expect(() => parse(input)).toThrow();
  });

  it('throws an error on unknown field type', () => {
    const input = `
      schema User {
        name: mysterytype;
      }
    `;
    expect(() => parse(input)).toThrow();
  });

  it('Mutable state: throws an error on unknown field type', () => {
    const input = `
      schema User {
        name: string;
      }
      add(User, "requiredField", mysteryType);
    `;
    expect(() => parse(input)).toThrow();
  });

  it('Mutable state: throws an error for invalid schema name', () => {
    const input = `
      schema User {
        name: string;
      }
      add(unknown, "requiredField", string);
    `;
    expect(() => parse(input)).toThrow();
  });
});