#!/usr/bin/env node
// SPDX-License-Identifier: Apache-2.0
// Zero-dependency docs verifier for Evifact repositories.
// Usage: node scripts/verify-docs.mjs   (run from the repository root)
// Checks: Markdown non-empty and no U+FFFD, relative Markdown links resolve,
// JSON files parse, and the core repository files exist. External links are
// checked separately by the scheduled lychee workflow (optional).

import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const errors = [];
const stats = { markdown: 0, json: 0, links: 0 };

const read = (p) => fs.readFileSync(p, 'utf8').replace(/^\uFEFF/, '');
const exists = (p) => fs.existsSync(p);
const posix = (p) => p.split(path.sep).join('/');

function walk(dir, filter, out = [], depth = 0) {
  if (depth > 6 || !exists(dir)) return out;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    if (ent.name === '.git' || ent.name === 'node_modules' || ent.name === 'target') continue;
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) walk(full, filter, out, depth + 1);
    else if (filter(full)) out.push(full);
  }
  return out;
}

// Core files that doc 28 promises for the repository (Day 0). Missing ones fail
// once the repository is initialized; the starter kit layout keeps them optional
// only when run from templates/github itself.
const planningRoot = exists(path.join(root, 'templates/github')) && !exists(path.join(root, '.github'));
const fromKit = exists(path.join(root, '.github')) || path.basename(root) === 'github';
const required = planningRoot
  ? ['README.md', 'docs/PROJECT_STRUCTURE.md']
  : fromKit
    ? ['README.md', 'docs/PROJECT_STRUCTURE.md', '.github/ISSUE_TEMPLATE/config.yml']
    : [
        'README.md',
        'CONTRIBUTING.md',
        'CODE_OF_CONDUCT.md',
        'SECURITY.md',
        'LICENSE',
        'docs/PROJECT_STRUCTURE.md',
      ];
for (const rel of required) {
  if (!exists(path.join(root, rel))) errors.push('missing required file: ' + rel);
}

// Markdown checks
const mdFiles = walk(root, (f) => /\.md$/i.test(f));
const linkRe = /(?<!!)\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g;
for (const f of mdFiles) {
  stats.markdown++;
  const text = read(f);
  if (!text.trim()) errors.push('empty markdown: ' + posix(path.relative(root, f)));
  if (text.includes('\uFFFD')) errors.push('replacement char in: ' + posix(path.relative(root, f)));
  // Markdown links inside fenced code blocks are examples, not real links.
  const prose = text.replace(/^\s*```[\s\S]*?^\s*```\s*$/gm, '');
  for (const m of prose.matchAll(linkRe)) {
    const href = m[1];
    if (/^(https?:|mailto:|#)/i.test(href)) continue;
    if (href.startsWith('<') || href.includes('{{')) continue;
    const clean = href.split('#')[0].split('?')[0];
    if (!clean || clean.startsWith('/')) continue;
    stats.links++;
    const target = path.resolve(path.dirname(f), decodeURIComponent(clean));
    if (!exists(target)) {
      errors.push(
        'broken relative link in ' +
          posix(path.relative(root, f)) +
          ': ' +
          href
      );
    }
  }
}

// JSON / JSONC checks
const jsonFiles = walk(root, (f) => /\.jsonc?$/i.test(f));
for (const f of jsonFiles) {
  stats.json++;
  const rel = posix(path.relative(root, f));
  let text = read(f);
  if (rel.endsWith('.jsonc')) {
    text = text.replace(/^\s*\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '');
  }
  try {
    JSON.parse(text);
  } catch (e) {
    errors.push('invalid JSON in ' + rel + ': ' + e.message);
  }
}

// Kit-specific checks when the GitHub starter kit is present.
if (exists(path.join(root, 'templates/github/scripts/validate-github-kit.mjs'))) {
  const kitReadme = exists(path.join(root, 'templates/github/README.md'))
    ? read(path.join(root, 'templates/github/README.md'))
    : '';
  if (!kitReadme.includes('docs/30-standards-verification-and-free-bots.md')) {
    // Only a warning in the plan folder; the doc may not exist in an early copy.
    console.warn('WARN: templates/github/README.md does not reference docs/30 yet');
  }
}

if (errors.length) {
  console.error('DOCS VERIFY FAILED (' + errors.length + '):');
  for (const e of errors) console.error('  - ' + e);
  process.exit(1);
}
console.log(
  `Docs verify passed: markdown=${stats.markdown}, json=${stats.json}, relativeLinks=${stats.links}`
);
