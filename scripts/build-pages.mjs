#!/usr/bin/env node
// SPDX-License-Identifier: Apache-2.0
// Zero-dependency bilingual static docs site generator for GitHub Pages.
// English is the default (README.md + docs/en/*.md -> /), Arabic is available
// under /ar/ (README.ar.md + docs/*.md). The chosen language is remembered in
// localStorage and restored on the next visit.
// Usage: node scripts/build-pages.mjs
// Optional env:
//   GITHUB_REPOSITORY=owner/repo   (fallback links for non-docs repo files)
//   SITE_URL=https://example.org/  (emit sitemap.xml)

import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const out = path.join(root, '_site');
const docsDir = path.join(root, 'docs');
const enDocsDir = path.join(docsDir, 'en');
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

function relHref(fromRel, toRel) {
  return path.posix.relative(path.posix.dirname(fromRel), toRel) || 'index.html';
}

function rewriteHref(href, pageRel, outRel, lang) {
  if (/^(https?:|mailto:|#)/i.test(href)) return href;
  if (href.startsWith('<') || href.includes('{{')) return href;
  const hashAt = href.indexOf('#');
  const hash = hashAt >= 0 ? href.slice(hashAt) : '';
  const rawPath = hashAt >= 0 ? href.slice(0, hashAt) : href;
  if (!rawPath) return href;
  const clean = decodeURIComponent(rawPath).replace(/^\.\//, '');
  const fromSourceDir = path.posix.dirname(pageRel);
  const sourceTarget = path.posix.normalize(path.posix.join(fromSourceDir, clean));
  let target = sourceTarget;
  if (lang === 'en' && target.startsWith('docs/en/')) {
    target = 'docs/' + target.slice('docs/en/'.length);
  }
  const isReadme = target === 'README.md' || target === 'README.ar.md';
  const generated = clean.endsWith('.md') && (isReadme || target.startsWith('docs/'));
  if (generated) {
    let htmlTarget;
    if (isReadme) {
      htmlTarget = target === 'README.ar.md' ? 'ar/index.html' : 'index.html';
    } else if (lang === 'ar') {
      htmlTarget = 'ar/' + target.replace(/\.md$/, '.html');
    } else {
      htmlTarget = target.replace(/\.md$/, '.html');
    }
    return relHref(outRel, htmlTarget) + hash;
  }
  if (!/^(https?:|mailto:)/i.test(clean) && clean !== '') {
    return `https://github.com/${repoSlug}/blob/main/${sourceTarget}${hash}`;
  }
  return href;
}

function inline(text, pageRel, outRel, lang) {
  const parts = text.split(/(`[^`]+`)/g);
  return parts
    .map((p) => {
      if (p.startsWith('`') && p.endsWith('`') && p.length >= 2) {
        return '<code>' + esc(p.slice(1, -1)) + '</code>';
      }
      let t = esc(p);
      t = t.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
      t = t.replace(/(^|[\s(])_([^_\n]+)_(?=[\s.,;:!?)]|$)/g, '$1<em>$2</em>');
      t = t.replace(/\[([^\]]+)\]\(([^)\s]+)(?:\s+&quot;[^&]*&quot;)?\)/g, (_, label, href) => {
        return `<a href="${esc(rewriteHref(href, pageRel, outRel, lang))}">${label}</a>`;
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

function stripHtmlComments(text) {
  let out = text;
  let previous;
  do {
    previous = out;
    out = out.replace(/<!--[\s\S]*?(?:--!?>|$)/g, '');
  } while (out !== previous);
  return out;
}

function renderMarkdown(md, pageRel, outRel, lang) {
  const lines = stripHtmlComments(md)
    .replace(/\r\n?/g, '\n')
    .split('\n');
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
    if (/^<\/?div[^>]*>$/i.test(line.trim())) {
      html.push(line.trim());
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
      html.push(`<h${level} id="${id}">${inline(h[2], pageRel, outRel, lang)}</h${level}>`);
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
      html.push(`<blockquote>${renderMarkdown(buf.join('\n'), pageRel, outRel, lang)}</blockquote>`);
      continue;
    }
    if (line.includes('|') && i + 1 < lines.length && isTableSep(lines[i + 1])) {
      const head = splitRow(line);
      i += 2;
      const rows = [];
      while (i < lines.length && lines[i].includes('|') && lines[i].trim()) rows.push(splitRow(lines[i++]));
      html.push('<div class="table-wrap"><table><thead><tr>');
      for (const c of head) html.push(`<th>${inline(c, pageRel, outRel, lang)}</th>`);
      html.push('</tr></thead><tbody>');
      for (const r of rows) {
        html.push('<tr>');
        for (const c of r) html.push(`<td>${inline(c, pageRel, outRel, lang)}</td>`);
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
        items.push(`<li>${inline(text, pageRel, outRel, lang)}</li>`);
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
    html.push(`<p>${inline(para.join(' '), pageRel, outRel, lang)}</p>`);
  }
  return html.join('\n');
}

const CSS = `:root{color-scheme:light dark;--bg:#f7f8fa;--fg:#1d2128;--muted:#5b6472;--card:#fff;--line:#d9dee7;--accent:#0b6bcb;--code:#f0f2f5}
@media(prefers-color-scheme:dark){:root{--bg:#0f1216;--fg:#e6e9ef;--muted:#9aa5b5;--card:#151a21;--line:#2a3340;--accent:#67a8ff;--code:#1b232d}}
*{box-sizing:border-box}html{scroll-behavior:smooth}
body{margin:0;background:var(--bg);color:var(--fg);font:16px/1.7 system-ui,-apple-system,"Segoe UI",Tahoma,sans-serif}
a{color:var(--accent);text-decoration:none}a:hover{text-decoration:underline}
.layout{display:grid;grid-template-columns:270px minmax(0,1fr);max-width:1280px;margin:0 auto;min-height:100vh}
aside{background:var(--card);border-inline-start:1px solid var(--line);padding:1rem 1rem 2rem;position:sticky;top:0;height:100vh;overflow:auto}
aside h1{font-size:1.05rem;margin:.2rem 0 .8rem}aside ul{list-style:none;padding:0;margin:0}aside li{margin:.15rem 0}aside a{display:block;padding:.3rem .45rem;border-radius:6px;font-size:.9rem;color:var(--fg)}aside a:hover{background:var(--code);text-decoration:none}aside a.active{background:var(--code);font-weight:600}
main{padding:1.4rem clamp(1rem,3vw,3rem) 4rem;min-width:0}
header.top{display:flex;gap:.8rem;align-items:center;flex-wrap:wrap;margin-bottom:1.2rem}
header.top input{flex:1;min-width:220px;padding:.55rem .7rem;border:1px solid var(--line);border-radius:8px;background:var(--card);color:var(--fg);font:inherit}
nav.lang{display:flex;gap:.2rem;align-items:center;padding:.15rem;border:1px solid var(--line);border-radius:8px;background:var(--card)}
nav.lang a{padding:.28rem .55rem;border-radius:6px;font-size:.85rem;color:var(--muted)}
nav.lang a:hover{text-decoration:none;background:var(--code)}nav.lang a.active{background:var(--accent);color:#fff}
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

const SITE_JS = `(function(){
  try{
    document.addEventListener('click',function(e){
      var a=e.target&&e.target.closest?e.target.closest('[data-set-lang]'):null;
      if(!a)return;
      try{localStorage.setItem('evifact.lang',a.getAttribute('data-set-lang'));}catch(err){}
    });
  }catch(err){}
  var input=document.getElementById('search');
  var list=document.getElementById('search-results');
  if(!input||!list)return;
  var index=[];
  var root=document.body.dataset.root||'.';
  var pageLang=document.documentElement.lang||'en';
  fetch(root+'/search-index.json').then(function(r){return r.json();}).then(function(d){index=d;}).catch(function(){});
  input.addEventListener('input',function(){
    var q=input.value.trim().toLowerCase();
    list.innerHTML='';
    if(q.length<2)return;
    var hits=index.filter(function(e){return e.lang===pageLang&&(e.title.toLowerCase().includes(q)||e.text.toLowerCase().includes(q));}).slice(0,12);
    for(var i=0;i<hits.length;i++){
      var h=hits[i];
      var li=document.createElement('li');
      var a=document.createElement('a');
      a.href=root+'/'+h.path;
      a.textContent=h.title+' — '+h.snippet;
      li.appendChild(a);list.appendChild(li);
    }
  });
})();`;

const STRINGS = {
  en: {
    home: 'Home / README',
    footer:
      'Auto-generated from <code>docs/</code> and <code>docs/en/</code> via <code>scripts/build-pages.mjs</code> — GitHub Pages.',
    searchPlaceholder: 'Search the docs… (at least 2 characters)',
    searchAria: 'Search',
    langLabel: 'Language',
    enLabel: 'English',
    arLabel: 'العربية',
  },
  ar: {
    home: 'الرئيسية / README',
    footer:
      'مولّد تلقائيًا من <code>docs/</code> عبر <code>scripts/build-pages.mjs</code> — GitHub Pages.',
    searchPlaceholder: 'ابحث في الوثائق… (حرفان على الأقل)',
    searchAria: 'بحث',
    langLabel: 'اللغة',
    enLabel: 'English',
    arLabel: 'العربية',
  },
};

function page({ lang, title, content, outRel, altOutRel, docs, inDocs, activeFile }) {
  const t = STRINGS[lang];
  const rootRel = path.posix.relative(path.posix.dirname(outRel), '.') || '.';
  const home = relHref(outRel, lang === 'ar' ? 'ar/index.html' : 'index.html');
  const asset = (p) => (rootRel === '.' ? p : rootRel + '/' + p);
  const altHref = relHref(outRel, altOutRel);
  const enHref = lang === 'en' ? relHref(outRel, outRel) : altHref;
  const arHref = lang === 'ar' ? relHref(outRel, outRel) : altHref;
  const nav = docs
    .map((d) => {
      const html = d.file.replace(/\.md$/, '.html');
      const href = relHref(outRel, lang === 'ar' ? 'ar/docs/' + html : 'docs/' + html);
      const active = inDocs && d.file === activeFile ? ' class="active"' : '';
      return `<li><a${active} href="${href}">${esc(d.title)}</a></li>`;
    })
    .join('\n');
  const dir = lang === 'ar' ? 'rtl' : 'ltr';
  const prefix = lang === 'ar' ? '../ar/' : '';
  const canonical = siteUrl
    ? `<link rel="canonical" href="${esc(siteUrl + '/' + outRel.replace(/index\.html$/, ''))}">`
    : '';
  const alternates = siteUrl
    ? `<link rel="alternate" hreflang="en" href="${esc(siteUrl + '/' + (lang === 'en' ? outRel : altOutRel).replace(/index\.html$/, ''))}">
<link rel="alternate" hreflang="ar" href="${esc(siteUrl + '/' + (lang === 'ar' ? outRel : altOutRel).replace(/index\.html$/, ''))}">`
    : '';
  return `<!doctype html>
<html lang="${lang}" dir="${dir}" data-alt-lang="${esc(altHref)}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)} — Evifact</title>
<meta name="description" content="Evifact documentation — local-first capability compiler and evidence ledger.">
${canonical}
${alternates}
<link rel="stylesheet" href="${asset('assets/style.css')}">
<script>
(function(){try{var s=localStorage.getItem('evifact.lang');var l=document.documentElement.lang;if(s&&(s==='en'||s==='ar')&&s!==l){var a=document.documentElement.getAttribute('data-alt-lang');if(a)location.replace(a);}}catch(e){}})();
</script>
</head>
<body data-root="${rootRel}">
<div class="layout">
<aside>
<h1><a href="${home}" style="color:inherit">Evifact Docs</a></h1>
<ul>
<li><a href="${home}">${esc(t.home)}</a></li>
${nav}
</ul>
<p class="footer">${t.footer}</p>
</aside>
<main>
<header class="top">
<input id="search" type="search" placeholder="${esc(t.searchPlaceholder)}" aria-label="${esc(t.searchAria)}">
<nav class="lang" aria-label="${esc(t.langLabel)}">
<a data-set-lang="en" class="${lang === 'en' ? 'active' : ''}" href="${enHref}"${lang === 'en' ? ' aria-current="page"' : ''}>${esc(t.enLabel)}</a>
<a data-set-lang="ar" class="${lang === 'ar' ? 'active' : ''}" href="${arHref}"${lang === 'ar' ? ' aria-current="page"' : ''}>${esc(t.arLabel)}</a>
</nav>
</header>
<ul id="search-results"></ul>
<article>
${content}
</article>
</main>
</div>
<script src="${asset('assets/site.js')}"></script>
</body>
</html>`;
}

if (!fs.existsSync(path.join(root, 'README.md')) || !fs.existsSync(path.join(root, 'README.ar.md')) || !fs.existsSync(docsDir)) {
  console.error('build-pages: README.md, README.ar.md and docs/ are required');
  process.exit(1);
}
if (!fs.existsSync(enDocsDir)) {
  console.error('build-pages: docs/en/ is required for the English default site');
  process.exit(1);
}

const loadDocs = (dir) =>
  fs
    .readdirSync(dir)
    .filter((f) => /\.md$/i.test(f) && !f.startsWith('_'))
    .sort()
    .map((f) => {
      const md = read(path.join(dir, f));
      return { file: f, title: titleOf(md, f.replace(/\.md$/, '')), md };
    });

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(path.join(out, 'assets'), { recursive: true });
fs.mkdirSync(path.join(out, 'docs'), { recursive: true });
fs.mkdirSync(path.join(out, 'ar', 'docs'), { recursive: true });

const docsEn = loadDocs(enDocsDir);
const docsAr = loadDocs(docsDir);
const indexEntries = [];

// English default: home
const readmeEnMd = read(path.join(root, 'README.md'));
const readmeEnTitle = titleOf(readmeEnMd, 'Evifact');
const readmeEnHtml = renderMarkdown(readmeEnMd, 'README.md', 'index.html', 'en');
fs.writeFileSync(
  path.join(out, 'index.html'),
  page({
    lang: 'en',
    title: readmeEnTitle,
    content: readmeEnHtml,
    outRel: 'index.html',
    altOutRel: 'ar/index.html',
    docs: docsEn,
    inDocs: false,
  }),
  'utf8'
);
indexEntries.push({
  lang: 'en',
  title: readmeEnTitle,
  path: 'index.html',
  text: readmeEnMd.slice(0, 6000).replace(/[#*`>|\[\]()]/g, ' '),
  snippet: 'README',
});

// English docs
for (const d of docsEn) {
  const htmlName = d.file.replace(/\.md$/, '.html');
  const outRel = 'docs/' + htmlName;
  const html = renderMarkdown(d.md, 'docs/en/' + d.file, outRel, 'en');
  fs.writeFileSync(
    path.join(out, outRel),
    page({
      lang: 'en',
      title: d.title,
      content: html,
      outRel,
      altOutRel: 'ar/docs/' + htmlName,
      docs: docsEn,
      inDocs: true,
      activeFile: d.file,
    }),
    'utf8'
  );
  indexEntries.push({
    lang: 'en',
    title: d.title,
    path: outRel,
    text: d.md.slice(0, 9000).replace(/[#*`>|\[\]()]/g, ' '),
    snippet: d.file,
  });
}

// Arabic home
const readmeArMd = read(path.join(root, 'README.ar.md'));
const readmeArTitle = titleOf(readmeArMd, 'Evifact');
const readmeArHtml = renderMarkdown(readmeArMd, 'README.ar.md', 'ar/index.html', 'ar');
fs.writeFileSync(
  path.join(out, 'ar', 'index.html'),
  page({
    lang: 'ar',
    title: readmeArTitle,
    content: readmeArHtml,
    outRel: 'ar/index.html',
    altOutRel: 'index.html',
    docs: docsAr,
    inDocs: false,
  }),
  'utf8'
);
indexEntries.push({
  lang: 'ar',
  title: readmeArTitle,
  path: 'ar/index.html',
  text: readmeArMd.slice(0, 6000).replace(/[#*`>|\[\]()]/g, ' '),
  snippet: 'README',
});

// Arabic docs
for (const d of docsAr) {
  const htmlName = d.file.replace(/\.md$/, '.html');
  const outRel = 'ar/docs/' + htmlName;
  const html = renderMarkdown(d.md, 'docs/' + d.file, outRel, 'ar');
  fs.writeFileSync(
    path.join(out, outRel),
    page({
      lang: 'ar',
      title: d.title,
      content: html,
      outRel,
      altOutRel: 'docs/' + htmlName,
      docs: docsAr,
      inDocs: true,
      activeFile: d.file,
    }),
    'utf8'
  );
  indexEntries.push({
    lang: 'ar',
    title: d.title,
    path: outRel,
    text: d.md.slice(0, 9000).replace(/[#*`>|\[\]()]/g, ' '),
    snippet: d.file,
  });
}

fs.writeFileSync(path.join(out, 'assets', 'style.css'), CSS, 'utf8');
fs.writeFileSync(path.join(out, 'assets', 'site.js'), SITE_JS, 'utf8');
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
  '- [README](index.html): README (English default)',
  ...docsEn.map((d) => '- [' + d.title + '](docs/' + d.file.replace(/\.md$/, '.html') + '): docs/en/' + d.file),
  '',
  '## Arabic',
  '',
  '- [README](ar/index.html): README.ar.md',
  ...docsAr.map((d) => '- [' + d.title + '](ar/docs/' + d.file.replace(/\.md$/, '.html') + '): docs/' + d.file),
  '',
].join('\n');
fs.writeFileSync(path.join(out, 'llms.txt'), llms, 'utf8');
if (siteUrl) {
  const urls = [
    `<url><loc>${siteUrl}/</loc></url>`,
    ...docsEn.map((d) => `<url><loc>${siteUrl}/docs/${d.file.replace(/\.md$/, '.html')}</loc></url>`),
    `<url><loc>${siteUrl}/ar/</loc></url>`,
    ...docsAr.map((d) => `<url><loc>${siteUrl}/ar/docs/${d.file.replace(/\.md$/, '.html')}</loc></url>`),
  ].join('\n');
  fs.writeFileSync(
    path.join(out, 'sitemap.xml'),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
    'utf8'
  );
}
console.log(
  `build-pages: wrote ${docsEn.length + docsAr.length + 2} pages (en default + ar) + search index to _site/`
);
