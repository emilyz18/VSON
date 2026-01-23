parser grammar VSONParser;
options { tokenVocab=VSONLexer; }

// Grammar
program : title table* EOF;
title : TITLE_START TEXT;
table: TABLE_START row row*;
//boldrow: row;
row: ROW_START (item (SEP item)*)? ROW_END;
item: TEXT;