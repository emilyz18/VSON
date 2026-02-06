#!/usr/bin/env tsx
/**
 * Cross-platform full check: gen, build, test, compile:example, conflicts, strict TS.
 * Requires Java for ANTLR4 lexer/parser generation.
 */
import { execSync } from 'child_process';

function run(cmd: string): void {
  try {
    execSync(cmd, { stdio: 'inherit', shell: true });
  } catch {
    process.exit(1);
  }
}

run('pnpm run gen');
run('pnpm run build');
run('pnpm test');
run('pnpm run compile:default');
run('pnpm run check:conflicts');
run('pnpm exec tsc --noEmit -p tsconfig.check.json');
