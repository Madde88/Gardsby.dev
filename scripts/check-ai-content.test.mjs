import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { checkAiFiles, formatError } from './check-ai-content.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const fixture = (name) => JSON.parse(readFileSync(path.join(here, 'test-fixtures', `${name}.json`), 'utf8')).files;
const messages = (files) => checkAiFiles(files).errors.map(formatError);
const withFile = (p, content) => ({ ...fixture('valid'), [p]: content });
const has = (list, re) => assert.ok(list.some((m) => re.test(m)), `expected ${re} in:\n${list.join('\n')}`);

test('valid layout has no errors and the right counts', () => {
  const { errors, counts } = checkAiFiles(fixture('valid'));
  assert.deepEqual(errors, []);
  assert.deepEqual(counts, { agents: 1, skills: 2, rules: 1 });
});

test('invalid layout reports each check family with file:line', () => {
  const out = messages(fixture('invalid'));
  has(out, /^\.claude\/skills\/demo\/SKILL\.md:2: name "wrong" must match the folder "demo"/);
  has(out, /^\.claude\/skills\/demo\/SKILL\.md:3: key "description": plain value contains/);
  has(out, /^\.claude\/skills\/demo\/SKILL\.md:4: unknown frontmatter field "bogus"/);
  has(out, /^\.claude\/agents\/worker\.md:2: name "other-name" must match the file name "worker"/);
  has(out, /^\.claude\/agents\/worker\.md:4: unknown model "gpt4"/);
  has(out, /^\.claude\/agents\/worker\.md:5: unknown tool "Frobnicate"/);
  has(out, /^\.claude\/agents\/worker\.md:6: preloaded skill "missing" does not exist/);
  has(out, /references\/detail\.md:3: a reference file must not name another reference/);
  has(out, /references\/detail\.md is not named in SKILL\.md/);
  has(out, /^\.claude\/settings\.json:\d+: guard hook matcher must cover exactly/);
});

test('skill line limit and reference limits', () => {
  const long = '---\nname: demo\ndescription: d\n---\n' + 'x\n'.repeat(300);
  has(messages(withFile('.claude/skills/demo/SKILL.md', long)), /SKILL\.md:301: SKILL\.md has 304 lines/);
  const ref = '# R\n' + 'x\n'.repeat(210);
  has(messages(withFile('.claude/skills/demo/references/detail.md', ref)), /MAX_REFERENCE_LINES/);
});

test('reference over 100 lines needs "## Contents" first and listing every heading', () => {
  const body = 'x\n'.repeat(110);
  has(messages(withFile('.claude/skills/demo/references/detail.md', `# R\n\n## A\n${body}`)), /first "## " heading must be "## Contents"/);
  has(messages(withFile('.claude/skills/demo/references/detail.md', `# R\n\n## Contents\n\n- A\n\n## A\n${body}\n## B\n`)), /does not list the heading "B"/);
});

test('references stay one level deep', () => {
  has(messages(withFile('.claude/skills/demo/references/sub/deep.md', '# x\n')), /one level deep/);
  has(messages(withFile('.claude/skills/demo/references/second.md', 'Also see detail.md here\n')), /second\.md:1: .*must not name another reference/);
  has(messages(withFile('.claude/skills/demo/SKILL.md', '---\nname: demo\ndescription: d\n---\nSee references/ghost.md and references/detail.md\n')), /references\/ghost\.md is named but does not exist/);
});

test('agent checks: fields, tools, models, preloading', () => {
  const agent = (fmLines) => withFile('.claude/agents/worker.md', `---\nname: worker\ndescription: d\n${fmLines}\n---\n`);
  assert.deepEqual(messages(agent('model: claude-opus-5-5\ntools:\n  - Read\n  - mcp__claude_ai_Context7__*\ndisallowedTools: Bash(git push *)')), []);
  has(messages(agent('tool: Read')), /unknown frontmatter field "tool"/);
  has(messages(agent('maxTurns: many')), /maxTurns must be a positive integer/);
  has(messages(agent('effort: extreme')), /effort must be one of/);
  has(messages(agent('permissionMode: yolo')), /permissionMode must be one of/);
  const hidden = { ...agent('skills: [other]'), '.claude/skills/other/SKILL.md': '---\nname: other\ndescription: d\ndisable-model-invocation: true\n---\n' };
  has(messages(hidden), /cannot be preloaded/);
});

test('rules: only paths is known; CLAUDE.md and AGENTS.md limits', () => {
  has(messages(withFile('.claude/rules/x.md', '---\nglobs: a\n---\n')), /unknown frontmatter field "globs"/);
  assert.deepEqual(messages(withFile('.claude/rules/plain.md', 'no frontmatter\n')), []);
  has(messages(withFile('apps/web/CLAUDE.md', 'x\n'.repeat(250))), /apps\/web\/CLAUDE\.md:201: .*has 250 lines/);
  has(messages(withFile('AGENTS.md', '')), /AGENTS\.md:1: file is empty/);
});

