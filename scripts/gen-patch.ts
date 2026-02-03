#!/usr/bin/env tsx
import { readFileSync, writeFileSync, existsSync } from 'fs';

const tsFiles: string[] = [
  'src/lexer/VSONLexer.ts',
  'src/parser/VSONParser.ts',
  'src/parser/VSONParserListener.ts',
  'src/parser/VSONParserVisitor.ts',
];

const dtsFiles: string[] = [
  'src/lexer/VSONLexer.d.ts',
  'src/parser/VSONParser.d.ts',
];

const tsNoCheck = '// @ts-nocheck\n';

for (const file of tsFiles) {
  if (!existsSync(file)) continue;
  const content = readFileSync(file, 'utf-8');
  if (!content.startsWith('// @ts-nocheck')) {
    writeFileSync(file, tsNoCheck + content);
    console.log(`Patched: ${file}`);
  }
}

// Ensure .d.ts use antlr4ts (TS-native), not antlr4
for (const file of dtsFiles) {
  if (!existsSync(file)) continue;
  let content = readFileSync(file, 'utf-8');
  if (content.includes("from 'antlr4'")) {
    content = content.replace(/'antlr4'/g, "'antlr4ts'");
    writeFileSync(file, content);
    console.log(`Patched: ${file} (antlr4ts)`);
  }
}
