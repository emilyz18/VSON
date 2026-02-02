parser grammar VSONParser;
options { tokenVocab=VSONLexer; }

program: schemadecl mutatestatement* EOF;
schemadecl: SCHEMA IDENTIFIER LBRACE fielddef+ RBRACE;
fielddef: FIELD COLON type SEMICOLON;
mutatestatement: mutatestatementname LPAREN argumentlist RPAREN SEMICOLON;
mutatestatementname: ADD_OPTIONAL
    | ADD
    | REMOVE
    ;
argumentlist: argument (COMMA argument)*;
argument: ARGUMENT
        | STRING_ARGUMENT
        | IDENTIFIER
        | type
        ;
type: STRING
    | INTEGER
    | FLOAT
    | BOOLEAN
    ;