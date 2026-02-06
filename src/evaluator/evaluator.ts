// Internal representation of a schema being built
export interface SchemaState {
  name: string;
  properties: Record<string, object>;
  required: string[];
}

// Evaluation context holds all schemas being built
export interface EvaluationContext {
  schemas: Record<string, SchemaState>;
}
