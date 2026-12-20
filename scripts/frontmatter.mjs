// Minimal YAML frontmatter parser for the subset AI files use. No dependencies.
// Supported: `key: scalar` (plain, 'single', "double"), block lists (`- item`), inline lists
// (`[a, b]`), block scalars (`>`, `|`) and nested maps (kept opaque as `{}`).

const KEY_LINE = /^([A-Za-z_][\w-]*):(?:[ \t]+(.*))?$/;

/** @param {string} raw @returns {{ value?: unknown, error?: string }} */
export function parseScalar(raw) {
  const text = raw.trim();
  if (text === '') return { value: null };
  const first = text[0];
  if (first === "'") {
    const m = /^'((?:[^']|'')*)'\s*(?:#.*)?$/.exec(text);
    if (!m) return { error: 'unterminated or malformed single-quoted string' };
    return { value: m[1].replaceAll("''", "'") };
  }
  if (first === '"') {
    const m = /^("(?:[^"\\]|\\.)*")\s*(?:#.*)?$/.exec(text);
    if (!m) return { error: 'unterminated or malformed double-quoted string' };
    try {
      return { value: JSON.parse(m[1]) };
    } catch {
      return { error: 'invalid escape in double-quoted string' };
    }
  }
  if ('*&!%@`|>'.includes(first)) return { error: `plain value cannot start with "${first}"; quote it` };
  const plain = text.replace(/\s+#.*$/, '');
  if (/:(\s|$)/.test(plain)) return { error: 'plain value contains ": "; wrap it in quotes' };
  if (plain === 'true') return { value: true };
  if (plain === 'false') return { value: false };
  if (plain === 'null' || plain === '~') return { value: null };
  if (/^-?\d+$/.test(plain)) return { value: Number(plain) };
  return { value: plain };
}

/** Split on top-level commas, ignoring commas inside quotes or parentheses. */
export function splitTopLevel(text) {
  const parts = [];
  let depth = 0;
  let quote = '';
  let current = '';
  for (const ch of text) {
    if (quote) {
      if (ch === quote) quote = '';
    } else if (ch === "'" || ch === '"') quote = ch;
    else if (ch === '(' || ch === '[') depth++;
    else if (ch === ')' || ch === ']') depth--;
    else if (ch === ',' && depth === 0) {
      parts.push(current);
      current = '';
      continue;
    }
    current += ch;
  }
  parts.push(current);
  return parts.map((p) => p.trim()).filter((p) => p !== '');
}

/**
 * @param {string} text file content
 * @returns {{ present: boolean, data: Record<string, unknown>, keyLines: Record<string, number>,
 *   endLine: number, errors: { line: number, message: string }[] }}
 */
export function parseFrontmatter(text) {
  const lines = text.replace(/^\uFEFF/, '').split(/\r?\n/);
  const result = { present: false, data: {}, keyLines: {}, endLine: 0, errors: [] };
  if (lines[0].trimEnd() !== '---') return result;
  result.present = true;
  const end = lines.findIndex((l, i) => i > 0 && l.trimEnd() === '---');
  if (end === -1) {
    result.errors.push({ line: 1, message: 'frontmatter is not closed with "---"' });
    return result;
  }
  result.endLine = end + 1;
  const fail = (line, message) => result.errors.push({ line, message });

  let i = 1;
  while (i < end) {
    const line = lines[i];
    const lineNo = i + 1;
    if (line.trim() === '' || line.trimStart().startsWith('#')) {
      i++;
      continue;
    }
    const m = KEY_LINE.exec(line);
    if (!m) {
      fail(lineNo, `cannot parse frontmatter line: ${line.trim().slice(0, 60)}`);
      i++;
      continue;
    }
    const [, key, rest = ''] = m;
    if (key in result.keyLines) fail(lineNo, `duplicate key "${key}"`);
    result.keyLines[key] = lineNo;
    i++;

    const body = [];
    const collect = (pred) => {
      while (i < end && (lines[i].trim() === '' || pred(lines[i]))) body.push(lines[i++]);
      while (body.length && body[body.length - 1].trim() === '') body.pop();
    };

    const value = rest.replace(/\s+#.*$/, '').trim();
    if (value === '') {
      collect((l) => /^\s/.test(l) || /^-(\s|$)/.test(l));
      const items = body.filter((l) => l.trim() !== '');
      if (items.length === 0) result.data[key] = null;
      else if (/^\s*-(\s|$)/.test(items[0])) {
        const list = [];
        for (const item of items) {
          const im = /^\s*-(?:\s+(.*))?$/.exec(item);
          if (!im) {
            fail(lineNo, `key "${key}": list mixes items and other lines`);
            continue;
          }
          const s = parseScalar(im[1] ?? '');
          if (s.error) fail(lineNo, `key "${key}": ${s.error}`);
          else list.push(s.value);
        }
        result.data[key] = list;
      } else result.data[key] = {};
    } else if (/^[>|][+-]?$/.test(value)) {
      collect((l) => /^\s/.test(l));
      const parts = body.map((l) => l.trim());
      result.data[key] = value[0] === '>' ? parts.join(' ').trim() : parts.join('\n');
    } else if (value[0] === '[') {
      if (!value.endsWith(']')) fail(lineNo, `key "${key}": inline list is not closed with "]"`);
      else {
        const list = [];
        for (const part of splitTopLevel(value.slice(1, -1))) {
          const s = parseScalar(part);
          if (s.error) fail(lineNo, `key "${key}": ${s.error}`);
          else list.push(s.value);
        }
        result.data[key] = list;
      }
    } else if (value[0] === '{') {
      result.data[key] = {};
    } else {
      const s = parseScalar(rest);
      if (s.error) fail(lineNo, `key "${key}": ${s.error}`);
      else result.data[key] = s.value;
    }
  }
  return result;
}
