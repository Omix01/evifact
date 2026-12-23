#!/usr/bin/env node
// SPDX-License-Identifier: Apache-2.0
// Zero-dependency validator for the Evifact GitHub starter kit.
//
// Works in two layouts:
//   1) Staged kit:  templates/github/scripts/validate-github-kit.mjs
//      (files live in templates/github/)
//   2) Copied repo: <repo>/scripts/validate-github-kit.mjs
//      (files live in <repo>/.github/ and release configs at <repo>/)
//
// Usage: node scripts/validate-github-kit.mjs
// Exit code: 0 when there are no errors (warnings allowed), 1 otherwise.
//
// It encodes the documented GitHub rules that silently break issue forms:
// https://docs.github.com/en/communities/using-templates-to-encourage-useful-issues-and-pull-requests/syntax-for-githubs-form-schema
// https://docs.github.com/en/communities/using-templates-to-encourage-useful-issues-and-pull-requests/common-validation-errors-when-creating-issue-forms

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const base = path.resolve(here, '..');
const repoLayout = fs.existsSync(path.join(base, '.github'));
const kit = repoLayout ? path.join(base, '.github') : base;
const root = base;

const errors = [];
const warnings = [];
const stats = { forms: 0, elements: 0, workflows: 0, labels: 0, unpinnedActions: 0 };

const exists = (p) => fs.existsSync(p);
const read = (p) => fs.readFileSync(p, 'utf8').replace(/^\uFEFF/, '');
const readIf = (p) => (exists(p) ? read(p) : null);

