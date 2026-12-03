#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import { basename } from 'node:path';
import { lint, report } from './lint.js';

const files = process.argv.slice(2);
if (!files.length) {
  console.error('usage: process-spec-lint <spec.md> [more.md ...]');
  process.exit(2);
}
let failed = false;
for (const f of files) {
  const findings = lint(readFileSync(f, 'utf8'));
  console.log(report(basename(f), findings) + '\n');
  if (findings.some((x) => x.level === 'error')) failed = true;
}
process.exit(failed ? 1 : 0);
