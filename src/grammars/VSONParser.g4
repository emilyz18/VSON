parser grammar VSONParser;
options { tokenVocab=VSONLexer; }

program: schemadecl mutableStatement* EOF;
schemadecl: SCHEMA IDENTIFIER LBRACE fielddef+ RBRACE;
fielddef: FIELD COLON type SEMICOLON;
mutableStatement: mutableAdd | mutableAddOptional | mutableRemove;
mutableAdd: MACRO_ADD LPAREN IDENTIFIER COMMA STRING_ARGUMENT COMMA type RPAREN SEMICOLON;
mutableAddOptional: MACRO_ADD_OPTIONAL LPAREN IDENTIFIER COMMA STRING_ARGUMENT COMMA type RPAREN SEMICOLON;
mutableRemove: MACRO_REMOVE LPAREN IDENTIFIER COMMA STRING_ARGUMENT RPAREN SEMICOLON;
type: STRING
    | INTEGER
    | FLOAT
    | BOOLEAN
    ;