function loadLabels() {
  const p = path.join(kit, 'labels.yml');
  if (!exists(p)) {
    errors.push('labels.yml is missing (expected at ' + p + ')');
    return new Set();
  }
  const names = [];
  for (const line of read(p).split(/\r?\n/)) {
    const m = line.match(/^\s*-\s*name:\s*(.+?)\s*$/);
    if (m) names.push(m[1].replace(/^["']|["']$/g, ''));
  }
  const seen = new Set();
  for (const n of names) {
    if (seen.has(n)) errors.push('labels.yml has duplicate label: ' + n);
    seen.add(n);
  }
  if (!seen.size) errors.push('labels.yml contains no labels');
  stats.labels = seen.size;
  return seen;
}

const labels = loadLabels();

// ---------- Issue forms ----------
const FORM_TOP_KEYS = new Set(['name', 'description', 'title', 'labels', 'assignees', 'projects', 'type', 'body']);
const FORM_REQUIRED_TOP = ['name', 'description', 'body'];
const FORBIDDEN_KEYS = new Set(['y', 'Y', 'yes', 'Yes', 'YES', 'n', 'N', 'no', 'No', 'NO', 'true', 'True', 'TRUE', 'false', 'False', 'FALSE', 'on', 'On', 'ON', 'off', 'Off', 'OFF']);
const TYPES = new Set(['markdown', 'input', 'textarea', 'dropdown', 'checkboxes', 'upload']);
const ATTRS = {
  markdown: new Set(['value']),
  input: new Set(['label', 'description', 'placeholder', 'value']),
  textarea: new Set(['label', 'description', 'placeholder', 'value', 'render']),
  dropdown: new Set(['label', 'description', 'multiple', 'options', 'default']),
  checkboxes: new Set(['label', 'description', 'options']),
  upload: new Set(['label', 'description']),
};
const REQUIRED_ATTRS = {
  markdown: ['value'],
  input: ['label'],
  textarea: ['label'],
  dropdown: ['label', 'options'],
  checkboxes: ['label', 'options'],
  upload: ['label'],
};

function validateForm(file, text) {
  const lines = text.split(/\r?\n/);
  const top = new Map();
  for (const line of lines) {
    if (!line || /^\s/.test(line) || line.startsWith('#')) continue;
    const m = line.match(/^([A-Za-z_][\w-]*):\s*(.*)$/);
    if (m) top.set(m[1], m[2]);
  }
  for (const key of top.keys()) {
    if (!FORM_TOP_KEYS.has(key)) errors.push(`${file}: unsupported top-level key '${key}'`);
    if (FORBIDDEN_KEYS.has(key)) errors.push(`${file}: forbidden key '${key}' (YAML boolean-like key)`);
  }
  for (const key of FORM_REQUIRED_TOP) {
    if (!top.has(key)) errors.push(`${file}: missing required top-level key '${key}'`);
  }
  const name = (top.get('name') || '').replace(/^["']|["']$/g, '').trim();
  // Community-reported behavior: names shorter than 3 chars are not listed in the chooser.
  if (name && name.length < 3) errors.push(`${file}: name must be at least 3 characters (got ${name.length})`);
  if (top.has('description') && !(top.get('description') || '').trim()) errors.push(`${file}: description is empty`);
  if (top.has('labels')) {
    const lm = text.match(/^labels:\s*\[(.*)\]\s*$/m);
    if (!lm) errors.push(`${file}: labels must be a JSON-style inline array, e.g. ["bug", "needs-triage"]`);
    else {
      for (const raw of lm[1].split(',')) {
        const lab = raw.trim().replace(/^["']|["']$/g, '');
        if (lab && !labels.has(lab)) errors.push(`${file}: label '${lab}' is not defined in labels.yml`);
      }
    }
  }
  if (!/^\s*#.*https:\/\/docs\.github\.com\//m.test(text)) {
    warnings.push(`${file}: no reference link to GitHub issue-form docs in a header comment`);
  }
  if (!top.has('body')) return;

  const bodyStart = lines.findIndex((l) => /^body:\s*$/.test(l));
  if (bodyStart === -1) return;
  const bodyLines = lines.slice(bodyStart + 1);
  const elements = [];
  let cur = null;
  for (const line of bodyLines) {
    if (/^\S/.test(line)) break;
    const tm = line.match(/^  - type:\s*(\S+)\s*$/);
    if (tm) {
      cur = { type: tm[1], lines: [] };
      elements.push(cur);
    } else if (cur) {
      cur.lines.push(line);
    } else if (line.trim() && !line.trim().startsWith('#')) {
      errors.push(`${file}: content in body before the first '- type:' element`);
      break;
    }
  }
  if (!elements.length) {
    errors.push(`${file}: body has no form elements`);
    return;
  }
  const ids = new Set();
  for (const el of elements) {
    stats.elements++;
    if (!TYPES.has(el.type)) {
      errors.push(`${file}: unsupported element type '${el.type}'`);
      continue;
    }
    const block = el.lines.join('\n');
    const idm = block.match(/^    id:\s*(.+?)\s*$/m);
    const id = idm ? idm[1].replace(/^["']|["']$/g, '') : null;
    if (el.type === 'markdown') {
      if (id) errors.push(`${file}: markdown element must not have an id`);
    } else {
      if (!id) errors.push(`${file}: ${el.type} element is missing 'id'`);
      else {
        if (!/^[A-Za-z0-9_-]+$/.test(id)) errors.push(`${file}: invalid id '${id}' (letters, numbers, -, _ only)`);
        if (ids.has(id)) errors.push(`${file}: duplicate id '${id}'`);
        ids.add(id);
      }
    }
    // Locate attributes block and validations block
    const attrIdx = el.lines.findIndex((l) => /^    attributes:\s*$/.test(l));
    if (attrIdx === -1) {
      errors.push(`${file}: ${el.type}${id ? '#' + id : ''} is missing 'attributes'`);
      continue;
    }
    const attrLines = [];
    let validationsLine = null;
    for (let i = attrIdx + 1; i < el.lines.length; i++) {
      const l = el.lines[i];
      if (/^    [A-Za-z_][\w-]*:/.test(l)) {
        if (/^    validations:\s*$/.test(l)) validationsLine = l;
        break;
      }
      attrLines.push(l);
    }
    const attrKeys = new Set();
    for (const l of attrLines) {
      const km = l.match(/^      ([A-Za-z_][\w-]*):/);
      if (km) attrKeys.add(km[1]);
    }
    for (const k of attrKeys) {
      if (!ATTRS[el.type].has(k)) errors.push(`${file}: ${el.type}${id ? '#' + id : ''} has unsupported attribute '${k}'`);
    }
    for (const k of REQUIRED_ATTRS[el.type]) {
      if (!attrKeys.has(k)) errors.push(`${file}: ${el.type}${id ? '#' + id : ''} is missing required attribute '${k}'`);
    }
    if ((el.type === 'dropdown' || el.type === 'checkboxes') && attrKeys.has('options')) {
      const optIdx = attrLines.findIndex((l) => /^      options:\s*$/.test(l));
      const optLines = [];
      if (optIdx !== -1) {
        for (let i = optIdx + 1; i < attrLines.length; i++) {
          const l = attrLines[i];
          if (/^      [A-Za-z_][\w-]*:/.test(l)) break;
          optLines.push(l);
        }
      }
      if (el.type === 'dropdown' && !optLines.some((l) => /^\s+-\s+\S/.test(l))) {
        errors.push(`${file}: dropdown${id ? '#' + id : ''} has no options`);
      }
      if (el.type === 'checkboxes' && !optLines.some((l) => /^\s+-\s+label:\s*\S/.test(l))) {
        errors.push(`${file}: checkboxes${id ? '#' + id : ''} has no options with a label`);
      }
    }
    if (block.includes('validations:') && !/^      required:\s*(true|false)\s*$/m.test(block)) {
      errors.push(`${file}: ${el.type}${id ? '#' + id : ''} has validations without boolean 'required'`);
    }
    void validationsLine;
  }
}

const formsDir = path.join(kit, 'ISSUE_TEMPLATE');
if (!exists(formsDir)) {
  errors.push('ISSUE_TEMPLATE directory is missing at ' + formsDir);
} else {
  const formFiles = fs.readdirSync(formsDir).filter((f) => /\.ya?ml$/.test(f));
  for (const f of formFiles) {
    const full = path.join(formsDir, f);
    const text = read(full);
    if (f === 'config.yml' || f === 'config.yaml') {
      if (!/^blank_issues_enabled:\s*(true|false)\s*$/m.test(text)) errors.push(`${f}: missing boolean blank_issues_enabled`);
      const blocks = text.split(/^\s*-\s+name:/m).slice(1);
      if (!blocks.length) errors.push(`${f}: contact_links has no entries (or no '- name:' entries)`);
      for (const b of blocks) {
        if (!/^\s+url:\s*https:\/\/\S+/m.test(b)) errors.push(`${f}: contact link missing https url`);
        if (!/^\s+about:\s*\S+/m.test(b)) errors.push(`${f}: contact link missing about`);
      }
      if (!/^\s*#.*https:\/\/docs\.github\.com\//m.test(text)) warnings.push(`${f}: add a reference comment to the GitHub issue-template config docs`);
    } else {
      stats.forms++;
      validateForm(f, text);
    }
  }
  if (!formFiles.length) errors.push('ISSUE_TEMPLATE has no files');
}

// ---------- Pull request template ----------
const prPath = path.join(kit, 'PULL_REQUEST_TEMPLATE.md');
if (!exists(prPath)) {
  errors.push('PULL_REQUEST_TEMPLATE.md is missing');
} else {
  const pr = read(prPath);
  for (const head of ['## What & why', '## Verification', '## Checklist']) {
    if (!pr.includes(head)) errors.push(`PULL_REQUEST_TEMPLATE.md missing section: ${head}`);
  }
  if (!pr.includes('CONTRIBUTING.md')) errors.push('PULL_REQUEST_TEMPLATE.md does not reference CONTRIBUTING.md');
  if (!pr.includes('git commit -s')) errors.push('PULL_REQUEST_TEMPLATE.md does not mention DCO sign-off command (git commit -s)');
  const hasDcoLink = [...pr.matchAll(/https?:\/\/\S+/g)].some((m) => {
    try {
      const u = new URL(m[0]);
      return u.protocol === 'https:' && u.hostname === 'developercertificate.org';
    } catch {
      return false;
    }
  });
  if (!hasDcoLink) warnings.push('PULL_REQUEST_TEMPLATE.md: add DCO reference URL');
}

// ---------- Labels and labeler cross-check ----------
const labelerPath = path.join(kit, 'labeler.yml');
if (exists(labelerPath)) {
  for (const line of read(labelerPath).split(/\r?\n/)) {
    const m = line.match(/^([A-Za-z0-9_-]+):\s*$/);
    if (m && !labels.has(m[1])) errors.push(`labeler.yml uses label '${m[1]}' that is not in labels.yml`);
  }
} else {
  errors.push('labeler.yml is missing');
}

// ---------- Workflows ----------
const wfDir = path.join(kit, 'workflows');
if (!exists(wfDir)) {
  errors.push('workflows directory is missing');
} else {
  const wfFiles = fs.readdirSync(wfDir).filter((f) => /\.ya?ml$/.test(f));
  for (const f of wfFiles) {
    stats.workflows++;
    const text = read(path.join(wfDir, f));
    const lines = text.split(/\r?\n/);
    if (!/^name:\s*\S+/m.test(text)) errors.push(`${f}: missing top-level name`);
    if (!/^on:\s*/m.test(text)) errors.push(`${f}: missing top-level 'on:'`);
    if (!/^jobs:\s*$/m.test(text)) errors.push(`${f}: missing top-level jobs:`);
    if (!/^permissions:\s*/m.test(text) && !/^\s+permissions:\s*/m.test(text)) errors.push(`${f}: no permissions block (least privilege required)`);
    if (/write-all/.test(text)) errors.push(`${f}: uses write-all (forbidden)`);
    const isPullRequestTarget = /pull_request_target:/.test(text);
    if (isPullRequestTarget && /uses:\s*actions\/checkout@/.test(text)) {
      errors.push(`${f}: pull_request_target together with actions/checkout is forbidden`);
    }
    for (const line of lines) {
      const um = line.match(/^\s*-?\s*uses:\s*([^\s#]+)\s*(#.*)?$/);
      if (!um) continue;
      const ref = um[1];
      const at = ref.lastIndexOf('@');
      const sha = at >= 0 ? ref.slice(at + 1) : '';
      if (!/^[0-9a-f]{40}$/i.test(sha)) {
        stats.unpinnedActions++;
        warnings.push(`${f}: action '${ref}' is not pinned to a full commit SHA (required before enabling)`);
      }
    }
  }
  if (!wfFiles.length) errors.push('workflows has no files');
}

// ---------- CODEOWNERS ----------
const codeownersPath = path.join(kit, 'CODEOWNERS');
if (!exists(codeownersPath)) {
  errors.push('CODEOWNERS is missing');
} else {
  const co = read(codeownersPath);
  for (const line of co.split(/\r?\n/)) {
    const t = line.trim();
    if (!t || t.startsWith('#')) continue;
    const parts = t.split(/\s+/);
    if (parts.length < 2 || !parts.slice(1).some((x) => x.includes('@'))) {
      errors.push(`CODEOWNERS line has no owner: ${t}`);
    }
  }
  if (co.includes('@Omix01/')) warnings.push('CODEOWNERS still contains @Omix01 placeholder (replace before launch)');
}

// ---------- Dependabot ----------
const depPath = path.join(kit, 'dependabot.yml');
if (!exists(depPath)) {
  errors.push('dependabot.yml is missing');
} else {
  const dep = read(depPath);
  if (!/^version:\s*2\s*$/m.test(dep)) errors.push('dependabot.yml missing version: 2');
  if (!/^updates:\s*$/m.test(dep)) errors.push('dependabot.yml missing updates:');
  if (!/github-actions/.test(dep)) errors.push('dependabot.yml does not cover github-actions ecosystem');
}

// ---------- Root config files ----------
for (const [label, rel, required] of [
  ['release-please-config.json', 'release-please-config.json', !repoLayout],
  ['.release-please-manifest.json', '.release-please-manifest.json', !repoLayout],
  ['markdownlint.jsonc', 'markdownlint.jsonc', !repoLayout],
  ['editorconfig', 'editorconfig', !repoLayout],
]) {
  const p = path.join(root, rel);
  if (!exists(p)) {
    if (required) errors.push(`${label} is missing`);
    continue;
  }
  if (rel.endsWith('.jsonc')) {
    const stripped = read(p).replace(/^\s*\/\/.*$/gm, '');
    try { JSON.parse(stripped); } catch (e) { errors.push(`${label}: invalid JSON after stripping // comments: ${e.message}`); }
  } else if (rel.endsWith('.json') || rel === '.release-please-manifest.json') {
    try { JSON.parse(read(p)); } catch (e) { errors.push(`${label}: invalid JSON: ${e.message}`); }
  }
}

// ---------- Kit README references ----------
const kitReadme = path.join(base, 'README.md');
if (exists(kitReadme)) {
  const kr = read(kitReadme);
  // README may link the English copies under docs/en/; treat them as the same docs.
  const krDocs = kr.replace(/docs\/en\//g, 'docs/');
  if (!krDocs.includes('docs/28-github-repo-blueprint-and-launch.md') || !krDocs.includes('docs/29-repo-config-bots-and-templates.md') || !krDocs.includes('docs/30-standards-verification-and-free-bots.md') || !krDocs.includes('docs/31-free-plan-hardening-pages-and-must-haves.md')) {
    warnings.push('templates/github/README.md should reference docs 28, 29, 30, and 31');
  }
  if (!kr.includes('validate-github-kit.mjs')) {
    warnings.push('templates/github/README.md does not mention validate-github-kit.mjs');
  }
}

// ---------- Report ----------
if (warnings.length) {
  console.log('WARNINGS (' + warnings.length + '):');
  for (const w of warnings) console.log('  - ' + w);
}
if (errors.length) {
  console.log('ERRORS (' + errors.length + '):');
  for (const e of errors) console.log('  - ' + e);
  console.log(`GitHub kit validation FAILED (forms=${stats.forms}, elements=${stats.elements}, workflows=${stats.workflows}, labels=${stats.labels})`);
  process.exit(1);
}
console.log(`GitHub kit validation passed: forms=${stats.forms}, elements=${stats.elements}, workflows=${stats.workflows}, labels=${stats.labels}, warnings=${warnings.length} (incl. ${stats.unpinnedActions} actions awaiting SHA pin)`);
