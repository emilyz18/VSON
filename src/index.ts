#!/usr/bin/env node

import * as fs from 'fs';
import * as path from 'path';
import { CharStreams, CommonTokenStream } from 'antlr4ts';
import { Evaluator } from './evaluator/evaluator';
import { Generator } from './evaluator/generator';
import { parseArgs, showHelp, showVersion } from './cli';
import { VSONLexer } from './lexer/VSONLexer';
import { VSONParser, ProgramContext } from './parser/VSONParser';
import { Program, FieldDeclaration } from './ast/ast';

function buildAST(programContext: ProgramContext): Program {
  const schemadeclContext = programContext.schemadecl();

  if (!schemadeclContext) {
    return {
      type: 'Program',
      statements: [],
    };
  }

  const schemaName = schemadeclContext.IDENTIFIER()?.text || '';
  const fieldDefs = schemadeclContext.fielddef() || [];

  const fields: FieldDeclaration[] = fieldDefs.map((fieldDef) => {
    const fieldName = fieldDef.FIELD()?.text || '';
    const typeContext = fieldDef.type();

    let typeName = 'string';
    if (typeContext.STRING()) typeName = 'string';
    else if (typeContext.INTEGER()) typeName = 'integer';
    else if (typeContext.FLOAT()) typeName = 'float';
    else if (typeContext.BOOLEAN()) typeName = 'boolean';

    return {
      type: 'FieldDeclaration' as const,
      name: fieldName,
      fieldType: {
        type: 'TypeExpression' as const,
        typeName: typeName,
      },
      optional: false,
    };
  });

  return {
    type: 'Program',
    statements: [
      {
        type: 'SchemaDeclaration' as const,
        name: schemaName,
        fields: fields,
      },
    ],
  };
}

function compile(source: string): Record<string, object> {
  const inputStream = CharStreams.fromString(source);
  const lexer = new VSONLexer(inputStream);
  const tokenStream = new CommonTokenStream(lexer);
  const parser = new VSONParser(tokenStream);
  const parseTree = parser.program();

  const ast = buildAST(parseTree);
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
    console.error(`vson compile: error: could not read ${inputFile}: ${(e as Error).message}`);
    process.exit(1);
  }

  const schemas = compile(source);
  const schemaNames = Object.keys(schemas);
  const output = schemaNames.length === 1 ? schemas[schemaNames[0]!] : { $defs: schemas };

  const outDir = path.dirname(outputFile);
  if (outDir && !fs.existsSync(outDir)) {
    fs.mkdirSync(outDir, { recursive: true });
  }

  try {
    fs.writeFileSync(outputFile, JSON.stringify(output, null, 2));
  } catch (e) {
    console.error(`vson compile: error: could not write ${outputFile}: ${(e as Error).message}`);
    process.exit(1);
  }

  console.log(`✓ Compiled ${inputFile} → ${outputFile}`);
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

export { compile };
