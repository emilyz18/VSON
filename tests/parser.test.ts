import {parseToCST, parse, type CSTNode} from '../src/parser/parser.js';
import {isSchemaDeclaration} from '../src/ast/ast.js';
import {compile} from '../src/index.js';

describe('Parser', () => {
  test('parses basic schema with required primitive fields', () => {
    const source = `
      schema User {
        name: string;
        age: integer;
      }
    `;

    const cst = parseToCST(source);

    expect(cst).toEqual({
      type: 'program',
      children: [
        {
          type: 'schemadecl',
          children: [
            {type: 'schema', value: 'schema'},
            {type: 'User', value: 'User'},
            {type: '{', value: '{'},
            {
              type: 'fielddef',
              children: [
                {type: 'name', value: 'name'},
                {type: ':', value: ':'},
                {
                  type: 'type',
                  children: [{type: 'string', value: 'string'}],
                },
                {type: ';', value: ';'},
              ],
            },
            {
              type: 'fielddef',
              children: [
                {type: 'age', value: 'age'},
                {type: ':', value: ':'},
                {
                  type: 'type',
                  children: [{type: 'integer', value: 'integer'}],
                },
                {type: ';', value: ';'},
              ],
            },
            {type: '}', value: '}'},
          ],
        },
        {type: '<EOF>', value: '<EOF>'},
      ],
    });
  });

  test('parses schema with optional fields', () => {
    const source = `
      schema User {
        name: string;
        age: integer @optional;
      }
    `;
    const cst = parseToCST(source);

    expect(cst).toEqual({
      type: 'program',
      children: [
        {
          type: 'schemadecl',
          children: [
            {type: 'schema', value: 'schema'},
            {type: 'User', value: 'User'},
            {type: '{', value: '{'},
            {
              type: 'fielddef',
              children: [
                {type: 'name', value: 'name'},
                {type: ':', value: ':'},
                {type: 'type', children: [{type: 'string', value: 'string'}]},
                {type: ';', value: ';'},
              ],
            },
            {
              type: 'fielddef',
              children: [
                {type: 'age', value: 'age'},
                {type: ':', value: ':'},
                {type: 'type', children: [{type: 'integer', value: 'integer'}]},
                {type: '@optional', value: '@optional'},
                {type: ';', value: ';'},
              ],
            },
            {type: '}', value: '}'},
          ],
        },
        {type: '<EOF>', value: '<EOF>'},
      ],
    });
  });

  test('parses mutate statements', () => {
    const source = `
      schema User {
        name: string;
        age: integer;
      }

      add(User, "name", string);
      addOptional(User, 'age', integer);
      remove(User, "name");
    `;

    const cst = parseToCST(source);

    expect(cst).toEqual({
      type: 'program',
      children: [
        {
          type: 'schemadecl',
          children: [
            {type: 'schema', value: 'schema'},
            {type: 'User', value: 'User'},
            {type: '{', value: '{'},
            {
              type: 'fielddef',
              children: [
                {type: 'name', value: 'name'},
                {type: ':', value: ':'},
                {
                  type: 'type',
                  children: [{type: 'string', value: 'string'}],
                },
                {type: ';', value: ';'},
              ],
            },
            {
              type: 'fielddef',
              children: [
                {type: 'age', value: 'age'},
                {type: ':', value: ':'},
                {
                  type: 'type',
                  children: [{type: 'integer', value: 'integer'}],
                },
                {type: ';', value: ';'},
              ],
            },
            {type: '}', value: '}'},
          ],
        },
        {
          type: 'statement',
          children: [
            {
              type: 'mutatestatement',
              children: [
                {
                  type: 'mutateAdd',
                  children: [
                    {type: 'add', value: 'add'},
                    {type: '(', value: '('},
                    {type: 'User', value: 'User'},
                    {type: ',', value: ','},
                    {
                      type: 'string_argument',
                      children: [
                        {type: '"name"', value: '"name"'},
                      ],
                    },
                    {type: ',', value: ','},
                    {
                      type: 'type',
                      children: [{type: 'string', value: 'string'}],
                    },
                    {type: ')', value: ')'},
                    {type: ';', value: ';'},
                  ],
                },
              ],
            },
          ],
        },
        {
          type: 'statement',
          children: [
            {
              type: 'mutatestatement',
              children: [
                {
                  type: 'mutateAddOptional',
                  children: [
                    {type: 'addOptional', value: 'addOptional'},
                    {type: '(', value: '('},
                    {type: 'User', value: 'User'},
                    {type: ',', value: ','},
                    {
                      type: 'string_argument',
                      children: [
                        {type: "'age'", value: "'age'"},
                      ],
                    },
                    {type: ',', value: ','},
                    {
                      type: 'type',
                      children: [{type: 'integer', value: 'integer'}],
                    },
                    {type: ')', value: ')'},
                    {type: ';', value: ';'},
                  ],
                }
              ],
            },
          ],
        },
        {
          type: 'statement',
          children: [
            {
              type: 'mutatestatement',
              children: [
                {
                  type: 'mutateRemove',
                  children: [
                    {type: 'remove', value: 'remove'},
                    {type: '(', value: '('},
                    {type: 'User', value: 'User'},
                    {type: ',', value: ','},
                    {
                      type: 'string_argument',
                      children: [
                        {type: '"name"', value: '"name"'},
                      ],
                    },
                    {type: ')', value: ')'},
                    {type: ';', value: ';'},
                  ],
                },
              ],
            },
          ],
        },
        {type: '<EOF>', value: '<EOF>'},
      ],
    });
  });

  test('parses simple top-level if statements', () => {
    const source = `
      schema User {
        name: string;
        age: integer;
      }
      
      if ( !has(User, "name") ) {
        add(User, "name", string);
      }
    `;
    const cst = parseToCST(source);
    expect(cst).toEqual({
      type: 'program',
      children: [
        {
          type: 'schemadecl',
          children: [
            {type: 'schema', value: 'schema'},
            {type: 'User', value: 'User'},
            {type: '{', value: '{'},
            {
              type: 'fielddef',
              children: [
                {type: 'name', value: 'name'},
                {type: ':', value: ':'},
                {type: 'type', children: [{type: 'string', value: 'string'}]},
                {type: ';', value: ';'},
              ],
            },
            {
              type: 'fielddef',
              children: [
                {type: 'age', value: 'age'},
                {type: ':', value: ':'},
                {type: 'type', children: [{type: 'integer', value: 'integer'}]},
                {type: ';', value: ';'},
              ],
            },
            {type: '}', value: '}'},
          ],
        },
        {
          type: 'statement',
          children: [
            {
              type: 'toplevelifstatement',
              children: [
                {type: 'if', value: 'if'},
                {type: '(', value: '('},
                {
                  type: 'hasCondition',
                  children: [
                    {
                      type: 'hasConditionAtom',
                      children: [
                        {type: '!', value: '!'},
                        {type: 'has', value: 'has'},
                        {type: '(', value: '('},
                        {type: 'User', value: 'User'},
                        {type: ',', value: ','},
                        {
                          type: 'string_argument',
                          children: [
                            {type: '"name"', value: '"name"'},
                          ],
                        },
                        {type: ')', value: ')'},
                      ],
                    },
                  ],
                },
                {type: ')', value: ')'},
                {type: '{', value: '{'},
                {
                  type: 'statement',
                  children: [
                    {
                      type: 'mutatestatement',
                      children: [
                        {
                          type: 'mutateAdd',
                          children: [
                            {type: 'add', value: 'add'},
                            {type: '(', value: '('},
                            {type: 'User', value: 'User'},
                            {type: ',', value: ','},
                            {
                              type: 'string_argument',
                              children: [
                                {type: '"name"', value: '"name"'},
                              ],
                            },
                            {type: ',', value: ','},
                            {
                              type: 'type',
                              children: [
                                {type: 'string', value: 'string'},
                              ],
                            },
                            {type: ')', value: ')'},
                            {type: ';', value: ';'},
                          ],
                        },
                      ],
                    },
                  ],
                },
                {type: '}', value: '}'},
              ],
            },
          ],
        },
        {type: '<EOF>', value: '<EOF>'},
      ],
    });
  });

  test('parses complex top-level if statements', () => {
    const source = `
      schema User {
        name: string;
        age: integer;
      }
      if ( !has(User, "name") && has(User, "age") ) {
        add(User, "name", string);
        addOptional(User, "age", integer);
        remove(User, "email");
      }
    `;
    const cst = parseToCST(source);

    expect(cst).toEqual({
      type: 'program',
      children: [
        {
          type: 'schemadecl',
          children: [
            {type: 'schema', value: 'schema'},
            {type: 'User', value: 'User'},
            {type: '{', value: '{'},
            {
              type: 'fielddef',
              children: [
                {type: 'name', value: 'name'},
                {type: ':', value: ':'},
                {type: 'type', children: [{type: 'string', value: 'string'}]},
                {type: ';', value: ';'},
              ],
            },
            {
              type: 'fielddef',
              children: [
                {type: 'age', value: 'age'},
                {type: ':', value: ':'},
                {type: 'type', children: [{type: 'integer', value: 'integer'}]},
                {type: ';', value: ';'},
              ],
            },
            {type: '}', value: '}'},
          ],
        },
        {
          type: 'statement',
          children: [
            {
              type: 'toplevelifstatement',
              children: [
                {type: 'if', value: 'if'},
                {type: '(', value: '('},
                {
                  type: 'hasCondition',
                  children: [
                    {
                      type: 'hasConditionAtom',
                      children: [
                        {type: '!', value: '!'},
                        {type: 'has', value: 'has'},
                        {type: '(', value: '('},
                        {type: 'User', value: 'User'},
                        {type: ',', value: ','},
                        {
                          type: 'string_argument',
                          children: [{type: '"name"', value: '"name"'}],
                        },
                        {type: ')', value: ')'},
                      ],
                    },
                    {type: '&&', value: '&&'},
                    {
                      type: 'hasConditionAtom',
                      children: [
                        {type: 'has', value: 'has'},
                        {type: '(', value: '('},
                        {type: 'User', value: 'User'},
                        {type: ',', value: ','},
                        {
                          type: 'string_argument',
                          children: [{type: '"age"', value: '"age"'}],
                        },
                        {type: ')', value: ')'},
                      ],
                    },
                  ],
                },
                {type: ')', value: ')'},
                {type: '{', value: '{'},
                {
                  type: 'statement',
                  children: [
                    {
                      type: 'mutatestatement',
                      children: [
                        {
                          type: 'mutateAdd',
                          children: [
                            {type: 'add', value: 'add'},
                            {type: '(', value: '('},
                            {type: 'User', value: 'User'},
                            {type: ',', value: ','},
                            {
                              type: 'string_argument',
                              children: [{type: '"name"', value: '"name"'}],
                            },
                            {type: ',', value: ','},
                            {
                              type: 'type',
                              children: [{type: 'string', value: 'string'}],
                            },
                            {type: ')', value: ')'},
                            {type: ';', value: ';'},
                          ],
                        },
                      ],
                    },
                  ],
                },
                {
                  type: 'statement',
                  children: [
                    {
                      type: 'mutatestatement',
                      children: [
                        {
                          type: 'mutateAddOptional',
                          children: [
                            {type: 'addOptional', value: 'addOptional'},
                            {type: '(', value: '('},
                            {type: 'User', value: 'User'},
                            {type: ',', value: ','},
                            {
                              type: 'string_argument',
                              children: [{type: '"age"', value: '"age"'}],
                            },
                            {type: ',', value: ','},
                            {
                              type: 'type',
                              children: [{type: 'integer', value: 'integer'}],
                            },
                            {type: ')', value: ')'},
                            {type: ';', value: ';'},
                          ],
                        },
                      ],
                    },
                  ],
                },
                {
                  type: 'statement',
                  children: [
                    {
                      type: 'mutatestatement',
                      children: [
                        {
                          type: 'mutateRemove',
                          children: [
                            {type: 'remove', value: 'remove'},
                            {type: '(', value: '('},
                            {type: 'User', value: 'User'},
                            {type: ',', value: ','},
                            {
                              type: 'string_argument',
                              children: [{type: '"email"', value: '"email"'}],
                            },
                            {type: ')', value: ')'},
                            {type: ';', value: ';'},
                          ],
                        },
                      ],
                    },
                  ],
                },
                {type: '}', value: '}'},
              ],
            },
          ],
        },
        {type: '<EOF>', value: '<EOF>'},
      ],
    });
  });

  test('parses nested if statements with add', () => {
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
    const cst = parseToCST(source);
    expect(cst).toEqual({
      type: 'program',
      children: [
        {
          type: 'schemadecl',
          children: [
            {type: 'schema', value: 'schema'},
            {type: 'User', value: 'User'},
            {type: '{', value: '{'},
            {
              type: 'fielddef',
              children: [
                {type: 'name', value: 'name'},
                {type: ':', value: ':'},
                {type: 'type', children: [
                  {type: 'integer', value: 'integer'}
                ]},
                {type: ';', value: ';'},
              ],
            },
            {type: '}', value: '}'},
          ],
        },
        {
          type: 'statement',
          children: [
            {
              type: 'toplevelifstatement',
              children: [
                {type: 'if', value: 'if'},
                {type: '(', value: '('},
                {
                  type: 'hasCondition',
                  children: [
                    {
                      type: 'hasConditionAtom',
                      children: [
                        {type: 'has', value: 'has'},
                        {type: '(', value: '('},
                        {type: 'User', value: 'User'},
                        {type: ',', value: ','},
                        {
                          type: 'string_argument',
                          children: [{type: '"name"', value: '"name"'}],
                        },
                        {type: ')', value: ')'},
                      ],
                    },
                  ],
                },
                {type: ')', value: ')'},
                {type: '{', value: '{'},
                {
                  type: 'statement',
                  children: [
                    {
                      type: 'toplevelifstatement',
                      children: [
                        {type: 'if', value: 'if'},
                        {type: '(', value: '('},
                        {
                          type: 'hasCondition',
                          children: [
                            {
                              type: 'hasConditionAtom',
                              children: [
                                {type: '!', value: '!'},
                                {type: 'has', value: 'has'},
                                {type: '(', value: '('},
                                {type: 'User', value: 'User'},
                                {type: ',', value: ','},
                                {
                                  type: 'string_argument',
                                  children: [{type: '"missingField"', value: '"missingField"'}],
                                },
                                {type: ')', value: ')'},
                              ],
                            },
                          ],
                        },
                        {type: ')', value: ')'},
                        {type: '{', value: '{'},
                        {
                          type: 'statement',
                          children: [
                            {
                              type: 'mutatestatement',
                              children: [
                                {
                                  type: 'mutateAdd',
                                  children: [
                                    {type: 'add', value: 'add'},
                                    {type: '(', value: '('},
                                    {type: 'User', value: 'User'},
                                    {type: ',', value: ','},
                                    {type: 'string_argument', children: [
                                      {type: '"missingField"', value: '"missingField"'}
                                    ]},
                                    {type: ',', value: ','},
                                    {type: 'type', children: [
                                      {type: 'integer', value: 'integer'}
                                    ]},
                                    {type: ')', value: ')'},
                                    {type: ';', value: ';'},
                                  ],
                                },
                              ],
                            },
                          ],
                        },
                        {type: '}', value: '}'},
                      ],
                    },
                  ],
                },
                {type: '}', value: '}'},
              ],
            },
          ],
        },
        {type: '<EOF>', value: '<EOF>'},
      ],
    });
  });

  test('parses schema with nested schema', () => {
    const source = `
      schema User {
        name: string;
        age: integer;
      }
      
      schema Manager {
        user: User;
      }
    `;

    const cst = parseToCST(source);

    expect(cst).toEqual({
      type: 'program',
      children: [
        {
          type: 'schemadecl',
          children: [
            {type: 'schema', value: 'schema'},
            {type: 'User', value: 'User'},
            {type: '{', value: '{'},
            {
              type: 'fielddef',
              children: [
                {type: 'name', value: 'name'},
                {type: ':', value: ':'},
                {type: 'type', children: [{type: 'string', value: 'string'}]},
                {type: ';', value: ';'},
              ],
            },
            {
              type: 'fielddef',
              children: [
                {type: 'age', value: 'age'},
                {type: ':', value: ':'},
                {type: 'type', children: [{type: 'integer', value: 'integer'}]},
                {type: ';', value: ';'},
              ],
            },
            {type: '}', value: '}'},
          ],
        },
        {
          type: 'schemadecl',
          children: [
            {type: 'schema', value: 'schema'},
            {type: 'Manager', value: 'Manager'},
            {type: '{', value: '{'},
            {
              type: 'fielddef',
              children: [
                {type: 'user', value: 'user'},
                {type: ':', value: ':'},
                {type: 'type', children: [{type: 'User', value: 'User'}]},
                {type: ';', value: ';'},
              ],
            },
            {type: '}', value: '}'},
          ],
        },
        {type: '<EOF>', value: '<EOF>'},
      ],
    });
  });

  test('parses schema with array type in field', () => {
    const source = `
      schema User {
        name: string;
        tags: float[];
      }
    `;
    const cst = parseToCST(source);

    const schemadecl = cst.children?.[0] as CSTNode | undefined;
    const fielddefTags = schemadecl?.children?.find(
      (c: CSTNode) =>
        c.type === 'fielddef' &&
        c.children?.some((cc: CSTNode) => cc.value === 'tags'),
    ) as CSTNode | undefined;
    expect(fielddefTags).toBeDefined();
    const typeNode = fielddefTags?.children?.find(
      (c: CSTNode) => c.type === 'type',
    ) as CSTNode | undefined;
    expect(typeNode?.children?.map((c: CSTNode) => c.value)).toEqual([
      'float',
      '[',
      ']',
    ]);
  });

  test('parses mutate add with array type', () => {
    const source = `
      schema User { name: string; }
      add(User, "tags", float[]);
    `;
    const cst = parseToCST(source);

    function findInCST(node: CSTNode | undefined, type: string): CSTNode | undefined {
      if (!node) return undefined;
      if (node.type === type) return node;
      for (const c of node.children ?? []) {
        const found = findInCST(c, type);
        if (found) return found;
      }
      return undefined;
    }
    const mutateStmt = findInCST(cst, 'mutatestatement') as CSTNode | undefined;
    const mutateAdd = mutateStmt?.children?.find(
      (c: CSTNode) => c.type === 'mutateAdd',
    ) as CSTNode | undefined;
    const typeNode = mutateAdd?.children?.find(
      (c: CSTNode) => c.type === 'type',
    ) as CSTNode | undefined;
    expect(typeNode?.children?.map((c: CSTNode) => c.value)).toEqual([
      'float',
      '[',
      ']',
    ]);
  });

  test('parse() returns AST with array type in schema field', () => {
    const source = `
      schema User {
        name: string;
        tags: float[];
      }
    `;
    const ast = parse(source);

    const stmt = ast.statements[0];
    if (!isSchemaDeclaration(stmt))
      throw new Error('expected SchemaDeclaration');
    const tagsField = stmt.fields.find(f => f.name === 'tags');
    expect(tagsField).toEqual({
      type: 'FieldDeclaration',
      name: 'tags',
      fieldType: {type: 'TypeExpression', typeName: 'float', isArray: true},
      optional: false,
    });
  });

  test('parse() returns AST with optional array field', () => {
    const source = `
      schema User {
        ids: integer[] @optional;
      }
    `;
    const ast = parse(source);

    const stmt = ast.statements[0];
    if (!isSchemaDeclaration(stmt))
      throw new Error('expected SchemaDeclaration');
    const field = stmt.fields[0];
    expect(field.fieldType).toEqual({
      type: 'TypeExpression',
      typeName: 'integer',
      isArray: true,
    });
    expect(field.optional).toBe(true);
  });

  test('parse() returns AST with array type in mutate add', () => {
    const source = `
      schema User { name: string; }
      add(User, "tags", float[]);
    `;
    const ast = parse(source);

    const mutateAdd = ast.statements.find(
      (s: {type: string}) => s.type === 'MutateAdd',
    );
    expect(mutateAdd).toEqual({
      type: 'MutateAdd',
      schemaName: 'User',
      fieldName: 'tags',
      fieldType: {type: 'TypeExpression', typeName: 'float', isArray: true},
    });
  });
});

