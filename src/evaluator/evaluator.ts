import {Program} from '../ast/ast.js';
import {EvaluationVisitor} from './evaluation-visitor.js';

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

/**
 * Evaluator uses the visitor pattern to traverse the AST and build an EvaluationContext.
 * 
 * This design allows:
 * - Clean separation between AST structure and evaluation logic
 * - Easy addition of new operations (type checking, validation) via new visitors
 * - Testable evaluation logic independent of AST traversal
 */
export class Evaluator {
  private visitor: EvaluationVisitor;

  constructor() {
    this.visitor = new EvaluationVisitor();
  }

  evaluate(program: Program): EvaluationContext {
    return this.visitor.evaluate(program);
  }
}
