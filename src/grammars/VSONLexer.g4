lexer grammar VSONLexer;

LBRACE: '{';
RBRACE: '}';
LPAREN: '(';
RPAREN: ')';
COLON: ':';
SEMICOLON: ';';
COMMA: ',';
DOUBLE_QUOTE: '"';

STRING: 'string';
INTEGER: 'integer';
FLOAT: 'float';
BOOLEAN: 'boolean';

SCHEMA: 'schema';

MACRO_ADD_OPTIONAL: 'addOptional';
MACRO_ADD: 'add';
MACRO_REMOVE: 'remove';

IDENTIFIER: [A-Z][a-zA-Z]*;
FIELD: [a-z][a-zA-Z]*;

ARGUMENT: [a-zA-Z][a-zA-Z]*;
STRING_ARGUMENT: '"' (~["\\] | '\\' .)* '"';

WS : [ \r\t\n]+ -> skip ;