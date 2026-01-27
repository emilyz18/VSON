/**
 * CLI help text and argument parsing for VSON.
 * Kept separate so the compile pipeline can be tested without CLI concerns.
 */

import * as path from 'path';

/** Keep in sync with package.json */
const PKG = {name: 'vson', version: '1.0.0'};
const OUTPUT_DIR = 'output';

export const HELP = {
  main: `
${PKG.name} ${PKG.version} — Validation Schema Objects in Notation

Compiles .vson schema files to JSON Schema (Draft 2020-12).

USAGE
  vson <command> [options]
  vson compile <input.vson> [options]

COMMANDS
  compile    Compile a .vson file to JSON Schema

OPTIONS
  -h, --help     Show this help
  -V, --version  Show version

EXAMPLES
  # Compile to default output (output/<name>.json)
  vson compile input/user.vson

  # Compile to a specific file
  vson compile input/user.vson -o output/user.json

  # Development (no build): run via pnpm
  pnpm dev -- compile input/user.vson -o output/user.json

Run 'vson compile --help' for compile-specific options.
`.trim(),

  compile: `
vson compile — Compile a .vson file to JSON Schema

USAGE
  vson compile <input.vson> [-o <output.json>]

ARGUMENTS
  input.vson    Path to the .vson schema file (required)

OPTIONS
  -o, --out <path>   Write JSON Schema to this file.
                     Default: output/<input basename>.json

EXAMPLES
  vson compile input/user.vson
  vson compile schemas/user.vson -o dist/user.schema.json
  pnpm dev -- compile input/user.vson -o output/user.json
`.trim(),
};

export function showVersion(): void {
  console.log(`${PKG.name} ${PKG.version}`);
}

export function showHelp(kind: 'main' | 'compile'): void {
  console.log(kind === 'main' ? HELP.main : HELP.compile);
}

export interface CompileArgs {
  inputFile: string;
  outputFile: string;
}

export type ParseResult =
  | {command: 'compile'; args: CompileArgs}
  | {command: 'help' | 'version'; exit: true};

/**
 * Parse argv into a command and options.
 * Prints help/version and returns exit payload when -h/--version used.
 */
export function parseArgs(argv: string[]): ParseResult {
  let args = argv.slice(2);
  if (args[0] === '--') args = args.slice(1);
  if (args.length === 0) {
    showHelp('main');
    return {command: 'help', exit: true};
  }

  const first = args[0];
  if (first === '-h' || first === '--help') {
    showHelp('main');
    return {command: 'help', exit: true};
  }
  if (first === '-V' || first === '--version') {
    showVersion();
    return {command: 'version', exit: true};
  }

  if (first === 'compile') {
    const rest = args.slice(1);
    let inputFile: string | undefined;
    let outputFile: string | undefined;

    for (let i = 0; i < rest.length; i++) {
      const a = rest[i];
      if (a === '-h' || a === '--help') {
        showHelp('compile');
        return {command: 'help', exit: true};
      }
      if (a === '-o' || a === '--out') {
        outputFile = rest[i + 1];
        i++;
        continue;
      }
      if (!a.startsWith('-') && !inputFile) {
        inputFile = a;
      }
    }

    if (!inputFile) {
      console.error('vson compile: error: missing input file');
      console.error('');
      console.error('Usage: vson compile <input.vson> [-o <output.json>]');
      console.error("Run 'vson compile --help' for more information.");
      process.exit(1);
    }

    const out =
      outputFile ??
      path.join(
        OUTPUT_DIR,
        `${path.basename(inputFile, path.extname(inputFile))}.json`,
      );
    return {command: 'compile', args: {inputFile, outputFile: out}};
  }

  console.error(`vson: unknown command '${first}'`);
  console.error('');
  console.error("Run 'vson --help' for usage.");
  process.exit(1);
}
