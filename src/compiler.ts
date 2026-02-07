import {parse} from "./parser/parser.js";
import {EvaluationVisitor} from './evaluator/evaluation-visitor.js';
import {generate} from './evaluator/generator.js';

export function compile(source: string): Record<string, object> {
  const ast = parse(source);
  const visitor = new EvaluationVisitor();
  const context = visitor.evaluate(ast);
  return generate(context).schemas;
}

export function tryCompile(source: string): string {
  try {
    const schemas = compile(source);
    const schemaNames = Object.keys(schemas);
    const output = schemaNames.length === 1 ? schemas[schemaNames[0]!] : { $defs: schemas };
    return JSON.stringify(output, null, 2);
  } catch (e) {
    // Print only the error message, not the stack trace
    console.error(`vson compile: error: ${(e as Error).message}`);
    throw e;
  }
}

export { parse };
