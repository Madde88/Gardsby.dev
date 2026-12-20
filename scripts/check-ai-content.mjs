// Pure checks for the AI files (skills, agents, rules, CLAUDE.md, AGENTS.md, guard hook).
// Input: a map of repo-relative POSIX path -> file content. No I/O here.
import { parseFrontmatter, splitTopLevel } from './frontmatter.mjs';

export const MAX_SKILL_LINES = 300;
export const MAX_REFERENCE_LINES = 200;
export const MAX_REFERENCE_LINES_WITHOUT_TOC = 100;
export const MAX_MEMORY_LINES = 200;
export const GUARD_MATCHER = 'Write|Edit|NotebookEdit|Bash|PowerShell|Monitor|Skill';
export const GUARD_FILE = 'readonly-guard.mjs';

// Field lists: https://code.claude.com/docs/en/skills.md#frontmatter-reference and
// https://code.claude.com/docs/en/sub-agents.md (supported frontmatter fields), read 2026-12-20.
export const SKILL_FIELDS = new Set([
  'name', 'description', 'when_to_use', 'argument-hint', 'arguments', 'disable-model-invocation',
  'user-invocable', 'allowed-tools', 'disallowed-tools', 'model', 'effort', 'context', 'agent',
  'background', 'hooks', 'paths', 'shell', 'metadata', 'license', 'compatibility',
]);
export const AGENT_FIELDS = new Set([
  'name', 'description', 'tools', 'disallowedTools', 'model', 'permissionMode', 'maxTurns',
  'autoCompactWindow', 'skills', 'mcpServers', 'hooks', 'memory', 'background', 'omitClaudeMd',
  'effort', 'isolation', 'color', 'initialPrompt', 'experimental',
]);
export const RULE_FIELDS = new Set(['paths']);
export const MODEL_ALIASES = new Set(['sonnet', 'opus', 'haiku', 'fable', 'inherit']);
export const EFFORTS = new Set(['low', 'medium', 'high', 'xhigh', 'max']);
export const PERMISSION_MODES = new Set(['default', 'acceptEdits', 'auto', 'dontAsk', 'bypassPermissions', 'plan', 'manual']);
export const MEMORY_SCOPES = new Set(['user', 'project', 'local']);
export const COLORS = new Set(['red', 'blue', 'green', 'yellow', 'purple', 'orange', 'pink', 'cyan']);
// Built-in tool names from https://code.claude.com/docs/en/tools-reference.md (plus the `Task` alias of `Agent`).
export const KNOWN_TOOLS = new Set([
  'Agent', 'Task', 'Artifact', 'AskUserQuestion', 'Bash', 'CodeHost', 'CronCreate', 'CronDelete', 'CronList', 'Edit',
  'EndConversation', 'EnterPlanMode', 'EnterWorktree', 'ExitPlanMode', 'ExitWorktree', 'Glob', 'Grep', 'ListAgents',
  'ListMcpResourcesTool', 'ListPlugins', 'ListSkills', 'LSP', 'McpEvents', 'Monitor', 'NotebookEdit', 'PowerShell',
  'PushNotification', 'Read', 'ReadMcpResourceTool', 'RemoteTrigger', 'REPL', 'ReportFindings', 'ScheduleWakeup',
  'SearchPlugins', 'SearchSkills', 'SendFeedback', 'SendMessage', 'SendUserFile', 'ShareOnboardingGuide', 'Skill',
  'SubagentHandback', 'SuggestPluginInstall', 'SuggestSkills', 'TaskCreate', 'TaskGet', 'TaskList', 'TaskOutput',
  'TaskStop', 'TaskUpdate', 'TodoWrite', 'ToolSearch', 'WaitForMcpServers', 'WebFetch', 'WebSearch', 'Workflow', 'Write',
]);

const NAME_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const MCP_TOOL_RE = /^mcp__[A-Za-z0-9_-]+(?:__[A-Za-z0-9_*-]+)*$/;
const MODEL_ID_RE = /^claude-[a-z0-9][a-z0-9.-]*(?:\[[a-z0-9]+\])?$/;

const SKILL_RE = /^((?:.*\/)?\.claude)\/skills\/([^/]+)\/SKILL\.md$/;
const REFERENCE_RE = /^((?:.*\/)?\.claude)\/skills\/([^/]+)\/references\/(.+)$/;
const AGENT_RE = /^((?:.*\/)?\.claude)\/agents\/([^/]+)\.md$/;
const RULE_RE = /^(?:.*\/)?\.claude\/rules\/(.+)\.md$/;
const MEMORY_RE = /(?:^|\/)(CLAUDE|AGENTS)\.md$/;

