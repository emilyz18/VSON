import { CharStreams } from 'antlr4ts';
import { VSONLexer } from '../src/lexer/VSONLexer';

describe('Lexer', () => {
  test('lexes basic schema with required primitive fields', () => {
    const source = `
      schema User {
        name: string;
        age: integer;
      }
    `;

    const inputStream = CharStreams.fromString(source);
    const lexer = new VSONLexer(inputStream);
    const allTokens = lexer.getAllTokens();

    const tokens = allTokens
      .filter(t => t.channel === 0) // exclude hidden channel (WS)
      .map(t => ({
        type: lexer.vocabulary.getSymbolicName(t.type) ?? t.text,
        value: t.text,
      }));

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