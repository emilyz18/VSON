#!/usr/bin/env tsx
import { readdirSync, readFileSync, statSync } from 'fs';
import { join } from 'path';

interface Conflict {
  file: string;
  line: number;
  content: string;
}

const conflictPatterns = [/^<<<<<<</, /^=======/, /^>>>>>>>/];

function checkFile(filePath: string): Conflict[] {
  const content = readFileSync(filePath, 'utf-8');
  const lines = content.split('\n');
  const conflicts: Conflict[] = [];

  lines.forEach((line, index) => {
    for (const pattern of conflictPatterns) {
      if (pattern.test(line)) {
        conflicts.push({ file: filePath, line: index + 1, content: line });
      }
    }
  });

  return conflicts;
}

function walkDir(dir: string, extensions: string[]): string[] {
  let results: string[] = [];
  const entries = readdirSync(dir);

  for (const entry of entries) {
    const fullPath = join(dir, entry);
    const stat = statSync(fullPath);

    if (stat.isDirectory() && entry !== 'node_modules') {
      results = results.concat(walkDir(fullPath, extensions));
    } else if (stat.isFile() && extensions.some(ext => entry.endsWith(ext))) {
      results.push(fullPath);
    }
  }

  return results;
}

const files = walkDir('src', ['.ts', '.js']);
let hasConflicts = false;

for (const file of files) {
  const conflicts = checkFile(file);
  for (const conflict of conflicts) {
    console.error(`${conflict.file}:${conflict.line}: ${conflict.content}`);
    hasConflicts = true;
  }
}

if (hasConflicts) {
  console.error('\nMerge conflicts found!');
  process.exit(1);
}
