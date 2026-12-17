/**
 * Site audit over the BUILT html (run `pnpm build` first; use ASTRO_OUT_DIR for another folder).
 * Checks: SEO tags, headings, landmarks, alt text, labels, unique ids, link + #anchor integrity, JSON-LD, sitemap,
 * axe-core accessibility (everything except colour contrast, which jsdom cannot compute) and brand colour contrast maths.
 * Exits non-zero if anything fails.
 */
import { readdir, readFile } from 'node:fs/promises';
import { join, relative } from 'node:path';
import axe from 'axe-core';
import { JSDOM, VirtualConsole } from 'jsdom';
const quiet = new VirtualConsole(); // axe probes canvas support; jsdom has none and that is fine

const DIST = process.env.ASTRO_OUT_DIR || 'dist';
const failures = [];
const warnings = [];
const fail = (page, msg) => failures.push(`${page}: ${msg}`);
const warn = (page, msg) => warnings.push(`${page}: ${msg}`);

async function walk(dir) {
  const out = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) out.push(...(await walk(p)));
    else out.push(p);
  }
  return out;
}
const files = await walk(DIST);
const pages = files.filter((f) => f.endsWith('.html'));
const fileSet = new Set(files.map((f) => '/' + relative(DIST, f).replaceAll('\\', '/')));
const routeOf = (f) =>
  '/' +
  relative(DIST, f)
    .replaceAll('\\', '/')
    .replace(/index\.html$/, '')
    .replace(/\.html$/, '');

const exists = (path) =>
  fileSet.has(path) ||
  fileSet.has(path.replace(/\/$/, '') + '/index.html') ||
  fileSet.has(path + 'index.html');
const idsByRoute = new Map();
const docs = new Map();
for (const f of pages) {
  const html = await readFile(f, 'utf8');
  const dom = new JSDOM(html);
  docs.set(routeOf(f), dom.window.document);
  idsByRoute.set(
    routeOf(f),
    new Set([...dom.window.document.querySelectorAll('[id]')].map((e) => e.id)),
  );
}

const hidden = (el) => el.closest('[hidden]') || el.closest('[aria-hidden="true"]');
const levelOf = (h) => Number(h.tagName[1]);

for (const [route, doc] of docs) {
  const p = route === '/' ? '/ (home)' : route;
  const isErr = route === '/404' || route === '/404.html' || route.startsWith('/error');
  /* ---- head / SEO ---- */
  const title = doc.title.trim();
  if (!title) fail(p, 'missing <title>');
  else if (title.length > 70) warn(p, `title is ${title.length} chars (aim ≤ 70)`);
  const desc = doc.querySelector('meta[name=description]')?.content ?? '';
  if (desc.length < 50 || desc.length > 200)
    (isErr ? warn : fail)(p, `meta description length ${desc.length} (want 50 to 200)`);
  if (!doc.querySelector('link[rel=canonical]')) fail(p, 'missing canonical link');
  for (const prop of ['og:title', 'og:description', 'og:image', 'og:url'])
    if (!doc.querySelector(`meta[property="${prop}"]`)) fail(p, `missing ${prop}`);
  if (doc.documentElement.lang !== 'en-KE') fail(p, `html lang is "${doc.documentElement.lang}"`);
  if (!doc.querySelector('meta[name=viewport]')) fail(p, 'missing viewport');
  for (const s of doc.querySelectorAll('script[type="application/ld+json"]')) {
    try {
      JSON.parse(s.textContent);
    } catch {
      fail(p, 'invalid JSON-LD');
    }
  }
  /* ---- landmarks / headings ---- */
  if (doc.querySelectorAll('main').length !== 1) fail(p, 'needs exactly one <main>');
  if (!doc.querySelector('a.skip-link[href="#main"]')) fail(p, 'missing skip link');
  if (!doc.querySelector('header')) fail(p, 'missing <header>');
  if (!doc.querySelector('footer')) fail(p, 'missing <footer>');
  const h1s = [...doc.querySelectorAll('h1')];
  if (h1s.length !== 1) fail(p, `${h1s.length} <h1> elements (want exactly 1)`);
  let prev = 0;
  for (const h of doc.querySelectorAll('h1,h2,h3,h4')) {
    const l = levelOf(h);
    if (prev && l > prev + 1)
      fail(p, `heading level jumps h${prev} → h${l} ("${h.textContent.trim().slice(0, 40)}")`);
    prev = l;
  }
  /* ---- images, ids, forms, buttons, links ---- */
  for (const img of doc.querySelectorAll('img')) {
    if (!img.hasAttribute('alt')) fail(p, `<img> without alt: ${img.src}`);
    if (!img.getAttribute('width') && !img.closest('.photo'))
      warn(p, `<img> without width/height may shift layout: ${img.src.slice(-40)}`);
  }
  const seen = new Set();
  for (const el of doc.querySelectorAll('[id]')) {
    if (seen.has(el.id)) fail(p, `duplicate id "${el.id}"`);
    seen.add(el.id);
  }
  for (const c of doc.querySelectorAll(
    'input:not([type=hidden]):not([type=checkbox]),select,textarea',
  )) {
    if (hidden(c)) continue;
    const labelled =
      (c.id && doc.querySelector(`label[for="${c.id}"]`)) ||
      c.closest('label') ||
      c.getAttribute('aria-label') ||
      c.getAttribute('aria-labelledby');
    if (!labelled) fail(p, `form control without label: ${c.name || c.id}`);
  }
  for (const b of doc.querySelectorAll('button')) {
    if (
      !b.textContent.trim() &&
      !b.getAttribute('aria-label') &&
      !b.getAttribute('aria-labelledby')
    )
      fail(p, 'button without an accessible name');
  }
  for (const a of doc.querySelectorAll('a[href]')) {
    const href = a.getAttribute('href');
    if (!a.textContent.trim() && !a.getAttribute('aria-label') && !a.querySelector('img[alt]'))
      fail(p, `link without text: ${href}`);
    if (href === '#' || href.startsWith('javascript:')) fail(p, `dead link: ${href}`);
    if (/^(mailto:|tel:|https?:)/.test(href)) {
      if (a.target === '_blank' && !/noopener/.test(a.rel))
        fail(p, `target=_blank without rel=noopener: ${href}`);
      continue;
    }
    const [path, hash] = href.split('#');
    const target =
      path === ''
        ? route
        : new URL(path, 'http://x' + (route.endsWith('/') ? route : route + '/')).pathname;
    if (path !== '' && !exists(target)) {
      fail(p, `broken link → ${href}`);
      continue;
    }
    if (hash) {
      const ids =
        idsByRoute.get(target.endsWith('/') ? target : target + '/') ??
        idsByRoute.get(target) ??
        idsByRoute.get(path === '' ? route : target);
      if (ids && !ids.has(hash)) fail(p, `broken anchor → ${href}`);
    }
  }
}

