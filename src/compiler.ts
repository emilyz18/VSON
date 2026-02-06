import { parse } from './parser/parser.js';
import { Evaluator } from './evaluator/evaluator.js';
import { Generator } from './evaluator/generator.js';

export function compile(source: string): Record<string, object> {
  const ast = parse(source);
  const evaluator = new Evaluator();
  const context = evaluator.evaluate(ast);
  const generator = new Generator();
  const output = generator.generate(context);
  return output.schemas;
}

export { parse };