const lineCount = (text) => text.replace(/\n$/, '').split('\n').length;

/** @returns {{ errors: { file: string, line: number, message: string }[], counts: { agents: number, skills: number, rules: number } }} */
export function checkAiFiles(files) {
  const errors = [];
  const counts = { agents: 0, skills: 0, rules: 0 };
  const err = (file, line, message) => errors.push({ file, line, message });
  const paths = Object.keys(files).sort();

  // Skills known per .claude directory, so `skills:` can resolve against the same part or the root.
  const skillsByBase = new Map();
  for (const p of paths) {
    const m = SKILL_RE.exec(p);
    if (m) skillsByBase.set(m[1], (skillsByBase.get(m[1]) ?? new Set()).add(m[2]));
  }
  const skillExists = (base, name) => skillsByBase.get(base)?.has(name) || skillsByBase.get('.claude')?.has(name);

  for (const p of paths) {
    let m;
    if ((m = SKILL_RE.exec(p))) {
      counts.skills++;
      checkSkill(p, m[2], files[p], files, err);
    } else if ((m = REFERENCE_RE.exec(p))) {
      checkReference(p, m[2], m[3], files[p], files, err);
    } else if ((m = AGENT_RE.exec(p))) {
      counts.agents++;
      checkAgent(p, m[2], m[1], files[p], skillExists, skillsByBase, files, err);
    } else if (RULE_RE.test(p)) {
      counts.rules++;
      checkRule(p, files[p], err);
    } else if (MEMORY_RE.test(p)) {
      checkMemory(p, files[p], err);
    }
  }
  checkGuard(files, err);
  checkReadonlyAgents(files, err);
  checkPlaceholders(files, err);
  return { errors, counts };
}

function frontmatterOrFail(file, text, err, { required }) {
  const fm = parseFrontmatter(text);
  if (!fm.present) {
    if (required) err(file, 1, 'missing YAML frontmatter (the first line must be "---")');
    return null;
  }
  for (const e of fm.errors) err(file, e.line, e.message);
  return fm;
}

function unknownFields(file, fm, allowed, err) {
  for (const key of Object.keys(fm.data)) {
    if (!allowed.has(key)) err(file, fm.keyLines[key], `unknown frontmatter field "${key}" (Claude Code ignores it silently)`);
  }
}

const line = (fm, key) => fm.keyLines[key] ?? 1;
const isString = (v) => typeof v === 'string' && v.trim() !== '';
export const isBool = (v) => typeof v === 'boolean' || (typeof v === 'string' && /^(true|false|yes|no|on|off|1|0)$/i.test(v)) || v === 1 || v === 0;

function asList(value) {
  if (Array.isArray(value)) return value.map(String);
  if (typeof value === 'string') return splitTopLevel(value);
  return null;
}

function checkSkill(file, folder, text, files, err) {
  const fm = frontmatterOrFail(file, text, err, { required: true });
  const total = lineCount(text);
  if (total > MAX_SKILL_LINES) err(file, MAX_SKILL_LINES + 1, `SKILL.md has ${total} lines; the limit is ${MAX_SKILL_LINES} (MAX_SKILL_LINES), move detail into references/`);
  if (!fm) return;
  unknownFields(file, fm, SKILL_FIELDS, err);
  const { data } = fm;
  if (!isString(data.name)) err(file, line(fm, 'name'), 'missing "name"');
  else {
    if (data.name !== folder) err(file, line(fm, 'name'), `name "${data.name}" must match the folder "${folder}"`);
    if (!NAME_RE.test(data.name) || data.name.length > 64) err(file, line(fm, 'name'), 'name must be lowercase letters, digits and hyphens, at most 64 characters');
  }
  if (!isString(data.description)) err(file, line(fm, 'description'), 'missing "description"');
  else if (data.description.length + (isString(data.when_to_use) ? data.when_to_use.length : 0) > 1536) {
    err(file, line(fm, 'description'), 'description plus when_to_use exceeds 1536 characters (truncated in the skill listing)');
  }
  for (const key of ['disable-model-invocation', 'user-invocable', 'background']) {
    if (key in data && !isBool(data[key])) err(file, line(fm, key), `"${key}" must be true or false`);
  }
  if ('effort' in data && !EFFORTS.has(data.effort)) err(file, line(fm, 'effort'), `effort must be one of ${[...EFFORTS].join(', ')}`);
  if ('context' in data && data.context !== 'fork') err(file, line(fm, 'context'), 'context must be "fork"');
  if ('shell' in data && !['bash', 'powershell'].includes(data.shell)) err(file, line(fm, 'shell'), 'shell must be "bash" or "powershell"');

  // Every reference file under this skill must be named in SKILL.md; every named reference must exist.
  const prefix = file.replace(/SKILL\.md$/, 'references/');
  const refs = Object.keys(files).filter((p) => p.startsWith(prefix));
  const named = new Map();
  text.split('\n').forEach((l, i) => {
    for (const r of l.matchAll(/references\/([A-Za-z0-9._/-]+?\.md)/g)) if (!named.has(r[1])) named.set(r[1], i + 1);
  });
  for (const [ref, at] of named) {
    if (!(prefix + ref in files)) err(file, at, `references/${ref} is named but does not exist`);
  }
  for (const r of refs) {
    const rel = r.slice(prefix.length);
    if (!named.has(rel)) err(file, 1, `references/${rel} is not named in SKILL.md as "references/${rel}"`);
  }
}

