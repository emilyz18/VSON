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
LBRACKET: '[';
RBRACKET: ']';

STRING: 'string';
INTEGER: 'integer';
FLOAT: 'float';
BOOLEAN: 'boolean';

SCHEMA: 'schema';
OPTIONAL: '@optional';

ADD_OPTIONAL: 'addOptional';
ADD: 'add';
REMOVE: 'remove';

IF: 'if';
HAS: 'has';

NOT: '!';
AND: '&&';
OR: '||';

IDENTIFIER: [A-Z][a-zA-Z]*;
FIELD: [a-z][a-zA-Z]*;

ARGUMENT: [a-zA-Z][a-zA-Z]*;
DQ_STRING_ARGUMENT: '"' (~["\\] | '\\' .)* '"';
SQ_STRING_ARGUMENT: '\'' (~['\\] | '\\' .)* '\'';

WS : [ \r\t\n]+ -> skip ;