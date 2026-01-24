"use strict";
var TokenType;
(function (TokenType) {
    TokenType["SCHEMA"] = "SCHEMA";
    TokenType["EXPORT"] = "EXPORT";
    TokenType["IDENTIFIER"] = "IDENTIFIER";
    // Symbols
    TokenType["LBRACE"] = "LBRACE";
    TokenType["RBRACE"] = "RBRACE";
    TokenType["COLON"] = "COLON";
    TokenType["QUESTION"] = "QUESTION";
    TokenType["COMMA"] = "COMMA";
    // Special
    TokenType["EOF"] = "EOF";
})(TokenType || (TokenType = {}));
