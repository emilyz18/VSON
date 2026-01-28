#!/usr/bin/env node

import * as fs from 'fs';
import * as path from 'path';
import { parse } from './parser/parser.js';
import { Evaluator } from './evaluator/evaluator.js';
import { Generator } from './evaluator/generator.js';
import { parseArgs } from './cli.js';

function compile(source: string): Record<string, object> {
  const ast = parse(source);
  const evaluator = new Evaluator();
  const context = evaluator.evaluate(ast);
  const generator = new Generator();
  const output = generator.generate(context);
  return output.schemas;
}

function runCompile(args: { inputFile: string; outputFile: string }): void {
  const { inputFile, outputFile } = args;

  if (!fs.existsSync(inputFile)) {
    console.error(`vson compile: error: input file not found: ${inputFile}`);
    process.exit(1);
  }

  const stat = fs.statSync(inputFile);
  if (!stat.isFile()) {
    console.error(`vson compile: error: not a file: ${inputFile}`);
    process.exit(1);
  }

  let source: string;
  try {
    source = fs.readFileSync(inputFile, 'utf-8');
  } catch (e) {
    console.error(
      `vson compile: error: could not read ${inputFile}: ${(e as Error).message}`,
    );
    process.exit(1);
  }

  try {
    const schemas = compile(source);
    const schemaNames = Object.keys(schemas);
    const output =
      schemaNames.length === 1 ? schemas[schemaNames[0]!] : { $defs: schemas };

    const outDir = path.dirname(outputFile);
    if (outDir && !fs.existsSync(outDir)) {
      fs.mkdirSync(outDir, { recursive: true });
    }

    fs.writeFileSync(outputFile, JSON.stringify(output, null, 2));
    console.log(`✓ Compiled ${inputFile} → ${outputFile}`);
  } catch (e) {
    // Print only the error message, not the stack trace
    console.error(`vson compile: error: ${(e as Error).message}`);
    process.exit(1);
  }
}

function main(): void {
  const result = parseArgs(process.argv);

  if (result.command === 'help' || result.command === 'version') {
    process.exit(0);
  }

  if (result.command === 'compile') {
    runCompile(result.args);
  }
  process.exit(0);
}

if (process.env.NODE_ENV !== 'test') {
  main();
}

export { compile, parse };