describe('Parser Error Handling', () => {
  describe('Field Level Errors', () => {
    test('throws for missing semicolon in field definition', () => {
      const source = `
        schema User {
          name: string;
          age: integer
          toBeRemoved: boolean @optional;
        }
      `;
      expect(() => parse(source)).toThrow(/got 'toBeRemoved', expected ';'/);
    });

    test('compile() throws for unknown field type in schema', () => {
      const source = `
        schema User {
          name: string;
          ref: User;
        }
      `;
      expect(() => compile(source)).toThrow(/Schema reference type .* is not yet supported/);
    });
  });

  describe('Schema Level Errors', () => {
    test('throws for missing opening brace in schema', () => {
      const source = `
        schema User
          name: string;
        }
      `;
      expect(() => parse(source)).toThrow(/missing.*'{'/i);
    });

    test('throws for missing closing brace in schema', () => {
      const source = `
        schema User {
          name: string;
      `;
      expect(() => parse(source)).toThrow(/missing.*'}'/i);
    });

    test('throws for schema name starting with lowercase', () => {
      const source = `
        schema user {
          name: string;
        }
      `;
      expect(() => parse(source)).toThrow(/schema reference type must start with a capital letter/i);
    });

    test('throws for empty schema definition', () => {
      const source = `
        schema User {
        }
      `;
      expect(() => parse(source)).toThrow(/expected.*field/i);
    });

    test('throws for missing schema keyword', () => {
      const source = `
        User {
          name: string;
        }
      `;
      expect(() => parse(source)).toThrow(/got.*User/i);
    });

    test('throws for empty program (no schemas)', () => {
      const source = ``;
      expect(() => parse(source)).toThrow(/got '<EOF>'/i);
    });
  });

  describe('Conditional Errors', () => {
    test('throws for missing opening parenthesis in if condition', () => {
      const source = `
        schema User { name: string; }
        if has(User, "name") {
          add(User, "age", integer);
        }
      `;
      expect(() => parse(source)).toThrow(/missing.*'\('/i);
    });

    test('throws for missing closing parenthesis in if condition', () => {
      const source = `
        schema User { name: string; }
        if (has(User, "name") {
          add(User, "age", integer);
        }
      `;
      expect(() => parse(source)).toThrow(/missing.*'\)'/i);
    });

    test('throws for missing opening brace in if body', () => {
      const source = `
        schema User { name: string; }
        if (has(User, "name"))
          add(User, "age", integer);
        }
      `;
      expect(() => parse(source)).toThrow(/missing.*'{'/i);
    });

    test('throws for malformed has() call - missing parentheses', () => {
      const source = `
        schema User { name: string; }
        if (has User, "name") {
          add(User, "age", integer);
        }
      `;
      expect(() => parse(source)).toThrow(/missing.*'\('/i);
    });

    test('throws for malformed has() call - missing comma', () => {
      const source = `
        schema User { name: string; }
        if (has(User "name")) {
          add(User, "age", integer);
        }
      `;
      expect(() => parse(source)).toThrow(/missing.*','/i);
    });

    test('throws for invalid logical operator', () => {
      const source = `
        schema User { name: string; age: integer; }
        if (has(User, "name") & has(User, "age")) {
          add(User, "email", string);
        }
      `;
      expect(() => parse(source)).toThrow(/expected.*'&&'.*'\|\|'/i);
    });
  });

  describe('Mutate Statement Errors', () => {
    test('throws for missing opening parenthesis in add statement', () => {
      const source = `
        schema User { name: string; }
        add User, "age", integer);
      `;
      expect(() => parse(source)).toThrow(/missing.*'\('/i);
    });

    test('throws for missing closing parenthesis in add statement', () => {
      const source = `
        schema User { name: string; }
        add(User, "age", integer;
      `;
      expect(() => parse(source)).toThrow(/missing.*'\)'/i);
    });

    test('throws for missing semicolon in add statement', () => {
      const source = `
        schema User { name: string; }
        add(User, "age", integer)
      `;
      expect(() => parse(source)).toThrow(/missing.*';'/i);
    });

    test('throws for missing comma in add statement', () => {
      const source = `
        schema User { name: string; }
        add(User "age" integer);
      `;
      expect(() => parse(source)).toThrow(/missing.*','/i);
    });

    test('throws for too few arguments in add statement', () => {
      const source = `
        schema User { name: string; }
        add(User, "age");
      `;
      expect(() => parse(source)).toThrow(/expected.*type/i);
    });

    test('throws for missing schema name in remove statement', () => {
      const source = `
        schema User { name: string; }
        remove(, "name");
      `;
      expect(() => parse(source)).toThrow(/missing.*IDENTIFIER/i);
    });

    test('throws for malformed string argument', () => {
      const source = `
        schema User { name: string; }
        add(User, name, string);
      `;
      expect(() => parse(source)).toThrow(/expected.*argument.*string/i);
    });

    test('compile() throws for unknown type in mutate add', () => {
      const source = `
        schema User { name: string; }
        add(User, "ref", User);
      `;
      expect(() => compile(source)).toThrow(/Schema reference type .* is not yet supported/);
    });
  });
});
