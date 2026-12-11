import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { REPO, KIT_FILE, MARK, snippet, addTo, removeFrom, hasLoader, relativeSrc, add, remove, check } from '../src/install.mjs';
import { DEMO, listen, running, resolveFile } from '../src/server.mjs';

const PAGE = '<!DOCTYPE html>\n<html><head><title>Maya</title>\n</head>\n<body><h1>Steady</h1></body></html>\n';
const scratch = () => fs.mkdtempSync(path.join(os.tmpdir(), 'preview-kit-'));
const cli = (...args) => spawnSync(process.execPath, [path.join(REPO, 'bin', 'preview.mjs'), ...args], { encoding: 'utf8' });

function site() {
  const dir = scratch();
  fs.mkdirSync(path.join(dir, 'course'));
  fs.mkdirSync(path.join(dir, 'node_modules', 'x'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), PAGE);
  fs.writeFileSync(path.join(dir, 'course', 'steady.html'), PAGE);
  fs.writeFileSync(path.join(dir, 'node_modules', 'x', 'index.html'), PAGE);
  fs.writeFileSync(path.join(dir, 'notes.txt'), 'not a page');
  return dir;
}

test('the loader goes in before </head>, once', () => {
  const once = addTo(PAGE);
  assert.ok(once.includes(`${MARK}\n<script>`));
  assert.ok(once.indexOf(MARK) < once.indexOf('</head>'));
  assert.equal(addTo(once), once);
  assert.equal(once.split(MARK).length, 2);
  assert.equal(removeFrom(once), PAGE);
});

test('the loader asks for the script only with ?preview or an open panel', () => {
  const s = snippet('preview-kit.js');
  assert.match(s, /\[\?&\]\(preview\|pk\)/);
  assert.match(s, /sessionStorage\.getItem\('preview-kit:on'\)/);
  assert.match(s, /s\.src='preview-kit\.js'/);
  assert.throws(() => snippet("x';alert(1);'"), /cannot be used/);
});

test('a page with no head gets the loader before its body, and a fragment is skipped', () => {
  const bodyOnly = addTo('<body class="a"><p>Hi</p></body>');
  assert.ok(bodyOnly.startsWith(MARK));
  assert.ok(bodyOnly.endsWith('<body class="a"><p>Hi</p></body>'));
  assert.equal(addTo('<p>Just a paragraph</p>'), null);
});

test('a changed address replaces the old loader', () => {
  const a = addTo(PAGE, 'preview-kit.js');
  const b = addTo(a, '/assets/preview-kit.js');
  assert.ok(b.includes("s.src='/assets/preview-kit.js'"));
  assert.equal(b.split(MARK).length, 2);
});

test('pages find the script by a relative path', () => {
  const base = path.join(os.tmpdir(), 'site');
  assert.equal(relativeSrc(path.join(base, 'index.html'), base), 'preview-kit.js');
  assert.equal(relativeSrc(path.join(base, 'course', 'week', 'one.html'), base), '../../preview-kit.js');
});

test('add copies the script into the folder and marks every page', () => {
  const dir = site();
  const r = add(dir);
  assert.deepEqual(r.rows.map((x) => x.state), ['added', 'added']);
  assert.equal(fs.readFileSync(path.join(dir, 'preview-kit.js'), 'utf8'), fs.readFileSync(KIT_FILE, 'utf8'));
  assert.ok(fs.readFileSync(path.join(dir, 'index.html'), 'utf8').includes("s.src='preview-kit.js'"));
  assert.ok(fs.readFileSync(path.join(dir, 'course', 'steady.html'), 'utf8').includes("s.src='../preview-kit.js'"));
  assert.equal(fs.readFileSync(path.join(dir, 'node_modules', 'x', 'index.html'), 'utf8'), PAGE);
  assert.deepEqual(add(dir).rows.map((x) => x.state), ['current', 'current']);
  assert.equal(check(dir).missing, 0);
});

test('add works on one file, and --src copies nothing', () => {
  const dir = site();
  const file = path.join(dir, 'course', 'steady.html');
  add(file);
  assert.ok(fs.existsSync(path.join(dir, 'course', 'preview-kit.js')));
  assert.ok(fs.readFileSync(file, 'utf8').includes("s.src='preview-kit.js'"));
  assert.equal(check(dir).missing, 1);

  const other = site();
  const r = add(other, { src: 'https://example.com/preview-kit.js' });
  assert.equal(r.copied, null);
  assert.ok(!fs.existsSync(path.join(other, 'preview-kit.js')));
  assert.ok(fs.readFileSync(path.join(other, 'index.html'), 'utf8').includes("s.src='https://example.com/preview-kit.js'"));
});

test('add refuses to write over a different preview-kit.js', () => {
  const dir = site();
  fs.writeFileSync(path.join(dir, 'preview-kit.js'), '// something of theirs');
  assert.throws(() => add(dir), /different file/);
  assert.equal(fs.readFileSync(path.join(dir, 'index.html'), 'utf8'), PAGE);
});

