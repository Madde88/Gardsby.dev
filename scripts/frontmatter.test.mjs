import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseFrontmatter, parseScalar, splitTopLevel } from './frontmatter.mjs';

test('parses scalars, quotes, lists and block scalars', () => {
  const fm = parseFrontmatter([
    '---', "name: demo", "description: 'it''s: fine'", 'maxTurns: 40', 'background: true',
    'tools: Read, Grep', 'skills:', '  - a', '  - b', 'paths: [x, "y z"]', 'desc: >', '  one', '  two', 'hooks:', '  PreToolUse:', '    - x', '---', 'body',
  ].join('\n'));
  assert.deepEqual(fm.errors, []);
  assert.equal(fm.data.name, 'demo');
  assert.equal(fm.data.description, "it's: fine");
  assert.equal(fm.data.maxTurns, 40);
  assert.equal(fm.data.background, true);
  assert.deepEqual(fm.data.skills, ['a', 'b']);
  assert.deepEqual(fm.data.paths, ['x', 'y z']);
  assert.equal(fm.data.desc, 'one two');
  assert.deepEqual(fm.data.hooks, {});
  assert.equal(fm.keyLines.skills, 7);
  assert.equal(fm.endLine, 17);
});

test('column-0 block list items belong to the key', () => {
  const fm = parseFrontmatter('---\nskills:\n- a\n- b\nname: x\n---\n');
  assert.deepEqual(fm.errors, []);
  assert.deepEqual(fm.data.skills, ['a', 'b']);
  assert.equal(fm.data.name, 'x');
});

test('reports no frontmatter, unclosed frontmatter and bad lines', () => {
  assert.equal(parseFrontmatter('# title\n').present, false);
  assert.match(parseFrontmatter('---\nname: x\n').errors[0].message, /not closed/);
  const fm = parseFrontmatter('---\nnot a key\n---\n');
  assert.equal(fm.errors[0].line, 2);
});

test('flags plain values YAML cannot parse and duplicate keys', () => {
  const fm = parseFrontmatter('---\ndescription: Use when: x\nname: a\nname: b\n---\n');
  assert.equal(fm.errors.length, 2);
  assert.equal(fm.errors[0].line, 2);
  assert.match(fm.errors[1].message, /duplicate/);
  assert.ok(parseScalar("'open").error);
  assert.ok(parseScalar('*star').error);
});

test('splitTopLevel keeps commas inside parentheses and quotes', () => {
  assert.deepEqual(splitTopLevel('Read, Bash(a, b), "c, d"'), ['Read', 'Bash(a, b)', '"c, d"']);
});
