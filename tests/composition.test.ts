import {compile} from '../src/compiler.js';

describe('Schema Composition', () => {
  test('compiles schema with a field referencing another schema', () => {
    const result = compile(`
      schema User {
        name: string;
      }
      schema Course {
        instructor: User;
      }
    `);

    expect(result['Course']).toEqual({
      $schema: 'https://json-schema.org/draft/2020-12/schema',
      type: 'object',
      properties: {
        instructor: {
          type: 'object',
          properties: {name: {type: 'string'}},
          required: ['name'],
        },
      },
      required: ['instructor'],
    });
  });

  test('compiles schema with array of schema references', () => {
    const result = compile(`
      schema User {
        name: string;
      }
      schema Course {
        waitlist: User[];
      }
    `);

    expect(result['Course']).toEqual({
      $schema: 'https://json-schema.org/draft/2020-12/schema',
      type: 'object',
      properties: {
        waitlist: {
          type: 'array',
          items: {
            type: 'object',
            properties: {name: {type: 'string'}},
            required: ['name'],
          },
        },
      },
      required: ['waitlist'],
    });
  });

  test('compiles nested schema composition (three levels deep)', () => {
    const result = compile(`
      schema Address {
        city: string;
      }
      schema User {
        name: string;
        address: Address;
      }
      schema Course {
        instructor: User;
      }
    `);

    expect(result['Course']).toEqual({
      $schema: 'https://json-schema.org/draft/2020-12/schema',
      type: 'object',
      properties: {
        instructor: {
          type: 'object',
          properties: {
            name: {type: 'string'},
            address: {
              type: 'object',
              properties: {city: {type: 'string'}},
              required: ['city'],
            },
          },
          required: ['name', 'address'],
        },
      },
      required: ['instructor'],
    });
  });

  test('outputs all declared schemas', () => {
    const result = compile(`
      schema User {
        name: string;
      }
      schema Course {
        instructor: User;
      }
    `);

    expect(Object.keys(result)).toEqual(['User', 'Course']);
    expect(result['User']).toEqual({
      $schema: 'https://json-schema.org/draft/2020-12/schema',
      type: 'object',
      properties: {name: {type: 'string'}},
      required: ['name'],
    });
  });

  test('throws error for undeclared schema reference', () => {
    expect(() =>
      compile(`
      schema Course {
        instructor: Unknown;
      }
    `),
    ).toThrow("Schema 'Unknown' is not declared.");
  });

  test('throws error when schema is referenced before declaration', () => {
    expect(() =>
      compile(`
      schema Course {
        instructor: User;
      }
      schema User {
        name: string;
      }
    `),
    ).toThrow("Schema 'User' is not declared.");
  });

  test('throws error on circular schema references', () => {
    expect(() =>
      compile(`
      schema User {
        course: Course;
      }
      schema Course {
        instructor: User;
      }
    `),
    ).toThrow("Schema 'Course' is not declared.");
  });

  test('compiles schema reference with optional fields', () => {
    const result = compile(`
      schema User {
        name: string;
        nickname: string @optional;
      }
      schema Course {
        instructor: User;
      }
    `);

    const instructor = (result['Course'] as any)?.properties?.instructor;
    expect(instructor).toEqual({
      type: 'object',
      properties: {
        name: {type: 'string'},
        nickname: {type: 'string'},
      },
      required: ['name'],
    });
  });
});
