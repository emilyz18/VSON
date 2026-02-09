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

  test('lexes schema with nested schema', () => {
    const source = `
      schema User {
        name: string;
        age: integer;
      }
      
      schema Manager {
        user: User;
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
      {type: 'SCHEMA', value: 'schema'},
      {type: 'IDENTIFIER', value: 'Manager'},
      {type: 'LBRACE', value: '{'},
      {type: 'FIELD', value: 'user'},
      {type: 'COLON', value: ':'},
      {type: 'IDENTIFIER', value: 'User'},
      {type: 'SEMICOLON', value: ';'},
      {type: 'RBRACE', value: '}'},
    ]);
  });

  test('lexes simple top-level if statements', () => {
    const source = `
      schema User {
        name: string;
        age: integer;
      }
      
      if ( !has(User, "name") ) {
        add(User, "name", string);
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
      {type: 'IF', value: 'if'},
      {type: 'LPAREN', value: '('},
      {type: 'NOT', value: '!'},
      {type: 'HAS', value: 'has'},
      {type: 'LPAREN', value: '('},
      {type: 'IDENTIFIER', value: 'User'},
      {type: 'COMMA', value: ','},
      {type: 'DQ_STRING_ARGUMENT', value: '"name"'},
      {type: 'RPAREN', value: ')'},
      {type: 'RPAREN', value: ')'},
      {type: 'LBRACE', value: '{'},
      {type: 'ADD', value: 'add'},
      {type: 'LPAREN', value: '('},
      {type: 'IDENTIFIER', value: 'User'},
      {type: 'COMMA', value: ','},
      {type: 'DQ_STRING_ARGUMENT', value: '"name"'},
      {type: 'COMMA', value: ','},
      {type: 'STRING', value: 'string'},
      {type: 'RPAREN', value: ')'},
      {type: 'SEMICOLON', value: ';'},
      {type: 'RBRACE', value: '}'},
    ]);
  });

