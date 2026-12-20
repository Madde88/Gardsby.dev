#!/usr/bin/env node
// CLI: node scripts/check-ai-files.mjs [root]. Walks the repo, runs the pure checks, prints
// one `file:line: message` per error (exit 1) or the counts (exit 0).
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { checkAiFiles, formatError } from './check-ai-content.mjs';

const SKIP_DIRS = new Set(['node_modules', '.git', '.next', '.implement']);
const SKIP_PATHS = new Set(['scripts/test-fixtures']);
const RELEVANT = [
  /(^|\/)\.claude\/skills\/[^/]+\/SKILL\.md$/,
  /(^|\/)\.claude\/skills\/[^/]+\/references\/.+/,
  /(^|\/)\.claude\/agents\/[^/]+\.md$/,
  /(^|\/)\.claude\/rules\/.+\.md$/,
  /(^|\/)(CLAUDE|AGENTS)\.md$/,
  /^\.claude\/settings\.json$/,
  /^\.claude\/hooks\/readonly-guard\.mjs$/,
];

/** @param {string} root @returns {Record<string, string>} */
export function collectFiles(root) {
  const files = {};
  const walk = (rel) => {
    for (const entry of readdirSync(path.join(root, rel), { withFileTypes: true })) {
      const next = rel ? `${rel}/${entry.name}` : entry.name;
      if (entry.isDirectory()) {
        if (!SKIP_DIRS.has(entry.name) && !SKIP_PATHS.has(next)) walk(next);
      } else if (entry.isFile() && RELEVANT.some((re) => re.test(next))) {
        files[next] = readFileSync(path.join(root, next), 'utf8');
      }
    }
  };
  walk('');
  return files;
}

export function run(root) {
  const { errors, counts } = checkAiFiles(collectFiles(root));
  if (errors.length > 0) {
    return { code: 1, out: errors.map(formatError).join('\n'), counts };
  }
  return { code: 0, out: `AI files OK: ${counts.agents} agents, ${counts.skills} skills, ${counts.rules} rules`, counts };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { code, out } = run(path.resolve(process.argv[2] ?? process.cwd()));
  (code === 0 ? console.log : console.error)(out);
  process.exitCode = code;
}
