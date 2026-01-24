interface ASTNode {
    type: string;
}
interface Program extends ASTNode {
    type: 'Program';
    statements: Statement[];
}
type Statement = SchemaDeclaration | ExportStatement;
interface SchemaDeclaration extends ASTNode {
    type: 'SchemaDeclaration';
    name: string;
    fields: FieldDeclaration[];
}
interface FieldDeclaration extends ASTNode {
    type: 'FieldDeclaration';
    name: string;
    fieldType: TypeExpression;
    optional: boolean;
}
interface TypeExpression extends ASTNode {
    type: 'TypeExpression';
    typeName: string;
}
interface ExportStatement extends ASTNode {
    type: 'ExportStatement';
    schemaNames: string[];
}
