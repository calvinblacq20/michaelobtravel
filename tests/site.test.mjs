// Run with: node --test tests/*.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const root = new URL('../', import.meta.url), read = p => readFileSync(new URL(p, root), 'utf8');
const pages = readdirSync(root).filter(f => f.endsWith('.html') && f !== '404.html');
const window = {};
runInNewContext(read('assets/js/places.js'), { window });
const { places, contact } = window.OB;

test('every local file a page points at exists', () => {
  for (const page of pages) {
    const html = read(page);
    const found = [...html.matchAll(/\b(?:href|src|poster|data-src)="([^"]+)"/g)].map(m => m[1])
      .concat([...html.matchAll(/\b(?:srcset|data-srcset)="([^"]+)"/g)].flatMap(m => m[1].split(',').map(x => x.trim().split(/\s+/)[0])));
    for (const ref of found) {
      if (/^(https?:|tel:|mailto:|data:|#)/.test(ref)) continue;
      const file = ref.replace(/&amp;/g, '&').split(/[?#]/)[0];
      assert.ok(!file || existsSync(new URL(file, root)), `${page} points at ${ref}`);
    }
  }
});

test('every link to a place names a real place', () => {
  const ids = new Set(places.map(p => p.id));
  for (const file of [...pages, 'sitemap.xml'])
    for (const [, id] of read(file).matchAll(/place\.html\?to=([\w-]+)/g)) assert.ok(ids.has(id), `${file} links to ${id}`);
});

test('every WhatsApp link uses the one number', () => {
  for (const page of pages)
    for (const [, n] of read(page).matchAll(/wa\.me\/(\d+)/g)) assert.equal(n, contact.whatsapp, page);
});

test('every page has one main heading, a title and a description', () => {
  for (const page of pages) {
    const html = read(page);
    if (page !== 'place.html') assert.equal((html.match(/<h1\b/g) || []).length, 1, page);
    assert.match(html, /<title>[^<]+<\/title>/, page);
    assert.match(html, /<meta name="description" content="[^"]+"/, page);
  }
});

test('every copy of every photo exists', () => {
  const ctx = { window: {} };
  runInNewContext(read('assets/js/pictures.js'), ctx);
  for (const name of Object.keys(ctx.window.OB_SIZES))
    for (const o of [{ spot: 'hero' }, { spot: 'hero', source: true }])
      for (const [file] of ctx.window.OB_PIC(name, o).matchAll(/assets\/img\/[\w/-]+\.(?:webp|avif)/g)) assert.ok(existsSync(new URL(file, root)), file);
});

test('every photo has a colour for slow connections', () => {
  const ctx = { window: {} }, css = read('assets/css/style.css');
  runInNewContext(read('assets/js/pictures.js'), ctx);
  for (const name of Object.keys(ctx.window.OB_PICS)) assert.match(css, new RegExp(`img\\[src\\$="/${name}\\.webp"\\] \\{[^}]*background-color: #`), name);
});

test('every page shows the email address and the opening hours', () => {
  for (const page of pages) {
    const html = read(page);
    assert.ok(html.includes('href="mailto:opokum953@gmail.com"'), page);
    assert.ok(html.includes('Monday to Sunday, 8am&nbsp;to&nbsp;6pm'), page);
  }
});

test('no page offers a place or a photo in Ghana', () => {
  const gone = /Keta|Kakum|Cape Coast|Mount Gemi|Amedzofe|Shai Hills|Boti Falls|Akosombo|Koforidua|\bAda\b|(?:keta|kakum|gemi|hills|boti|safari|ada|accra)-[a-z]+\.(?:webp|jpg)|hero-(?:gate|gemi|hills|boti)/;
  for (const file of [...pages, 'sitemap.xml', 'assets/js/places.js', 'assets/js/pages.js', 'assets/js/pictures.js']) assert.doesNotMatch(read(file), gone, file);
  assert.ok(window.OB.routes.every(r => r.land !== 'Ghana'));
});

test('every photo has its two copies for phones, and the film has its moving picture', () => {
  const box = {};
  runInNewContext(read('assets/js/pictures.js'), { window: box });
  for (const name of [...Object.keys(box.OB_PICS), ...box.OB_TALL.map(n => n + '-tall')])
    for (const kind of ['phone', 'sharp']) assert.ok(existsSync(new URL(`assets/img/${kind}/${name}.avif`, root)), `${kind}/${name}`);
  const moving = read('index.html').match(/data-moving="([^"]+)"/);
  assert.ok(moving && existsSync(new URL(moving[1], root)));
});

test('no photo is left on the server that the site does not use', () => {
  const ctx = { window: {} };
  runInNewContext(read('assets/js/pictures.js'), ctx);
  const known = new Set([...Object.keys(ctx.window.OB_PICS), ...ctx.window.OB_TALL.map(n => `${n}-tall`)]);
  for (const dir of ['', '540/', '720/', '900/', '1200/', '1920/', 'phone/', 'sharp/'])
    for (const f of readdirSync(new URL(`assets/img/${dir}`, root)).filter(f => /\.(webp|jpg|avif)$/.test(f))) assert.ok(known.has(f.replace(/\.\w+$/, '')), dir + f);
});

test('the business details for search engines can be read and agree with the site', () => {
  const ld = JSON.parse(read('index.html').match(/<script type="application\/ld\+json">([^]*?)<\/script>/)[1]);
  assert.equal(ld.telephone, `+${contact.whatsapp}`);
  assert.ok(read('index.html').includes(ld.email));
});

test('the page for wrong addresses works at any depth', () => {
  for (const [, ref] of read('404.html').matchAll(/(?:href|src)="([^"]+)"/g)) assert.match(ref, /^(https:|tel:)/);
});
