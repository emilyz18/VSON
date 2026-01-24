declare class Parser {
    private tokens;
    private current;
    constructor(tokens: Token[]);
    parse(): Program;
    private parseStatement;
    private parseSchemaDeclaration;
    private parseFieldDeclaration;
    private parseTypeExpression;
    private parseExportStatement;
}