function checkReference(file, skill, rel, text, files, err) {
  if (rel.includes('/')) {
    err(file, 1, 'reference files must sit directly in references/ (one level deep)');
    return;
  }
  if (!rel.endsWith('.md')) return;
  const total = lineCount(text);
  const lines = text.split('\n');
  if (total > MAX_REFERENCE_LINES) err(file, MAX_REFERENCE_LINES + 1, `reference has ${total} lines; the limit is ${MAX_REFERENCE_LINES} (MAX_REFERENCE_LINES), split it by domain`);

  if (total > MAX_REFERENCE_LINES_WITHOUT_TOC) {
    const headings = [];
    lines.forEach((l, i) => {
      const hm = /^## (.+?)\s*$/.exec(l);
      if (hm) headings.push({ text: hm[1], line: i + 1 });
    });
    if (headings.length === 0 || headings[0].text !== 'Contents') {
      err(file, headings[0]?.line ?? 1, `reference has ${total} lines (over ${MAX_REFERENCE_LINES_WITHOUT_TOC}); its first "## " heading must be "## Contents"`);
    } else {
      const start = headings[0].line;
      const stop = headings[1]?.line ?? lines.length + 1;
      const toc = lines.slice(start, stop - 1).join('\n').toLowerCase();
      for (const h of headings.slice(1)) {
        if (!toc.includes(h.text.toLowerCase())) err(file, start, `## Contents does not list the heading "${h.text}"`);
      }
    }
  }

  // A reference never names another reference file, in its own skill or another.
  const siblings = Object.keys(files)
    .filter((p) => REFERENCE_RE.test(p) && p !== file)
    .map((p) => p.split('/').pop());
  lines.forEach((l, i) => {
    if (/references\/[A-Za-z0-9._-]+\.md/.test(l)) err(file, i + 1, 'a reference file must not name another reference file; point to the skill instead');
    else {
      for (const s of new Set(siblings)) {
        if (new RegExp(`(^|[^A-Za-z0-9._-])${s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}($|[^A-Za-z0-9_-])`).test(l)) {
          err(file, i + 1, `a reference file must not name another reference file ("${s}"); point to the skill instead`);
          break;
        }
      }
    }
  });
}