test('part-level .claude directories resolve skills in their own dir or the root', () => {
  const files = {
    ...fixture('valid'),
    'apps/web/.claude/skills/part/SKILL.md': '---\nname: part\ndescription: d\n---\n',
    'apps/web/.claude/agents/web-implementer.md': '---\nname: web-implementer\ndescription: d\nskills:\n  - part\n  - demo\n---\n',
  };
  assert.deepEqual(messages(files), []);
});

test('guard hook: missing settings, missing registration, matcher order is irrelevant', () => {
  const noSettings = fixture('valid');
  delete noSettings['.claude/settings.json'];
  has(messages(noSettings), /^\.claude\/settings\.json:1: missing/);
  has(messages(withFile('.claude/settings.json', '{"hooks":{}}')), /does not register readonly-guard\.mjs/);
  has(messages(withFile('.claude/settings.json', '{')), /invalid JSON/);
  const shuffled = JSON.stringify({ hooks: { PreToolUse: [{ matcher: "Skill|Monitor|PowerShell|Bash|NotebookEdit|Edit|Write", hooks: [{ command: "node .claude/hooks/readonly-guard.mjs", timeout: 10, onFailure: "block" }] }] } });
  assert.deepEqual(messages(withFile('.claude/settings.json', shuffled)), []);
  const noHook = fixture('valid');
  delete noHook['.claude/hooks/readonly-guard.mjs'];
  has(messages(noHook), /guard hook file is missing/);
});

test('CLI: root argument, exit codes and output', () => {
  const run = (files) => {
    const root = mkdtempSync(path.join(tmpdir(), 'check-ai-'));
    try {
      for (const [p, content] of Object.entries(files)) {
        mkdirSync(path.dirname(path.join(root, p)), { recursive: true });
        writeFileSync(path.join(root, p), content);
      }
      mkdirSync(path.join(root, 'node_modules/pkg/.claude/agents'), { recursive: true });
      writeFileSync(path.join(root, 'node_modules/pkg/.claude/agents/bad.md'), 'no frontmatter');
      return spawnSync(process.execPath, [path.join(here, 'check-ai-files.mjs'), root], { encoding: 'utf8' });
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  };
  const ok = run(fixture('valid'));
  assert.equal(ok.status, 0, ok.stderr);
  assert.match(ok.stdout, /1 agents, 2 skills, 1 rules/);
  const bad = run(fixture('invalid'));
  assert.equal(bad.status, 1);
  assert.match(bad.stderr, /^\.claude\/skills\/demo\/SKILL\.md:2: name "wrong"/m);
});

test('guard hook must block on failure and have a timeout', () => {
  const guard = (hook) => JSON.stringify({ hooks: { PreToolUse: [{ matcher: 'Write|Edit|NotebookEdit|Bash|PowerShell|Monitor|Skill', hooks: [{ type: 'command', command: 'node', args: ['.claude/hooks/readonly-guard.mjs'], ...hook }] }] } });
  has(messages(withFile('.claude/settings.json', guard({ timeout: 10 }))), /onFailure.*"block"/);
  has(messages(withFile('.claude/settings.json', guard({ onFailure: 'block' }))), /timeout/);
  assert.deepEqual(messages(withFile('.claude/settings.json', guard({ onFailure: 'block', timeout: 10 }))), []);
});

test('planner and *-reviewer agents must be listed in READONLY_AGENTS', () => {
  const guard = (names) => `export const READONLY_AGENTS = new Set([${names.map((n) => `'${n}'`).join(', ')}]);\n`;
  const agent = (name) => `---\nname: ${name}\ndescription: d\n---\n`;
  const files = (names, extra) => ({ ...fixture('valid'), '.claude/hooks/readonly-guard.mjs': guard(names), ...extra });
  assert.deepEqual(messages(files(['planner', 'x-reviewer'], { '.claude/agents/planner.md': agent('planner'), '.claude/agents/x-reviewer.md': agent('x-reviewer') })), []);
  has(messages(files(['planner'], { '.claude/agents/x-reviewer.md': agent('x-reviewer') })), /x-reviewer\.md:\d+: .*"x-reviewer".*READONLY_AGENTS/);
  has(messages(files([], { '.claude/agents/planner.md': agent('planner') })), /planner\.md:\d+: .*READONLY_AGENTS/);
});

test('kit placeholders are flagged, run-time fill-ins are not', () => {
  has(messages(withFile('CLAUDE.md', '# <project>\nRun <gate command> then ask <owner>.\n')), /^CLAUDE\.md:1: kit placeholder "<project>"/m);
  has(messages(withFile('.claude/skills/demo/SKILL.md', '---\nname: demo\ndescription: d\n---\nuse <part path> and <shared contract term, a, b>\nSee references/detail.md\n')), /SKILL\.md:5: kit placeholder "<part path>"/);
  assert.deepEqual(messages(withFile('CLAUDE.md', 'Branch feat/<id>-<slug>, report <file:line> for <finding ID>.\n')), []);
});
