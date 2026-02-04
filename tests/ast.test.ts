import { parse } from '../src/parser/parser.js';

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
});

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
});