function checkAgent(file, stem, base, text, skillExists, skillsByBase, files, err) {
  const fm = frontmatterOrFail(file, text, err, { required: true });
  if (!fm) return;
  unknownFields(file, fm, AGENT_FIELDS, err);
  const { data } = fm;
  if (!isString(data.name)) err(file, line(fm, 'name'), 'missing "name"');
  else {
    if (data.name !== stem) err(file, line(fm, 'name'), `name "${data.name}" must match the file name "${stem}"`);
    if (data.name.includes(':') || data.name.length > 256) err(file, line(fm, 'name'), 'name must not contain ":" and has at most 256 characters');
  }
  if (!isString(data.description)) err(file, line(fm, 'description'), 'missing "description"');

  for (const key of ['tools', 'disallowedTools']) {
    if (!(key in data)) continue;
    const list = asList(data[key]);
    if (!list || list.length === 0) {
      err(file, line(fm, key), `"${key}" must be a comma-separated string or a list`);
      continue;
    }
    for (const tool of list) {
      const name = tool.replace(/\(.*\)$/, '').trim();
      if (!KNOWN_TOOLS.has(name) && !MCP_TOOL_RE.test(name)) err(file, line(fm, key), `unknown tool "${tool}" in ${key}`);
    }
  }
  if ('model' in data && !(typeof data.model === 'string' && (MODEL_ALIASES.has(data.model) || MODEL_ID_RE.test(data.model)))) {
    err(file, line(fm, 'model'), `unknown model "${data.model}" (use ${[...MODEL_ALIASES].join(', ')} or a full model ID)`);
  }
  if ('effort' in data && !EFFORTS.has(data.effort)) err(file, line(fm, 'effort'), `effort must be one of ${[...EFFORTS].join(', ')}`);
  if ('permissionMode' in data && !PERMISSION_MODES.has(data.permissionMode)) err(file, line(fm, 'permissionMode'), `permissionMode must be one of ${[...PERMISSION_MODES].join(', ')}`);
  if ('maxTurns' in data && !(Number.isInteger(data.maxTurns) && data.maxTurns > 0)) err(file, line(fm, 'maxTurns'), 'maxTurns must be a positive integer');
  if ('memory' in data && !MEMORY_SCOPES.has(data.memory)) err(file, line(fm, 'memory'), 'memory must be user, project or local');
  if ('isolation' in data && data.isolation !== 'worktree') err(file, line(fm, 'isolation'), 'isolation must be "worktree"');
  if ('color' in data && !COLORS.has(data.color)) err(file, line(fm, 'color'), `color must be one of ${[...COLORS].join(', ')}`);
  for (const key of ['background', 'omitClaudeMd']) {
    if (key in data && !isBool(data[key])) err(file, line(fm, key), `"${key}" must be true or false`);
  }
  if ('skills' in data) {
    const list = asList(data.skills);
    if (!list) err(file, line(fm, 'skills'), '"skills" must be a list of skill names');
    else {
      for (const skill of list) {
        if (!skillExists(base, skill)) err(file, line(fm, 'skills'), `preloaded skill "${skill}" does not exist (no ${base}/skills/${skill}/SKILL.md)`);
        else {
          const dir = skillsByBase.get(base)?.has(skill) ? base : '.claude';
          const skillFm = parseFrontmatter(files[`${dir}/skills/${skill}/SKILL.md`] ?? '');
          if (skillFm.present && /^(true|yes|on|1)$/i.test(String(skillFm.data['disable-model-invocation']))) {
            err(file, line(fm, 'skills'), `skill "${skill}" sets disable-model-invocation and cannot be preloaded into a subagent`);
          }
        }
      }
    }
  }
}

function checkRule(file, text, err) {
  const fm = frontmatterOrFail(file, text, err, { required: false });
  if (!fm) return;
  unknownFields(file, fm, RULE_FIELDS, err);
  if ('paths' in fm.data) {
    const list = asList(fm.data.paths);
    if (!list || list.length === 0) err(file, line(fm, 'paths'), '"paths" must be a non-empty list of glob patterns');
  }
}

function checkMemory(file, text, err) {
  const total = lineCount(text);
  if (text.trim() === '') err(file, 1, 'file is empty');
  else if (total > MAX_MEMORY_LINES) err(file, MAX_MEMORY_LINES + 1, `${file.split('/').pop()} has ${total} lines; the limit is ${MAX_MEMORY_LINES} (MAX_MEMORY_LINES)`);
}

const lineOf = (text, needle) => {
  const idx = text.split('\n').findIndex((l) => l.includes(needle));
  return idx === -1 ? 1 : idx + 1;
};

