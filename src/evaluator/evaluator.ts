import {
  ExportStatement,
  FieldDeclaration,
  Program,
  SchemaDeclaration,
  Statement,
} from '../ast/ast';

// Internal representation of a schema being built
export interface SchemaState {
  name: string;
  properties: Record<string, object>; // field name → JSON Schema
  required: string[]; // list of required field names
}

// Evaluation context holds all schemas being built
export interface EvaluationContext {
  schemas: Record<string, SchemaState>;
  exports: string[];
}

export class Evaluator {
  private context: EvaluationContext = {
    schemas: {},
    exports: [],
  };

  evaluate(program: Program): EvaluationContext {
    for (const statement of program.statements) {
      this.evaluateStatement(statement);
    }
    return this.context;
  }

  private evaluateStatement(statement: Statement): void {
    switch (statement.type) {
      case 'SchemaDeclaration':
        this.evaluateSchemaDeclaration(statement);
        break;
      case 'ExportStatement':
        this.evaluateExportStatement(statement);
        break;
    }
  }

  private evaluateSchemaDeclaration(schema: SchemaDeclaration): void {
    // Create new SchemaState
    // Process each field
    // Add to context.schemas
  }

  private evaluateFieldDeclaration(field: FieldDeclaration): object {
    // Look up type in builtins
    // Return JSON Schema for this field
    return {};
  }

  private evaluateExportStatement(stmt: ExportStatement): void {
    // Add schema names to context.exports
    // Validate that schemas exist
  }
}