test('remove puts every page back and takes the copy away', () => {
  const dir = site();
  add(dir);
  const r = remove(dir);
  assert.deepEqual(r.rows.map((x) => x.state), ['removed', 'removed']);
  assert.equal(fs.readFileSync(path.join(dir, 'index.html'), 'utf8'), PAGE);
  assert.equal(fs.readFileSync(path.join(dir, 'course', 'steady.html'), 'utf8'), PAGE);
  assert.ok(!fs.existsSync(path.join(dir, 'preview-kit.js')));
  assert.deepEqual(remove(dir).rows.map((x) => x.state), ['none', 'none']);
});

test('removing one page keeps the copy while another page still uses it', () => {
  const dir = site();
  add(dir);
  const r = remove(path.join(dir, 'index.html'));
  assert.equal(r.deleted, null);
  assert.ok(fs.existsSync(path.join(dir, 'preview-kit.js')));
  assert.ok(hasLoader(fs.readFileSync(path.join(dir, 'course', 'steady.html'), 'utf8')));
});

test('a missing target is named plainly', () => {
  assert.throws(() => add(path.join(scratch(), 'nowhere')), /Nothing found/);
  assert.throws(() => add(path.join(site(), 'notes.txt')), /not an HTML file/);
});

test('the script and the demo keep to themselves', () => {
  const kit = fs.readFileSync(KIT_FILE, 'utf8');
  const hosts = [...kit.matchAll(/https?:\/\/([a-z0-9.-]+)/g)].map((m) => m[1]);
  assert.deepEqual([...new Set(hosts)].sort(), ['fonts.googleapis.com', 'github.com']);
  const demo = fs.readFileSync(path.join(DEMO, 'index.html'), 'utf8');
  assert.ok(hasLoader(demo));
  assert.ok(demo.includes("s.src='preview-kit.js'"));
  assert.ok(!/[^\x00-\x7f]/.test(demo), 'the demo page is ASCII plus entities');
  assert.deepEqual([...demo.matchAll(/https?:\/\/([a-z0-9.-]+)/g)].map((m) => m[1]), ['gatori.ai']);
});

test('the server serves the demo and the script on 127.0.0.1', async () => {
  const server = await listen(0);
  const { port, address } = server.address();
  assert.equal(address, '127.0.0.1');
  const base = `http://127.0.0.1:${port}`;
  try {
    const page = await fetch(`${base}/?preview`);
    assert.equal(page.status, 200);
    assert.match(page.headers.get('content-type'), /text\/html/);
    assert.match(await page.text(), /Maya Okafor/);
    const kit = await fetch(`${base}/preview-kit.js`);
    assert.match(kit.headers.get('content-type'), /javascript/);
    assert.equal(await kit.text(), fs.readFileSync(KIT_FILE, 'utf8'));
    assert.equal((await fetch(`${base}/nope.html`)).status, 404);
    assert.equal((await fetch(`${base}/`, { method: 'POST' })).status, 405);
    assert.equal(await running(port), 'same');
    assert.equal(await running(port, os.tmpdir()), 'other');
  } finally {
    server.close();
  }
});

test('the server serves a folder of your own and nothing outside it', async () => {
  const dir = fs.realpathSync(site());
  add(dir);
  fs.writeFileSync(path.join(dir, '.env'), 'SECRET=1');
  fs.writeFileSync(path.join(dir, 'style.css'), 'body{}');
  const server = await listen(0, dir);
  const base = `http://127.0.0.1:${server.address().port}`;
  try {
    assert.match(await (await fetch(`${base}/course/steady.html`)).text(), /\.\.\/preview-kit\.js/);
    assert.equal((await fetch(`${base}/course/steady`)).status, 200);
    assert.match((await fetch(`${base}/style.css`)).headers.get('content-type'), /text\/css/);
    assert.equal((await fetch(`${base}/.env`)).status, 404);
    assert.equal((await fetch(`${base}/..%2f..%2fetc%2fpasswd`)).status, 404);
    assert.equal(resolveFile(dir, '/../outside.html'), null);
    assert.equal(resolveFile(dir, '/%00'), null);
    assert.equal(resolveFile(dir, '/'), path.join(dir, 'index.html'));
  } finally {
    server.close();
  }
});

test('the command line adds, checks and removes', () => {
  const dir = site();
  assert.equal(cli('check', dir).status, 1);
  const added = cli('add', dir);
  assert.equal(added.status, 0);
  assert.match(added.stdout, /copied/);
  assert.match(added.stdout, /added/);
  assert.match(added.stdout, /\?preview/);
  assert.equal(cli('check', dir).status, 0);
  const removed = cli('remove', dir);
  assert.match(removed.stdout, /removed/);
  assert.match(removed.stdout, /deleted/);
  assert.equal(fs.readFileSync(path.join(dir, 'index.html'), 'utf8'), PAGE);
});

test('the command line explains itself', () => {
  assert.match(cli().stdout, /node bin\/preview\.mjs serve/);
  assert.match(cli('snippet').stdout, /s\.src='\/preview-kit\.js'/);
  const bad = cli('paint');
  assert.equal(bad.status, 1);
  assert.match(bad.stdout, /There is no "paint" command/);
  const none = cli('add');
  assert.equal(none.status, 1);
  assert.match(none.stderr, /Name a folder or an HTML file/);
  const empty = cli('add', scratch());
  assert.equal(empty.status, 1);
  assert.match(empty.stdout, /No HTML pages found/);
});
