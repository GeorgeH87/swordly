#!/usr/bin/env node
// Swordly build: fügt src/styles/*.css und src/js/*.js (in Dateinamen-Reihenfolge)
// zu je einer Datei mit Inhalts-Hash zusammen und schreibt dist/.
//
//   node scripts/build.mjs           -> einmal bauen
//   node scripts/build.mjs --serve   -> bauen, bei Änderungen neu bauen und lokal ausliefern
import { createHash } from 'node:crypto';
import { createServer } from 'node:http';
import { readFileSync, writeFileSync, readdirSync, rmSync, mkdirSync, existsSync, watch } from 'node:fs';
import { join, extname, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = join(root, 'src');
const DIST = join(root, 'dist');

const read = (p) => readFileSync(p, 'utf8');
const hash = (s) => createHash('sha256').update(s).digest('hex').slice(0, 10);
const listDir = (dir, ext) => readdirSync(dir).filter((f) => f.endsWith(ext)).sort();

export function build() {
  const css = listDir(join(SRC, 'styles'), '.css').map((f) => read(join(SRC, 'styles', f))).join('');
  // Alle Module teilen sich einen Block-Scope – wie im ursprünglichen Inline-Script.
  const js = '{\n' + listDir(join(SRC, 'js'), '.js').map((f) => read(join(SRC, 'js', f))).join('') + '}\n';

  // Syntaxfehler früh melden statt erst im Browser.
  new vm.Script(js, { filename: 'app.js' });

  const cssName = `assets/app.${hash(css)}.css`;
  const jsName = `assets/app.${hash(js)}.js`;

  let html = read(join(SRC, 'index.html'));
  for (const marker of ['<!-- build:css -->', '<!-- build:js -->']) {
    if (!html.includes(marker)) throw new Error(`Platzhalter fehlt in src/index.html: ${marker}`);
  }
  html = html
    .replace('<!-- build:css -->', `<link rel="stylesheet" href="/${cssName}">`)
    .replace('<!-- build:js -->', `<script src="/${jsName}"></script>`);

  rmSync(DIST, { recursive: true, force: true });
  mkdirSync(join(DIST, 'assets'), { recursive: true });
  writeFileSync(join(DIST, cssName), css);
  writeFileSync(join(DIST, jsName), js);
  writeFileSync(join(DIST, 'index.html'), html);
  // Gehashte Assets dürfen ewig gecacht werden, index.html nie.
  writeFileSync(
    join(DIST, '_headers'),
    '/assets/*\n  Cache-Control: public, max-age=31536000, immutable\n/\n  Cache-Control: no-cache\n/index.html\n  Cache-Control: no-cache\n'
  );
  return { cssName, jsName, bytes: css.length + js.length + html.length };
}

function buildAndLog() {
  try {
    const r = build();
    console.log(`✔ gebaut: ${r.jsName}, ${r.cssName} (${(r.bytes / 1024).toFixed(1)} KB)`);
  } catch (err) {
    console.error('✘ Build fehlgeschlagen:', err.message);
    if (!process.argv.includes('--serve')) process.exit(1);
  }
}

buildAndLog();

if (process.argv.includes('--serve')) {
  const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png' };
  let timer;
  watch(SRC, { recursive: true }, () => {
    clearTimeout(timer);
    timer = setTimeout(buildAndLog, 100);
  });
  const port = Number(process.env.PORT) || 8000;
  createServer((req, res) => {
    let path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (path.endsWith('/')) path += 'index.html';
    const file = join(DIST, path);
    if (!file.startsWith(DIST) || !existsSync(file)) {
      res.writeHead(404).end('Not found');
      return;
    }
    res.writeHead(200, { 'Content-Type': TYPES[extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    res.end(readFileSync(file));
  }).listen(port, () => console.log(`→ http://localhost:${port}`));
}
