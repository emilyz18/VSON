import { tokenize } from '../src/lexer/lexer.js';

describe('Lexer', () => {
  test('lexes basic schema with required primitive fields', () => {
    const source = `
      schema User {
        name: string;
        age: integer;
      }
    `;

    const tokens = tokenize(source);

    expect(tokens).toEqual([
      { type: 'SCHEMA', value: 'schema' },
      { type: 'IDENTIFIER', value: 'User' },
      { type: 'LBRACE', value: '{' },
      { type: 'FIELD', value: 'name' },
      { type: 'COLON', value: ':' },
      { type: 'STRING', value: 'string' },
      { type: 'SEMICOLON', value: ';' },
      { type: 'FIELD', value: 'age' },
      { type: 'COLON', value: ':' },
      { type: 'INTEGER', value: 'integer' },
      { type: 'SEMICOLON', value: ';' },
      { type: 'RBRACE', value: '}' },
    ]);
  });
});
