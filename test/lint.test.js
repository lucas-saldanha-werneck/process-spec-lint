import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { lint, score, parseSections } from '../src/lint.js';

const ex = (n) => readFileSync(new URL(`../examples/${n}.md`, import.meta.url), 'utf8');
const codes = (md) => lint(md).map((f) => f.code);

test('parseSections splits by heading, case-insensitive', () => {
  const s = parseSections('# A\nx\n## Success Metric:\n95%');
  assert.equal(s.get('success metric'), '95%');
});

test('complete spec has no errors', () => {
  const f = lint(ex('invoice-intake'));
  assert.equal(f.filter((x) => x.level === 'error').length, 0);
  assert.equal(score(f), 100);
});

test('lead routing spec: missing owner, exceptions, human review', () => {
  const c = codes(ex('lead-routing'));
  for (const k of ['missing-owner', 'missing-exceptions', 'missing-human', 'ai-without-human', 'metric-no-number', 'vague-word'])
    assert.ok(c.includes(k), k);
});

test('weekly report: AI step with no human review is an error', () => {
  const f = lint(ex('weekly-report'));
  assert.ok(f.some((x) => x.code === 'ai-without-human' && x.level === 'error'));
  assert.ok(f.some((x) => x.code === 'thin-exceptions'));
});

test('metric with a number passes the metric check', () => {
  assert.ok(!codes(ex('weekly-report')).includes('metric-no-number'));
});

test('empty input reports all required sections', () => {
  const c = codes('');
  assert.ok(c.includes('missing-goal') && c.includes('missing-steps'));
  assert.equal(score(lint('')), 0);
});

test('vague words only flagged as whole words', () => {
  assert.ok(!codes('# Goal\nFetch the data, then retcon it.').includes('vague-word'));
});
