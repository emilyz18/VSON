import { VSONLexer } from '../src/lexer/VSONLexer';

describe('Lexer', () => {
  test('lexes basic schema with required primitive fields', () => {
    const source = `
      schema User {
        name: string;
        age: integer;
      }
    `;

    // TODO: modify this once test scaffolding is complete
    const tokens = null;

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