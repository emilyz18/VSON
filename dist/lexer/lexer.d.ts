declare enum TokenType {
    SCHEMA = "SCHEMA",
    EXPORT = "EXPORT",
    IDENTIFIER = "IDENTIFIER",// User, name, string, email, etc.
    LBRACE = "LBRACE",// {
    RBRACE = "RBRACE",// }
    COLON = "COLON",// :
    QUESTION = "QUESTION",// ?
    COMMA = "COMMA",// ,
    EOF = "EOF"
}
interface Token {
    type: TokenType;
    value: string;
    line: number;
    column: number;
}
declare function tokenize(source: string): Token[];
