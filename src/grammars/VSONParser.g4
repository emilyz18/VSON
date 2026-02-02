parser grammar VSONParser;
options { tokenVocab=VSONLexer; }

program: schemadecl macro* EOF;
schemadecl: SCHEMA IDENTIFIER LBRACE fielddef+ RBRACE;
fielddef: FIELD COLON type SEMICOLON;
macro: macroname LPAREN argumentlist RPAREN SEMICOLON;
macroname: MACRO_ADD_OPTIONAL
    | MACRO_ADD
    | MACRO_REMOVE
    ;
argumentlist: argument (COMMA argument)*;
argument: ARGUMENT
        | STRING_ARGUMENT
        ;
type: STRING
    | INTEGER
    | FLOAT
    | BOOLEAN
    ;