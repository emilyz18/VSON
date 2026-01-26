#!/usr/bin/env node

import * as fs from 'fs';
import * as path from 'path';
import {tokenize} from './lexer/lexer';
import {Parser} from './parser/parser';
import {Evaluator} from './evaluator/evaluator';
import {Generator} from './evaluator/generator';

const OUTPUT_DIR = 'output';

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
    console.log('Usage: vson compile <input.schema> [-o <output.json>]');
    process.exit(0);
  }

  if (args[0] === 'compile') {
    const inputFile = args[1];
    const outputIndex = args.indexOf('-o');

    if (!inputFile) {
      console.error('Error: No input file specified');
      process.exit(1);
    }

    // Determine output file: use -o if provided, otherwise output/<inputName>.json
    let outputFile: string;
    if (outputIndex !== -1) {
      outputFile = args[outputIndex + 1];
    } else {
      const inputBasename = path.basename(inputFile, path.extname(inputFile));
      if (!fs.existsSync(OUTPUT_DIR)) {
        fs.mkdirSync(OUTPUT_DIR, {recursive: true});
      }
      outputFile = path.join(OUTPUT_DIR, `${inputBasename}.json`);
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

// Only run CLI when executed directly (not when imported for tests)
if (process.env.NODE_ENV !== 'test') {
  main();
}

export {compile};
