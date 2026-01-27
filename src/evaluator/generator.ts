import { EvaluationContext, SchemaState } from './evaluator.js';

interface GeneratorOutput {
  schemas: Record<string, object>; // schema name → complete JSON Schema
}

export class Generator {
  generate(context: EvaluationContext): GeneratorOutput {
    const output: GeneratorOutput = {schemas: {}};

    for (const schemaName of Object.keys(context.schemas)) {
      const schemaState = context.schemas[schemaName];
      output.schemas[schemaName] = this.generateSchema(schemaState);
    }

    return output;
  }

  // Properties and required from JSON Schema is the most basic + essential
  private generateSchema(state: SchemaState): object {
    return {
      $schema: 'https://json-schema.org/draft/2020-12/schema',
      type: 'object',
      properties: state.properties,
      required: state.required.length > 0 ? state.required : undefined,
    };
  }
}
