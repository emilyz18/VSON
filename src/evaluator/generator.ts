import { EvaluationContext, SchemaState } from './evaluator.js';

interface GeneratorOutput {
  schemas: Record<string, object>; // schema name → complete JSON Schema
}

function generateSchema(state: SchemaState): object {
  return {
    $schema: 'https://json-schema.org/draft/2020-12/schema',
    type: 'object',
    properties: state.properties,
    required: state.required.length > 0 ? state.required : undefined,
  };
}

export function generate(context: EvaluationContext): GeneratorOutput {
  const output: GeneratorOutput = {schemas: {}};

  for (const schemaName of Object.keys(context.schemas)) {
    const schemaState = context.schemas[schemaName];
    output.schemas[schemaName] = generateSchema(schemaState);
  }

  return output;
}
