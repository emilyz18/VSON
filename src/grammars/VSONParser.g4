parser grammar VSONParser;
options { tokenVocab=VSONLexer; }

program: schemadecl+ mutatestatement* EOF;
schemadecl: SCHEMA IDENTIFIER LBRACE fielddef+ RBRACE;
fielddef: FIELD COLON type OPTIONAL? SEMICOLON;
mutatestatement: mutateAdd | mutateAddOptional | mutateRemove;
mutateAdd: ADD LPAREN IDENTIFIER COMMA string_argument COMMA type RPAREN SEMICOLON;
mutateAddOptional: ADD_OPTIONAL LPAREN IDENTIFIER COMMA string_argument COMMA type RPAREN SEMICOLON;
mutateRemove: REMOVE LPAREN IDENTIFIER COMMA string_argument RPAREN SEMICOLON;
argumentlist: argument (COMMA argument)*;
argument: IDENTIFIER
        | string_argument
        | type
        ;
string_argument: SQ_STRING_ARGUMENT | DQ_STRING_ARGUMENT;
type: (STRING | INTEGER | FLOAT | BOOLEAN | IDENTIFIER) (LBRACKET RBRACKET)?;