test('lexes nested if statements with add', () => {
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
    const tokens = tokenize(source);
    expect(tokens).toEqual([
      {type: 'SCHEMA', value: 'schema'},
      {type: 'IDENTIFIER', value: 'User'},
      {type: 'LBRACE', value: '{'},
      {type: 'FIELD', value: 'name'},
      {type: 'COLON', value: ':'},
      {type: 'INTEGER', value: 'integer'},
      {type: 'SEMICOLON', value: ';'},
      {type: 'RBRACE', value: '}'},
      {type: 'IF', value: 'if'},
      {type: 'LPAREN', value: '('},
      {type: 'HAS', value: 'has'},
      {type: 'LPAREN', value: '('},
      {type: 'IDENTIFIER', value: 'User'},
      {type: 'COMMA', value: ','},
      {type: 'DQ_STRING_ARGUMENT', value: '"name"'},
      {type: 'RPAREN', value: ')'},
      {type: 'RPAREN', value: ')'},
      {type: 'LBRACE', value: '{'},
      {type: 'IF', value: 'if'},
      {type: 'LPAREN', value: '('},
      {type: 'NOT', value: '!'},
      {type: 'HAS', value: 'has'},
      {type: 'LPAREN', value: '('},
      {type: 'IDENTIFIER', value: 'User'},
      {type: 'COMMA', value: ','},
      {type: 'DQ_STRING_ARGUMENT', value: '"missingField"'},
      {type: 'RPAREN', value: ')'},
      {type: 'RPAREN', value: ')'},
      {type: 'LBRACE', value: '{'},
      {type: 'ADD', value: 'add'},
      {type: 'LPAREN', value: '('},
      {type: 'IDENTIFIER', value: 'User'},
      {type: 'COMMA', value: ','},
      {type: 'DQ_STRING_ARGUMENT', value: '"missingField"'},
      {type: 'COMMA', value: ','},
      {type: 'INTEGER', value: 'integer'},
      {type: 'RPAREN', value: ')'},
      {type: 'SEMICOLON', value: ';'},
      {type: 'RBRACE', value: '}'},
      {type: 'RBRACE', value: '}'},
    ]);
  });
  
  test('lexes complex top-level if statements', () => {
    const source = `
      schema User {
        name: string;
        age: integer;
      }

      if ( !has(User, "name") && has(User, "age") || has(User, "email") ) {
        add(User, "name", string);
        addOptional(User, "age", integer);
        remove(User, "email");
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
      {type: 'IF', value: 'if'},
      {type: 'LPAREN', value: '('},
      {type: 'NOT', value: '!'},
      {type: 'HAS', value: 'has'},
      {type: 'LPAREN', value: '('},
      {type: 'IDENTIFIER', value: 'User'},
      {type: 'COMMA', value: ','},
      {type: 'DQ_STRING_ARGUMENT', value: '"name"'},
      {type: 'RPAREN', value: ')'},
      {type: 'AND', value: '&&'},
      {type: 'HAS', value: 'has'},
      {type: 'LPAREN', value: '('},
      {type: 'IDENTIFIER', value: 'User'},
      {type: 'COMMA', value: ','},
      {type: 'DQ_STRING_ARGUMENT', value: '"age"'},
      {type: 'RPAREN', value: ')'},
      {type: 'OR', value: '||'},
      {type: 'HAS', value: 'has'},
      {type: 'LPAREN', value: '('},
      {type: 'IDENTIFIER', value: 'User'},
      {type: 'COMMA', value: ','},
      {type: 'DQ_STRING_ARGUMENT', value: '"email"'},
      {type: 'RPAREN', value: ')'},
      {type: 'RPAREN', value: ')'},
      {type: 'LBRACE', value: '{'},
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
      {type: 'DQ_STRING_ARGUMENT', value: '"age"'},
      {type: 'COMMA', value: ','},
      {type: 'INTEGER', value: 'integer'},
      {type: 'RPAREN', value: ')'},
      {type: 'SEMICOLON', value: ';'},
      {type: 'REMOVE', value: 'remove'},
      {type: 'LPAREN', value: '('},
      {type: 'IDENTIFIER', value: 'User'},
      {type: 'COMMA', value: ','},
      {type: 'DQ_STRING_ARGUMENT', value: '"email"'},
      {type: 'RPAREN', value: ')'},
      {type: 'SEMICOLON', value: ';'},
      {type: 'RBRACE', value: '}'},
    ]);
  });
  
  test('lexes integer array type', () => {
    const source = `
    schema User {
      tags : integer[];
    }
    `;

    const tokens = tokenize(source);
    expect(tokens).toEqual([
      {type: 'SCHEMA', value: 'schema'},
      {type: 'IDENTIFIER', value: 'User'},
      {type: 'LBRACE', value: '{'},
      {type: 'FIELD', value: 'tags'},
      {type: 'COLON', value: ':'},
      {type: 'INTEGER', value: 'integer'},
      {type: 'LBRACKET', value: '['},
      {type: 'RBRACKET', value: ']'},
      {type: 'SEMICOLON', value: ';'},
      {type: 'RBRACE', value: '}'},
    ]);
  });

  test('lexes 3 different array types in succession', () => {
    const source = `
    schema User {
      floatTag: float[];
      stringTag: string[];
      boolTag: boolean[];
    }
    `;

    const tokens = tokenize(source);
    expect(tokens).toEqual([
      {type: 'SCHEMA', value: 'schema'},
      {type: 'IDENTIFIER', value: 'User'},
      {type: 'LBRACE', value: '{'},
      {type: 'FIELD', value: 'floatTag'},
      {type: 'COLON', value: ':'},
      {type: 'FLOAT', value: 'float'},
      {type: 'LBRACKET', value: '['},
      {type: 'RBRACKET', value: ']'},
      {type: 'SEMICOLON', value: ';'},
      {type: 'FIELD', value: 'stringTag'},
      {type: 'COLON', value: ':'},
      {type: 'STRING', value: 'string'},
      {type: 'LBRACKET', value: '['},
      {type: 'RBRACKET', value: ']'},
      {type: 'SEMICOLON', value: ';'},
      {type: 'FIELD', value: 'boolTag'},
      {type: 'COLON', value: ':'},
      {type: 'BOOLEAN', value: 'boolean'},
      {type: 'LBRACKET', value: '['},
      {type: 'RBRACKET', value: ']'},
      {type: 'SEMICOLON', value: ';'},
      {type: 'RBRACE', value: '}'},
    ]);
  });

  test('lexes empty schema', () => {
    const source = `schema Empty { }`;
    const tokens = tokenize(source);
    expect(tokens).toEqual([
      {type: 'SCHEMA', value: 'schema'},
      {type: 'IDENTIFIER', value: 'Empty'},
      {type: 'LBRACE', value: '{'},
      {type: 'RBRACE', value: '}'},
    ]);
  });

  test('lexes all primitive type keywords', () => {
    const source = `
      schema Primitives {
        a: string;
        b: integer;
        c: float;
        d: boolean;
      }
    `;
    const tokens = tokenize(source);
    const types = tokens.filter(t => ['STRING', 'INTEGER', 'FLOAT', 'BOOLEAN'].includes(t.type));
    expect(types.map(t => t.type)).toEqual(['STRING', 'INTEGER', 'FLOAT', 'BOOLEAN']);
    expect(types.map(t => t.value)).toEqual(['string', 'integer', 'float', 'boolean']);
  });

  test('lexes minimal remove statement', () => {
    const source = `remove(User, "field");`;
    const tokens = tokenize(source);
    expect(tokens).toEqual([
      {type: 'REMOVE', value: 'remove'},
      {type: 'LPAREN', value: '('},
      {type: 'IDENTIFIER', value: 'User'},
      {type: 'COMMA', value: ','},
      {type: 'DQ_STRING_ARGUMENT', value: '"field"'},
      {type: 'RPAREN', value: ')'},
      {type: 'SEMICOLON', value: ';'},
    ]);
  });
});
