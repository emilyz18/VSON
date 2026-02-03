#!/usr/bin/env tsx
/**
 * Cross-platform full check: build, test, compile:example, conflicts, strict TS.
 * No Java — scripts do not run or require Java. Generated lexer/parser must already exist.
 */
import { execSync } from 'child_process';

function run(cmd: string): void {
  try {
    execSync(cmd, { stdio: 'inherit', shell: true });
  } catch {
    process.exit(1);
  }
}

run('pnpm run build');
run('pnpm test');
run('pnpm run compile:example');
run('pnpm run check:conflicts');
run('pnpm exec tsc --noEmit -p tsconfig.check.json');
