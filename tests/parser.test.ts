import { parse } from '../src/parser/parser';
import { tokenize } from '../src/lexer/lexer';

describe('Parser', () => {
  test('parses basic schema with required primitive fields', () => {
    const source = `
      schema User {
        name: string;
        age: integer;
      }
    `;
    const tokens = tokenize(source);
    const cst = parse(tokens);

    expect(cst).toEqual({
        type: 'program',
        children: [
            {
                type: 'schemadecl',
                children: [
                    {
                        type: 'IDENTIFIER',
                        value: 'User',
                    },
                    {
                        type: 'LBRACE',
                        value: '{',
                    },
                    {
                        type: 'fielddef',
                        children: [
                            {
                                type: 'FIELD',
                                value: 'name',
                            },
                            {
                                type: 'COLON',
                                value: ':',
                            },
                            {
                                type: 'STRING',
                                value: 'string',
                            },
                            {
                                type: 'SEMICOLON',
                                value: ';',
                            },
                            {
                                type: 'FIELD',
                                value: 'age',
                            },
                            {
                                type: 'COLON',
                                value: ':',
                            },
                            {
                                type: 'INTEGER',
                                value: 'integer',
                            },
                            {
                                type: 'SEMICOLON',
                                value: ';',
                            },
                            {
                                type: 'RBRACE',
                                value: '}',
                            },
                        ],
                    },
                    {
                        type: 'fielddef',
                        children: [
                            {
                                type: 'FIELD',
                                value: 'age',
                            },
                            {
                                type: 'COLON',
                                value: ':',
                            },
                            {
                                type: 'INTEGER',
                                value: 'integer',
                            },
                            {
                                type: 'SEMICOLON',
                                value: ';',
                            },
                            {
                                type: 'RBRACE',
                                value: '}',
                            },
                        ],
                    },
                    {
                        type: 'RBRACE',
                        value: '}',
                    },
                ],
            },
            {
                type: 'EOF',
                value: 'EOF',
            },
        ]
    });
  });
});