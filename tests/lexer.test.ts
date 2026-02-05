import {tokenize} from '../src/lexer/lexer.js';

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
      {type: 'SCHEMA', value: 'schema'},
      {type: 'IDENTIFIER', value: 'User'},
      {type: 'LBRACE', value: '{'},
      {type: 'FIELD', value: 'name'},
      {type: 'COLON', value: ':'},
      {type: 'STRING', value: 'string'},
      {type: 'SEMICOLON', value: ';'},
      {type: 'FIELD', value: 'age'},
      {type: 'COLON', value: ':'},
      {type: 'INTEGER', value: 'integer'},
      {type: 'SEMICOLON', value: ';'},
      {type: 'RBRACE', value: '}'},
    ]);
  });

  test('lexes optional fields', () => {
    const source = `
      schema User {
        name: string;
        age: integer @optional;
      }
    `;
    const tokens = tokenize(source);
    expect(tokens).toEqual([
      {type: 'SCHEMA', value: 'schema'},
      {type: 'IDENTIFIER', value: 'User'},
      {type: 'LBRACE', value: '{'},
      {type: 'FIELD', value: 'name'},
      {type: 'COLON', value: ':'},
      {type: 'STRING', value: 'string'},
      {type: 'SEMICOLON', value: ';'},
      {type: 'FIELD', value: 'age'},
      {type: 'COLON', value: ':'},
      {type: 'INTEGER', value: 'integer'},
      {type: 'OPTIONAL', value: '@optional'},
      {type: 'SEMICOLON', value: ';'},
      {type: 'RBRACE', value: '}'},
    ]);
  });

  test('lexes mutate statements', () => {
    const source = `
      schema User {
        name: string;
        age: integer;
      }

      add(User, "name", string);
      addOptional(User, 'age', integer);
      remove(User, "name");
    `;

    const tokens = tokenize(source);
    expect(tokens).toEqual([
      {type: 'SCHEMA', value: 'schema'},
      {type: 'IDENTIFIER', value: 'User'},
      {type: 'LBRACE', value: '{'},
      {type: 'FIELD', value: 'name'},
      {type: 'COLON', value: ':'},
      {type: 'STRING', value: 'string'},
      {type: 'SEMICOLON', value: ';'},
      {type: 'FIELD', value: 'age'},
      {type: 'COLON', value: ':'},
      {type: 'INTEGER', value: 'integer'},
      {type: 'SEMICOLON', value: ';'},
      {type: 'RBRACE', value: '}'},
      {type: 'ADD', value: 'add'},
      {type: 'LPAREN', value: '('},
      {type: 'IDENTIFIER', value: 'User'},
      {type: 'COMMA', value: ','},
      {type: 'DQ_STRING_ARGUMENT', value: '"name"'},
      {type: 'COMMA', value: ','},
      {type: 'STRING', value: 'string'},
      {type: 'RPAREN', value: ')'},
      {type: 'SEMICOLON', value: ';'},
      {type: 'ADD_OPTIONAL', value: 'addOptional'},
      {type: 'LPAREN', value: '('},
      {type: 'IDENTIFIER', value: 'User'},
      {type: 'COMMA', value: ','},
      {type: 'SQ_STRING_ARGUMENT', value: "'age'"},
      {type: 'COMMA', value: ','},
      {type: 'INTEGER', value: 'integer'},
      {type: 'RPAREN', value: ')'},
      {type: 'SEMICOLON', value: ';'},
      {type: 'REMOVE', value: 'remove'},
      {type: 'LPAREN', value: '('},
      {type: 'IDENTIFIER', value: 'User'},
      {type: 'COMMA', value: ','},
      {type: 'DQ_STRING_ARGUMENT', value: '"name"'},
      {type: 'RPAREN', value: ')'},
      {type: 'SEMICOLON', value: ';'},
    ]);
  });
});
