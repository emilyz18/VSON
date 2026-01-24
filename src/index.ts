#!/usr/bin/env node

import * as fs from 'fs';
import {tokenize} from './lexer/lexer';
import {Parser} from './parser/parser';
import {Evaluator} from './evaluator/evaluator';
import {Generator} from './evaluator/generator';

function compile(source: string): Record<string, object> {
  // 1. Tokenize
  const tokens = tokenize(source);

  // 2. Parse
  const parser = new Parser(tokens);
  const ast = parser.parse();

  // 3. Evaluate
  const evaluator = new Evaluator();
  const context = evaluator.evaluate(ast);

  // 4. Generate
  const generator = new Generator();
  const output = generator.generate(context);

  return output.schemas;
}

// CLI handling
function main() {
  const args = process.argv.slice(2);

  if (args.length === 0 || args[0] === '--help') {
    console.log('Usage: schemadsl compile <input.schema> [-o <output.json>]');
    process.exit(0);
  }

  if (args[0] === 'compile') {
    const inputFile = args[1];
    const outputIndex = args.indexOf('-o');
    const outputFile =
      outputIndex !== -1 ? args[outputIndex + 1] : 'schema.json';

    if (!inputFile) {
      console.error('Error: No input file specified');
      process.exit(1);
    }

    const source = fs.readFileSync(inputFile, 'utf-8');
    const schemas = compile(source);

    // If single schema, output just that schema; otherwise output all
    const schemaNames = Object.keys(schemas);
    const output =
      schemaNames.length === 1 ? schemas[schemaNames[0]] : {$defs: schemas};

    fs.writeFileSync(outputFile, JSON.stringify(output, null, 2));
    console.log(`✓ Compiled ${inputFile} → ${outputFile}`);
  }
}

main();

export {compile};
