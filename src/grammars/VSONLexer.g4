lexer grammar VSONLexer;

LBRACE: '{';
RBRACE: '}';
LPAREN: '(';
RPAREN: ')';
COLON: ':';
SEMICOLON: ';';
COMMA: ',';
DOUBLE_QUOTE: '"';
SINGLE_QUOTE: '\'';

STRING: 'string';
INTEGER: 'integer';
FLOAT: 'float';
BOOLEAN: 'boolean';

SCHEMA: 'schema';

ADD_OPTIONAL: 'addOptional';
ADD: 'add';
REMOVE: 'remove';

IDENTIFIER: [A-Z][a-zA-Z]*;
FIELD: [a-z][a-zA-Z]*;

DQ_STRING_ARGUMENT: DOUBLE_QUOTE (~["\\] | '\\' .)* DOUBLE_QUOTE;
SQ_STRING_ARGUMENT: SINGLE_QUOTE (~['\\] | '\\' .)* SINGLE_QUOTE;

WS : [ \r\t\n]+ -> skip ;