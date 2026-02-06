import {compile} from '../src/index.js';

describe('SchemaDSL Compiler', () => {
  test('compiles basic schema', () => {
    const source = `
      schema User {
        name: string;
        age: integer;
      }
    `;

    const result = compile(source);

    expect(result['User']).toEqual({
      $schema: 'https://json-schema.org/draft/2020-12/schema',
      type: 'object',
      properties: {
        name: {type: 'string'},
        age: {type: 'integer'},
      },
      required: ['name', 'age'],
    });
  });

  test('compiles schema with optional field', () => {
    const source = `
      schema User {
        name: string;
        age: integer @optional;
      }
    `;
    const result = compile(source);
    expect(result['User']).toMatchObject({
      properties: {
        name: {type: 'string'},
        age: {type: 'integer'},
      },
      required: ['name'],
    });
  });

  test('compiles schema with array type', () => {
    const source = `
      schema Item {
        tags: integer[];
        labels: string[];
      }
    `;
    const result = compile(source);
    expect(result['Item']).toEqual({
      $schema: 'https://json-schema.org/draft/2020-12/schema',
      type: 'object',
      properties: {
        tags: {type: 'array', items: {type: 'integer'}},
        labels: {type: 'array', items: {type: 'string'}},
      },
      required: ['tags', 'labels'],
    });
  });

  test('compiles schema then apply add, addOptional, remove', () => {
    const source = `
      schema User {
        name: string;
        age: integer;
      }
      add(User, "email", string);
      addOptional(User, "nickname", string);
      remove(User, "age");
    `;
    const result = compile(source);
    expect(result['User']).toMatchObject({
      properties: {
        name: {type: 'string'},
        email: {type: 'string'},
        nickname: {type: 'string'},
      },
      required: ['name', 'email'],
    });
  });
});
