import { compile } from '../src/index.js';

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
});