function checkGuard(files, err) {
  const settingsPath = '.claude/settings.json';
  const guardPath = `.claude/hooks/${GUARD_FILE}`;
  if (!(guardPath in files)) err(guardPath, 1, 'guard hook file is missing');
  if (!(settingsPath in files)) {
    err(settingsPath, 1, `missing; it must register ${GUARD_FILE} as a PreToolUse hook`);
    return;
  }
  const text = files[settingsPath];
  let settings;
  try {
    settings = JSON.parse(text);
  } catch (e) {
    err(settingsPath, 1, `invalid JSON: ${e.message}`);
    return;
  }
  const entries = Array.isArray(settings?.hooks?.PreToolUse) ? settings.hooks.PreToolUse : [];
  const guarded = entries.filter((entry) =>
    (entry?.hooks ?? []).some((h) => [h?.command, ...(Array.isArray(h?.args) ? h.args : [])].some((s) => typeof s === 'string' && s.includes(GUARD_FILE))));
  if (guarded.length === 0) {
    err(settingsPath, lineOf(text, 'PreToolUse'), `hooks.PreToolUse does not register ${GUARD_FILE}`);
    return;
  }
  const hookOf = (e) => (e.hooks ?? []).find((h) => [h?.command, ...(Array.isArray(h?.args) ? h.args : [])].some((s) => typeof s === 'string' && s.includes(GUARD_FILE)));
  for (const e of guarded) {
    const hook = hookOf(e);
    if (hook.onFailure !== 'block') err(settingsPath, lineOf(text, GUARD_FILE), 'guard hook must set "onFailure": "block" so a crashing guard blocks the call');
    if (!(typeof hook.timeout === 'number' && hook.timeout > 0)) err(settingsPath, lineOf(text, GUARD_FILE), 'guard hook must set a positive "timeout"');
  }
  const want = [...GUARD_MATCHER.split('|')].sort().join('|');
  const ok = guarded.some((e) => typeof e.matcher === 'string' && e.matcher.split('|').map((s) => s.trim()).sort().join('|') === want);
  if (!ok) err(settingsPath, lineOf(text, '"matcher"'), `guard hook matcher must cover exactly "${GUARD_MATCHER}", got "${guarded[0].matcher ?? ''}"`);
}

function checkReadonlyAgents(files, err) {
  const guard = files[`.claude/hooks/${GUARD_FILE}`];
  const set = guard && /READONLY_AGENTS\s*=\s*new Set\(\[([^\]]*)\]/.exec(guard);
  if (!set) return;
  const listed = new Set([...set[1].matchAll(/['"]([^'"]+)['"]/g)].map((m) => m[1]));
  for (const p of Object.keys(files)) {
    const m = AGENT_RE.exec(p);
    if (!m || !(m[2] === 'planner' || m[2].endsWith('-reviewer'))) continue;
    if (!listed.has(m[2])) err(p, 1, `read-only agent "${m[2]}" is not listed in READONLY_AGENTS in .claude/hooks/${GUARD_FILE}`);
  }
}

// Kit placeholders from templates/README.md "Kit placeholders"; run-time fill-ins (<id>, <slug>...) are left alone.
const KIT_PLACEHOLDERS = [
  'project', 'owner', 'owner language', 'code language', 'gate command', 'full gate command', 'install command',
  'dependency dir', 'part test command', 'AI-file check command', 'spec file', 'roadmap file', 'setup spec file',
  'refinement inbox file', 'requirement ID', 'security requirement IDs', 'security requirements section',
  'architecture requirement IDs', 'UX requirement IDs', 'max parallel runs', 'max comment lines', 'max changed lines',
  'regression limit', 'part', 'part path', 'part skill', 'ui part', 'ui part path', 'ui skill', 'backend part',
  'backend part path', 'backend skill', 'backend source glob', 'library part', 'library part path', 'library skill',
  'shared library paths', 'persistence skill', 'persistence part path', 'persistence paths', 'persistence path regex',
  'architecture skill', 'generated paths', 'generated paths glob', 'migrations glob', 'schema or model source',
  'generator command', 'migration command', 'org', 'repo name', 'package manager', 'build tool', 'package name',
  'package', 'docs site of your stack', 'stack documentation source', 'version manifests', 'manifest files',
  'root config files', 'suppression files', 'lint and config files', 'TEST_DB variable', 'REQUIRE_DB variable',
  'read-only agents', 'unit test framework', 'browser test tool', 'formatter', 'linter', 'compiler or type checker', 'repo',
];
const KIT_PLACEHOLDER_PREFIXES = ['persistence API regex', 'shared contract term', 'vendor stack'];
const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const PLACEHOLDER_RE = new RegExp(`<(${[...KIT_PLACEHOLDERS.map(escapeRe), ...KIT_PLACEHOLDER_PREFIXES.map((p) => `${escapeRe(p)}[^>]*`)].join('|')})>`, 'g');

function checkPlaceholders(files, err) {
  for (const [p, text] of Object.entries(files)) {
    if (p.endsWith('.json')) continue;
    text.split('\n').forEach((l, i) => {
      for (const m of l.matchAll(PLACEHOLDER_RE)) err(p, i + 1, `kit placeholder "${m[0]}" is still there; replace it or delete the line`);
    });
  }
}

export const formatError = (e) => `${e.file}:${e.line}: ${e.message}`;
