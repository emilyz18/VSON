interface SchemaState {
    name: string;
    properties: Record<string, object>;
    required: string[];
}
interface EvaluationContext {
    schemas: Record<string, SchemaState>;
    exports: string[];
}
declare class Evaluator {
    private context;
    evaluate(program: Program): EvaluationContext;
    private evaluateStatement;
    private evaluateSchemaDeclaration;
    private evaluateFieldDeclaration;
    private evaluateExportStatement;
}
