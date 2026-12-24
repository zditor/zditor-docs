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
    for (const [, ref] of body.matchAll(/\]\(([^)\n]+)\)/g)) {
      if (/^(https?:|#|mailto:)/.test(ref)) continue;
      if (/\.(md|excalidraw|pdf|png|webp|jpe?g|svg)(?:$|[|?#])|\/$/.test(ref)) checkPath(file, ref);
    }
    for (const [, ref] of body.matchAll(/(?:value: "?|<img src=")([^"\n]+\.(?:webp|png|jpe?g|svg))"?/g)) checkPath(file, ref);
  }
  const sidecar = 'assets/library/papers/attention.pdf.zditor-pdf-annotation.json';
  for (const mark of JSON.parse(read(sidecar)).highlights) checkPath(sidecar, mark.thumbnail);
});

test('every journal has a matching local source, canvas, theme and style', () => {
  for (const locale of locales) {
    const themes = [...files].filter(f => f.startsWith(locale + '/') && f.endsWith('.zditor-theme.json'));
    assert.equal(themes.length, 6, locale);
    for (const theme of themes) {
      assert.equal(JSON.parse(read(theme)).type, 'zditor/document-theme');
      const stem = theme.slice(0, -'.zditor-theme.json'.length);
      assert.equal(JSON.parse(read(stem + '.zditor-style.json')).type, 'zditor/canvas-style');
      const scene = JSON.parse(read(stem + '.excalidraw'));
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
