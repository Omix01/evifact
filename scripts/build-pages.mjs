#!/usr/bin/env node
// SPDX-License-Identifier: Apache-2.0
// Zero-dependency static docs site generator for GitHub Pages.
// Reads README.md + docs/*.md and writes _site/ (HTML, CSS, search index).
// New docs/*.md files are picked up automatically on the next deploy.
// Usage: node scripts/build-pages.mjs
// Optional env:
//   GITHUB_REPOSITORY=owner/repo   (fallback links for non-docs repo files)
//   SITE_URL=https://example.org/  (emit sitemap.xml)

import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const out = path.join(root, '_site');
const docsDir = path.join(root, 'docs');
const repoSlug = process.env.GITHUB_REPOSITORY || 'Omix01/evifact';
const siteUrl = (process.env.SITE_URL || '').replace(/\/+$/, '');

const read = (p) => fs.readFileSync(p, 'utf8').replace(/^\uFEFF/, '');
const esc = (s) =>
  String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

function slug(s) {
  return (
    s
      .toLowerCase()
      .replace(/`/g, '')
      .replace(/[^\p{L}\p{N}\s-]/gu, '')
      .trim()
      .replace(/\s+/g, '-')
      .slice(0, 80) || 'section'
  );
}

function titleOf(md, fallback) {
  const m = md.match(/^#\s+(.+)$/m);
  return m ? m[1].replace(/`/g, '').trim() : fallback;
}

function rewriteHref(href, pageRel) {
  if (/^(https?:|mailto:|#)/i.test(href)) return href;
  if (href.startsWith('<') || href.includes('{{')) return href;
  const hashAt = href.indexOf('#');
  const hash = hashAt >= 0 ? href.slice(hashAt) : '';
  const rawPath = hashAt >= 0 ? href.slice(0, hashAt) : href;
  if (!rawPath) return href;
  const clean = decodeURIComponent(rawPath).replace(/^\.\//, '');
  let target = path.posix.normalize(path.posix.join(path.posix.dirname(pageRel), clean));
  if (target.startsWith('..')) target = clean;
  const generated = target === 'README.md' || target.startsWith('docs/');
  if (clean.endsWith('.md') && generated) {
    const htmlTarget = target === 'README.md' ? 'index.html' : target.replace(/\.md$/, '.html');
    const fromDir = pageRel === 'README.md' ? '.' : path.posix.dirname(pageRel);
    const rel = path.posix.relative(fromDir, htmlTarget) || 'index.html';
    return rel + hash;
  }
  if (!/^(https?:|mailto:)/i.test(clean) && clean !== '') {
    const rel = path.posix.normalize(path.posix.join(path.posix.dirname(pageRel), clean));
    return `https://github.com/${repoSlug}/blob/main/${rel}${hash}`;
  }
  return href;
}

function inline(text, pageRel) {
  const parts = text.split(/(`[^`]+`)/g);
  return parts
    .map((p) => {
      if (p.startsWith('`') && p.endsWith('`') && p.length >= 2) {
        return '<code>' + esc(p.slice(1, -1)) + '</code>';
      }
      let t = esc(p);
      t = t.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
      t = t.replace(/\[([^\]]+)\]\(([^)\s]+)(?:\s+&quot;[^&]*&quot;)?\)/g, (_, label, href) => {
        return `<a href="${esc(rewriteHref(href, pageRel))}">${label}</a>`;
      });
      t = t.replace(/(^|\s)(https?:\/\/[^\s<]+)/g, '$1<a href="$2">$2</a>');
      return t;
    })
    .join('');
}

function isTableSep(line) {
  return /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)+\|?\s*$/.test(line);
}
function splitRow(line) {
  let s = line.trim();
  if (s.startsWith('|')) s = s.slice(1);
  if (s.endsWith('|')) s = s.slice(0, -1);
  return s.split('|').map((c) => c.trim());
}
function isBlockStart(line) {
  return (
    /^(#{1,6})\s+/.test(line) ||
    /^\s*```/.test(line) ||
    /^>\s?/.test(line) ||
    /^\s*([-*]|\d+\.)\s+/.test(line) ||
    /^\s*(---+|\*\*\*+)\s*$/.test(line)
  );
}

function renderMarkdown(md, pageRel) {
  const lines = md.replace(/\r\n?/g, '\n').split('\n');
  const html = [];
  const seen = new Map();
  let i = 0;
  const uniqueId = (base) => {
    const n = seen.get(base) || 0;
    seen.set(base, n + 1);
    return n ? `${base}-${n}` : base;
  };
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) {
      i++;
      continue;
    }
    const fence = line.match(/^\s*```(\S*)\s*$/);
    if (fence) {
      const lang = fence[1] || '';
      const buf = [];
      i++;
      while (i < lines.length && !/^\s*```\s*$/.test(lines[i])) buf.push(lines[i++]);
      i++;
      html.push(
        `<pre><code${lang ? ` class="language-${esc(lang)}"` : ''}>${esc(buf.join('\n'))}</code></pre>`
      );
      continue;
    }
    const h = line.match(/^(#{1,6})\s+(.*)$/);
    if (h) {
      const level = h[1].length;
      const id = uniqueId(slug(h[2]));
      html.push(`<h${level} id="${id}">${inline(h[2], pageRel)}</h${level}>`);
      i++;
      continue;
    }
    if (/^\s*(---+|\*\*\*+)\s*$/.test(line)) {
      html.push('<hr>');
      i++;
      continue;
    }
    if (/^>\s?/.test(line)) {
      const buf = [];
      while (i < lines.length && /^>\s?/.test(lines[i])) buf.push(lines[i++].replace(/^>\s?/, ''));
      html.push(`<blockquote>${renderMarkdown(buf.join('\n'), pageRel)}</blockquote>`);
      continue;
    }
    if (line.includes('|') && i + 1 < lines.length && isTableSep(lines[i + 1])) {
      const head = splitRow(line);
      i += 2;
      const rows = [];
      while (i < lines.length && lines[i].includes('|') && lines[i].trim()) rows.push(splitRow(lines[i++]));
      html.push('<div class="table-wrap"><table><thead><tr>');
      for (const c of head) html.push(`<th>${inline(c, pageRel)}</th>`);
      html.push('</tr></thead><tbody>');
      for (const r of rows) {
        html.push('<tr>');
        for (const c of r) html.push(`<td>${inline(c, pageRel)}</td>`);
        html.push('</tr>');
      }
      html.push('</tbody></table></div>');
      continue;
    }
    const li = line.match(/^\s*([-*]|\d+\.)\s+(.*)$/);
    if (li) {
      const ordered = /\d+\./.test(li[1]);
      const tag = ordered ? 'ol' : 'ul';
      const items = [];
      while (i < lines.length) {
        const m = lines[i].match(/^\s*([-*]|\d+\.)\s+(.*)$/);
        if (!m) break;
        if (/\d+\./.test(m[1]) !== ordered) break;
        let text = m[2];
        i++;
        while (i < lines.length && /^\s{2,}\S/.test(lines[i]) && !/^\s*([-*]|\d+\.)\s+/.test(lines[i])) {
          text += ' ' + lines[i].trim();
          i++;
        }
        items.push(`<li>${inline(text, pageRel)}</li>`);
      }
      html.push(`<${tag}>${items.join('')}</${tag}>`);
      continue;
    }
    const para = [line.trim()];
    i++;
    while (i < lines.length && lines[i].trim() && !isBlockStart(lines[i])) {
      if (lines[i].includes('|') && i + 1 < lines.length && isTableSep(lines[i + 1])) break;
      para.push(lines[i].trim());
      i++;
    }
    html.push(`<p>${inline(para.join(' '), pageRel)}</p>`);
  }
  return html.join('\n');
}

const CSS = `:root{color-scheme:light dark;--bg:#f7f8fa;--fg:#1d2128;--muted:#5b6472;--card:#fff;--line:#d9dee7;--accent:#0b6bcb;--code:#f0f2f5}
@media(prefers-color-scheme:dark){:root{--bg:#0f1216;--fg:#e6e9ef;--muted:#9aa5b5;--card:#151a21;--line:#2a3340;--accent:#67a8ff;--code:#1b232d}}
*{box-sizing:border-box}html{scroll-behavior:smooth}body{margin:0;background:var(--bg);color:var(--fg);font:16px/1.7 system-ui,-apple-system,"Segoe UI",Tahoma,sans-serif;direction:rtl}
a{color:var(--accent);text-decoration:none}a:hover{text-decoration:underline}
.layout{display:grid;grid-template-columns:270px minmax(0,1fr);max-width:1280px;margin:0 auto;min-height:100vh}
aside{background:var(--card);border-inline-start:1px solid var(--line);padding:1rem 1rem 2rem;position:sticky;top:0;height:100vh;overflow:auto}
aside h1{font-size:1.05rem;margin:.2rem 0 .8rem}aside ul{list-style:none;padding:0;margin:0}aside li{margin:.15rem 0}aside a{display:block;padding:.3rem .45rem;border-radius:6px;font-size:.9rem;color:var(--fg)}aside a:hover{background:var(--code);text-decoration:none}
main{padding:1.4rem clamp(1rem,3vw,3rem) 4rem;min-width:0}
header.top{display:flex;gap:.8rem;align-items:center;flex-wrap:wrap;margin-bottom:1.2rem}
header.top input{flex:1;min-width:220px;padding:.55rem .7rem;border:1px solid var(--line);border-radius:8px;background:var(--card);color:var(--fg);font:inherit}
#search-results{list-style:none;padding:0;margin:0 0 1rem}#search-results li{padding:.45rem .6rem;border:1px solid var(--line);border-radius:8px;background:var(--card);margin:.3rem 0}
article{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:clamp(1rem,2.5vw,2rem);overflow-wrap:anywhere}
article h1{margin-top:0;font-size:1.7rem}article h2{margin-top:2rem;border-bottom:1px solid var(--line);padding-bottom:.3rem}article h3{margin-top:1.5rem}
article code{background:var(--code);padding:.12em .35em;border-radius:4px;font:0.9em/1.5 ui-monospace,SFMono-Regular,Consolas,monospace;direction:ltr;unicode-bidi:embed}
article pre{background:var(--code);padding:1rem;border-radius:8px;overflow:auto;direction:ltr;text-align:left}
article pre code{background:none;padding:0}
.table-wrap{overflow-x:auto;margin:1rem 0}table{border-collapse:collapse;width:100%;min-width:520px;font-size:.92rem}th,td{border:1px solid var(--line);padding:.5rem .6rem;text-align:start;vertical-align:top}th{background:var(--code)}
blockquote{margin:1rem 0;padding:.4rem 1rem;border-inline-start:4px solid var(--accent);background:var(--code);border-radius:6px}
.footer{margin-top:1rem;color:var(--muted);font-size:.82rem}
@media(max-width:820px){.layout{grid-template-columns:1fr}aside{position:static;height:auto;border-inline-start:0;border-bottom:1px solid var(--line)}aside ul{display:flex;flex-wrap:wrap;gap:.2rem}aside a{font-size:.8rem}}
`;

const SEARCH_JS = `(function(){
  const input=document.getElementById('search');
  const list=document.getElementById('search-results');
  if(!input||!list)return;
  let index=[];
  const root=document.body.dataset.root||'.';
  fetch(root+'/search-index.json').then(r=>r.json()).then(d=>{index=d;}).catch(()=>{});
  input.addEventListener('input',()=>{
    const q=input.value.trim().toLowerCase();
    list.innerHTML='';
    if(q.length<2)return;
    const hits=index.filter(e=>e.title.toLowerCase().includes(q)||e.text.toLowerCase().includes(q)).slice(0,12);
    for(const h of hits){
      const li=document.createElement('li');
      const a=document.createElement('a');
      a.href=root+'/'+h.path;
      a.textContent=h.title+' — '+h.snippet;
      li.appendChild(a);list.appendChild(li);
    }
  });
})();`;

function page({ title, content, pageRel, docs, inDocs }) {
  const rootRel = inDocs ? '..' : '.';
  const home = inDocs ? '../index.html' : 'index.html';
  const asset = (p) => (inDocs ? '../' : '') + p;
  const nav = docs
    .map((d) => {
      const href = (inDocs ? '' : 'docs/') + d.file.replace(/\.md$/, '.html');
      const active = d.file === path.basename(pageRel) && inDocs ? ' class="active"' : '';
      return `<li><a${active} href="${href}">${esc(d.title)}</a></li>`;
    })
    .join('\n');
  return `<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)} — Evifact</title>
<meta name="description" content="Evifact documentation — local-first capability compiler and evidence ledger.">
<link rel="stylesheet" href="${asset('assets/style.css')}">
</head>
<body data-root="${rootRel}">
<div class="layout">
<aside>
<h1><a href="${home}" style="color:inherit">Evifact Docs</a></h1>
<ul>
<li><a href="${home}">الرئيسية / README</a></li>
${nav}
</ul>
<p class="footer">مولّد تلقائيًا من <code>docs/</code> عبر <code>scripts/build-pages.mjs</code> — GitHub Pages.</p>
</aside>
<main>
<header class="top">
<input id="search" type="search" placeholder="ابحث في الوثائق… (حرفان على الأقل)" aria-label="بحث">
</header>
<ul id="search-results"></ul>
<article>
${content}
</article>
</main>
</div>
<script src="${asset('assets/search.js')}"></script>
</body>
</html>`;
}

if (!fs.existsSync(path.join(root, 'README.md')) || !fs.existsSync(docsDir)) {
  console.error('build-pages: README.md and docs/ are required');
  process.exit(1);
}

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(path.join(out, 'assets'), { recursive: true });
fs.mkdirSync(path.join(out, 'docs'), { recursive: true });

const docs = fs
  .readdirSync(docsDir)
  .filter((f) => /\.md$/i.test(f) && !f.startsWith('_'))
  .sort()
  .map((f) => {
    const md = read(path.join(docsDir, f));
    return { file: f, title: titleOf(md, f.replace(/\.md$/, '')), md };
  });

const indexEntries = [];
const readmeMd = read(path.join(root, 'README.md'));
const readmeTitle = titleOf(readmeMd, 'Evifact');
const readmeHtml = renderMarkdown(readmeMd, 'README.md');
fs.writeFileSync(
  path.join(out, 'index.html'),
  page({ title: readmeTitle, content: readmeHtml, pageRel: 'README.md', docs, inDocs: false }),
  'utf8'
);
indexEntries.push({
  title: readmeTitle,
  path: 'index.html',
  text: readmeMd.slice(0, 4000).replace(/[#*`>|\[\]()]/g, ' '),
  snippet: 'README',
});

for (const d of docs) {
  const pageRel = 'docs/' + d.file;
  const html = renderMarkdown(d.md, pageRel);
  fs.writeFileSync(
    path.join(out, 'docs', d.file.replace(/\.md$/, '.html')),
    page({ title: d.title, content: html, pageRel, docs, inDocs: true }),
    'utf8'
  );
  indexEntries.push({
    title: d.title,
    path: 'docs/' + d.file.replace(/\.md$/, '.html'),
    text: d.md.slice(0, 8000).replace(/[#*`>|\[\]()]/g, ' '),
    snippet: d.file,
  });
}

fs.writeFileSync(path.join(out, 'assets', 'style.css'), CSS, 'utf8');
fs.writeFileSync(path.join(out, 'assets', 'search.js'), SEARCH_JS, 'utf8');
fs.writeFileSync(path.join(out, 'search-index.json'), JSON.stringify(indexEntries), 'utf8');
fs.writeFileSync(path.join(out, '.nojekyll'), '', 'utf8');
fs.writeFileSync(path.join(out, 'robots.txt'), 'User-agent: *\nAllow: /\n', 'utf8');
const llms = [
  '# Evifact',
  '',
  '> Local-first capability compiler + evidence ledger: turn real interactions into sealed, verifiable, reusable tools.',
  '',
  '## Docs',
  '',
  '- [README](index.html): docs/README',
  ...docs.map((d) => '- [' + d.title + '](docs/' + d.file.replace(/\.md$/, '.html') + '): docs/' + d.file),
  '',
].join('\n');
fs.writeFileSync(path.join(out, 'llms.txt'), llms, 'utf8');
if (siteUrl) {
  const urls = [
    `<url><loc>${siteUrl}/</loc></url>`,
    ...docs.map((d) => `<url><loc>${siteUrl}/docs/${d.file.replace(/\.md$/, '.html')}</loc></url>`),
  ].join('\n');
  fs.writeFileSync(
    path.join(out, 'sitemap.xml'),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
    'utf8'
  );
}
console.log(`build-pages: wrote ${docs.length + 1} pages + search index to _site/`);
