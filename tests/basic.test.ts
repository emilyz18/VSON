import {compile} from '../src/compiler.js';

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

  test('compiles complex nested ifs and mutations', () => {
    const source = `
      schema User {
        name: integer;
        age: integer;
        toBeRemoved: boolean;
      }

      if (has(User, "name")) {
        add(User, "requiredField", string);

        if (!has(User, "missingField")) {
          if (has(User, "age")) {
            add(User, "missingField", integer);
          }
        }
        addOptional(User, "optionalField", string);
        remove(User, "toBeRemoved");

        if (has(User, "toBeRemoved")) {
          add(User, "shouldNotExist", boolean);
        }
      }
    `;
    const result = compile(source);
    expect(result['User']).toMatchObject({
      type: 'object',
      properties: {
        name: {type: 'integer'},
        age: {type: 'integer'},
        requiredField: {type: 'string'},
        missingField: {type: 'integer'},
        optionalField: {type: 'string'},
      },
      required: ['name', 'age', 'requiredField', 'missingField'],
    });
  });

  test('compiles schema with AND logical expression', () => {
    const source = `
      schema User {
        name: string;
        age: integer;
      }
      
      if (has(User, "name") && has(User, "age")) {
        add(User, "email", string);
        addOptional(User, "phone", string);
      }
    `;
    const result = compile(source);
    expect(result['User']).toMatchObject({
      type: 'object',
      properties: {
        name: {type: 'string'},
        age: {type: 'integer'},
        email: {type: 'string'},
        phone: {type: 'string'},
      },
      required: ['name', 'age', 'email'],
    });
  });

  test('compiles schema with OR logical expression and negation', () => {
    const source = `
      schema User {
        name: string;
        age: integer;
      }
      
      if (!has(User, "email") || !has(User, "phone")) {
        add(User, "status", string);
        addOptional(User, "lastLogin", string);
      }
    `;
    const result = compile(source);
    expect(result['User']).toMatchObject({
      type: 'object',
      properties: {
        name: {type: 'string'},
        age: {type: 'integer'},
        status: {type: 'string'},
        lastLogin: {type: 'string'},
      },
      required: ['name', 'age', 'status'],
    });
  });

  test('compiles schema composition with User[] array field', () => {
    const source = `
      schema User {
        name: string;
      }

      schema Course {
        waitlist: User[];
      }
    `;
    const result = compile(source);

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

  test('compiles schema composition with non-array field', () => {
    const source = `
      schema Address {
        city: string;
      }

      schema User {
        name: string;
        address: Address;
      }
    `;
    const result = compile(source);

    expect(result['User']).toEqual({
      $schema: 'https://json-schema.org/draft/2020-12/schema',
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
    });
  });

  test('compiles nested composition (three levels deep)', () => {
    const source = `
      schema Address {
        city: string;
      }

      schema User {
        name: string;
        address: Address;
      }

      schema Course {
        instructor: User;
        title: string;
      }
    `;
    const result = compile(source);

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
        title: {type: 'string'},
      },
      required: ['instructor', 'title'],
    });
  });

  test('throws for undeclared schema reference', () => {
    const source = `
      schema Course {
        instructor: Professor;
      }
    `;
    expect(() => compile(source)).toThrow(/Schema 'Professor' is not declared/);
  });

  test('throws for schema declared after use (wrong order)', () => {
    const source = `
      schema Course {
        waitlist: User[];
      }

      schema User {
        name: string;
      }
    `;
    expect(() => compile(source)).toThrow(/Schema 'User' is not declared/);
  });
});
