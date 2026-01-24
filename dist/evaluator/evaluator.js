"use strict";
class Evaluator {
    constructor() {
        this.context = {
            schemas: {},
            exports: [],
        };
    }
    evaluate(program) {
        for (const statement of program.statements) {
            this.evaluateStatement(statement);
        }
        return this.context;
    }
    evaluateStatement(statement) {
        switch (statement.type) {
            case 'SchemaDeclaration':
                this.evaluateSchemaDeclaration(statement);
                break;
            case 'ExportStatement':
                this.evaluateExportStatement(statement);
                break;
        }
    }
    evaluateSchemaDeclaration(schema) {
        // Create new SchemaState
        // Process each field
        // Add to context.schemas
    }
    evaluateFieldDeclaration(field) {
        // Look up type in builtins
        // Return JSON Schema for this field
    }
    evaluateExportStatement(stmt) {
        // Add schema names to context.exports
        // Validate that schemas exist
    }
}
