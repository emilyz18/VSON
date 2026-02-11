parser grammar VSONParser;
options { tokenVocab=VSONLexer; }

program: schemadecl+ statement* EOF;
schemadecl: SCHEMA IDENTIFIER LBRACE fielddef+ RBRACE;
fielddef: FIELD COLON type OPTIONAL? SEMICOLON;
statement: mutatestatement | toplevelifstatement;
mutatestatement: mutateAdd | mutateAddOptional | mutateRemove;
mutateAdd: ADD LPAREN IDENTIFIER COMMA string_argument COMMA type RPAREN SEMICOLON;
mutateAddOptional: ADD_OPTIONAL LPAREN IDENTIFIER COMMA string_argument COMMA type RPAREN SEMICOLON;
mutateRemove: REMOVE LPAREN IDENTIFIER COMMA string_argument RPAREN SEMICOLON;

toplevelifstatement: IF LPAREN hasCondition RPAREN LBRACE statement+ RBRACE;

// Operator precedence: parenthesis grouping > NOT > AND > OR
hasCondition: orCondition;

orCondition: andCondition (OR andCondition)*;

andCondition: notCondition (AND notCondition)*;

notCondition: NOT notCondition | hasConditionAtom;

// highest precedence as this is evaluated first before not, and, or
hasConditionAtom: HAS LPAREN IDENTIFIER COMMA string_argument RPAREN | LPAREN hasCondition RPAREN;

argumentlist: argument (COMMA argument)*;
argument: IDENTIFIER
        | string_argument
        | type
        ;
string_argument: SQ_STRING_ARGUMENT | DQ_STRING_ARGUMENT;
type: (STRING | INTEGER | FLOAT | BOOLEAN | IDENTIFIER) (LBRACKET RBRACKET)?;