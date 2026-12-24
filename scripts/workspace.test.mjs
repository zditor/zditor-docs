import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { basename, join, posix, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

// Run against a checkout or point WORKSPACE_DIR at the unzipped download.
const root = resolve(process.env.WORKSPACE_DIR || fileURLToPath(new URL('../', import.meta.url)));
const locales = ['中文', 'english', 'japanese', 'german'];
const read = name => readFileSync(join(root, name), 'utf8');
const files = new Set(['README.md']);
for (const dir of [...locales, 'assets']) {
  for (const name of readdirSync(join(root, dir), {recursive: true})) {
    files.add(posix.join(dir, name.replaceAll('\\', '/')).normalize('NFC'));
  }
}

function checkPath(from, ref) {
  const path = decodeURIComponent(ref.split(/[|?#]/)[0]);
  const target = posix.join(posix.dirname(from), path).replace(/\/$/, '').normalize('NFC');
  assert(!path.startsWith('/') && files.has(target), from + ' → ' + ref);
}

test('sample links and media resolve inside the workspace', () => {
  for (const file of files) {
    if (!file.endsWith('.md')) continue;
    const body = read(file).replace(/^```[^\n]*\n[\s\S]*?^```/gm, '');
    assert.doesNotMatch(body, /docs-assets\.zditor\.com|file:\/\/|\/Users\//, file);
    assert.doesNotMatch(body, /(?<!=)==[^=\n]+==(?!=)|&#x20;/i, file);
    for (const [, ref] of body.matchAll(/\]\(([^)\n]+)\)/g)) {
      if (/^(https?:|#|mailto:)/.test(ref)) continue;
      if (/\.(md|excalidraw|pdf|png|webp|jpe?g|svg)(?:$|[|?#])|\/$/.test(ref)) checkPath(file, ref);
    }
    for (const [, ref] of body.matchAll(/(?:value: "?|<img\b[^>]*?\bsrc=")([^"\n]+\.(?:webp|png|jpe?g|svg))"?/g)) {
      if (!ref.startsWith('https://')) checkPath(file, ref);
    }
  }
  const sidecar = 'assets/library/papers/attention.pdf.zditor-pdf-annotation.json';
  for (const mark of JSON.parse(read(sidecar)).highlights) checkPath(sidecar, mark.thumbnail);
});

test('README navigation and community links work in each language', () => {
  const pages = ['README.md', ...locales.map(dir => dir + '/README.md')];
  const badges = ['discord', 'youtube', 'x', 'bilibili', 'xiaohongshu', 'wechat'];
  const destinations = new Map();
  for (const page of pages) {
    const body = read(page);
    for (const [, ref] of body.matchAll(/<a\s+href="([^"]+)"/g)) {
      if (!ref.startsWith('https://')) checkPath(page, ref);
    }
    const found = [];
    for (const [, url, icon] of body.matchAll(/<a href="(https:\/\/[^"]+)">\s*<img src="[^"]*assets\/social\/(\w+)\.svg"/g)) {
      if (!destinations.has(icon)) destinations.set(icon, url);
      assert.equal(url, destinations.get(icon), page + ' → ' + icon);
      found.push(icon);
    }
    assert.deepEqual(found, badges, page);
  }
  assert.equal(new Set(destinations.values()).size, badges.length);
});

test('each documentation homepage has its own inline tour and matching 4K edition', () => {
  const tours = new Set();
  for (const [page, language] of [
    ['README.md', 'EN'],
    ['中文/README.md', 'ZH'],
    ['japanese/README.md', 'JA'],
    ['german/README.md', 'DE'],
  ]) {
    const body = read(page);
    // A standalone attachment URL lets GitHub generate the public video player.
    const videos = body.match(/^https:\/\/github\.com\/user-attachments\/assets\/[\da-f-]+$/gm) ?? [];
    assert.equal(videos.length, 1, page);
    assert.ok(!tours.has(videos[0]), page + ' reuses another language’s video');
    tours.add(videos[0]);
    assert.ok(body.includes(`/Zditor-Snowline-${language}-4K.mp4"`), page);
  }
});

test('every journal has a matching local source, canvas, theme and style', () => {
  for (const locale of locales) {
    const themes = [...files].filter(f => f.startsWith(locale + '/') && f.endsWith('.zditor-theme.json'));
    assert.equal(themes.length, 6, locale);
    for (const theme of themes) {
      assert.equal(JSON.parse(read(theme)).type, 'zditor/document-theme');
      const stem = theme.slice(0, -'.zditor-theme.json'.length);
      assert.equal(JSON.parse(read(stem + '.zditor-style.json')).type, 'zditor/canvas-style');
      const canvas = read(stem + '.excalidraw');
      assert.doesNotMatch(canvas, /"type":"highlight"/, stem);
      const scene = JSON.parse(canvas);
      assert.equal(scene.type, 'excalidraw');
      const docs = Object.values(scene.zditorCanvas.documents);
      assert.equal(docs.length, 1);
      const {source} = docs[0];
      assert.equal(source.sourcePath.normalize('NFC'), basename(stem) + '.md');
      assert.equal(source.markdown.trim(), read(stem + '.md').trim());
      for (const item of scene.elements) {
        if (item.fileId) assert.ok(scene.files[item.fileId]?.dataURL?.startsWith('data:image/'), stem);
      }
    }
  }
});

if (process.env.WORKSPACE_DIR) {
  test('the download contains only the workspace', () => {
    assert.deepEqual(readdirSync(root).sort(), [...locales, 'assets', 'README.md'].sort());
    assert(!files.has('assets/r2-manifest.json'));
  });
}
