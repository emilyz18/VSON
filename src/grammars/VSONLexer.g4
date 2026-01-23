lexer grammar VSONLexer;

// (DEFAULT_MODE)
TITLE_START: 'Title:' WS* -> mode(TEXT_MODE);
TABLE_START: 'Table:';
ROW_START: '[' WS* -> mode(TEXT_MODE);
ROW_END: ']';
SEP: '|' WS* -> mode(TEXT_MODE);

// Line breaks are ignored during tokenization (note that this rule only applies in DEFAULT_MODE, not IDENT_MODE)
WS : [\r\n\t ] -> channel(HIDDEN);

// Mode specifically for tokenizing the arbitrary text inside the title and in table cells
mode TEXT_MODE;
TEXT: ~[[|\]\r\n]+ -> mode(DEFAULT_MODE);