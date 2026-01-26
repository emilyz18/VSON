parser grammar VSONParser;
options { tokenVocab=VSONLexer; }

program: schemadecl EOF;
schemadecl: SCHEMA IDENTIFIER LBRACE fielddef+ RBRACE;
fielddef: FIELD COLON type SEMICOLON;
type: STRING
    | INTEGER
    | FLOAT
    | BOOLEAN
    ;