/* ---- sitemap & robots ---- */
for (const need of [
  '/sitemap-index.xml',
  '/robots.txt',
  '/favicon.svg',
  '/og-default.png',
  '/apple-touch-icon.png',
  '/404.html',
])
  if (!fileSet.has(need)) fail('site', `missing ${need}`);

/* ---- axe (all rules except colour contrast) ---- */
let axeCount = 0;
for (const f of pages) {
  const html = await readFile(f, 'utf8');
  const dom = new JSDOM(html, {
    runScripts: 'outside-only',
    pretendToBeVisual: true,
    virtualConsole: quiet,
  });
  dom.window.eval(axe.source);
  const res = await dom.window.axe.run(dom.window.document.documentElement, {
    rules: { 'color-contrast': { enabled: false } },
    resultTypes: ['violations'],
  });
  axeCount++;
  for (const v of res.violations)
    fail(
      routeOf(f) || '/',
      `axe ${v.id} (${v.impact}): ${v.help} → ${v.nodes
        .slice(0, 2)
        .map((n) => n.target.join(' '))
        .join(' | ')}`,
    );
}

/* ---- brand colour contrast (WCAG 2.2 AA: 4.5:1 text, 3:1 large text / UI) ---- */
const lum = (hex) => {
  const c = [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const ratio = (a, b) => {
  const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
};
const pairs = [
  ['body text: charcoal on ivory', '#242824', '#F8F6F0', 4.5],
  ['headings: green on ivory', '#153D32', '#F8F6F0', 4.5],
  ['ivory on green (hero, footer)', '#F8F6F0', '#153D32', 4.5],
  ['gold on green (accents)', '#D9AF62', '#153D32', 4.5],
  ['gold on deep green', '#D9AF62', '#0D2820', 4.5],
  ['gold-ink on ivory (eyebrows)', '#7A5A14', '#F8F6F0', 4.5],
  ['gold-ink on ivory-200', '#7A5A14', '#EEEADE', 4.5],
  ['green on gold (buttons)', '#153D32', '#D9AF62', 4.5],
  ['soft ink on ivory', '#4A524B', '#F8F6F0', 4.5],
  ['white on green', '#FFFFFF', '#153D32', 4.5],
  ['error red on white-ish', '#A32020', '#FFF5F5', 4.5],
  ['focus ring green-500 on ivory (UI 3:1)', '#2F7A63', '#F8F6F0', 3],
];
const contrast = pairs.map(([n, fg, bg, min]) => {
  const r = ratio(fg, bg);
  if (r < min) fail('contrast', `${n}: ${r.toFixed(2)}:1 < ${min}:1`);
  return `${n}: ${r.toFixed(1)}:1`;
});

console.log(`Audited ${pages.length} pages (${axeCount} with axe).`);
console.log('Contrast:\n  ' + contrast.join('\n  '));
if (warnings.length) console.log(`\nWarnings (${warnings.length}):\n  ` + warnings.join('\n  '));
if (failures.length) {
  console.error(`\nFAILURES (${failures.length}):\n  ` + failures.join('\n  '));
  process.exit(1);
}
console.log('\nAll checks passed.');
