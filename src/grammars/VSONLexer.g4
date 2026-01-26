lexer grammar VSONLexer;

LBRACE: '{';
RBRACE: '}';
COLON: ':';
SEMICOLON: ';';

STRING: 'string';
INTEGER: 'integer';
FLOAT: 'float';
BOOLEAN: 'boolean';

SCHEMA: '@schema';

IDENTIFIER: [A-Z][a-zA-Z]*;
FIELD: [a-z][a-zA-Z]*;

WS : [ \r\t\n]+ -> skip ;