import * as fs from 'fs';
import * as path from 'path';
import {tryCompile, parse} from './compiler.js';
import {parseArgs} from './cli.js';


function runCompile(args: {inputFile: string; outputFile: string}): void {
  const {inputFile, outputFile} = args;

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
      `vson compile: error: could not read ${inputFile}: ${
        (e as Error).message
      }`,
    );
    process.exit(1);
  }

  try {
    const output = tryCompile(source);
    const outDir = path.dirname(outputFile);
    if (outDir && !fs.existsSync(outDir)) {
      fs.mkdirSync(outDir, { recursive: true });
    }

    fs.writeFileSync(outputFile, output);
    console.log(`✓ Compiled ${inputFile} → ${outputFile}`);
  } catch (e) {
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

export {tryCompile as compile, parse};
