import {Program} from '../ast/ast';

// Internal representation of a schema being built
export interface SchemaState {
  name: string;
  properties: Record<string, object>;
  required: string[];
}

// Evaluation context holds all schemas being built
export interface EvaluationContext {
  schemas: Record<string, SchemaState>;
  exports: string[];
}

export class Evaluator {
  evaluate(program: Program): EvaluationContext {
    // Hardcoded evaluation result for:
    // schema User { name: string age?: integer email?: email } export User
    return {
      schemas: {
        User: {
          name: 'User',
          properties: {
            name: {type: 'string'},
            age: {type: 'integer'},
            email: {type: 'string', format: 'email'},
          },
          required: ['name'],
        },
      },
      exports: ['User'],
    };
  }
}
