// Preview Kit browser check. Drives the installed Google Chrome, headless, through the panel
// on the demo page and two fixture pages. It needs Chrome, so it sits apart from `npm test`.
//   npm run test:browser
// Set CHROME_PATH when Chrome lives somewhere unusual. Set PK_SHOTS to a folder to keep screenshots.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DEMO, listen } from '../src/server.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const shots = process.env.PK_SHOTS || '';

function findChrome() {
  const local = process.env.LOCALAPPDATA || '';
  const list = [
    process.env.CHROME_PATH,
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
    '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/snap/bin/chromium',
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    local && path.join(local, 'Google', 'Chrome', 'Application', 'chrome.exe')
  ];
  return list.find((p) => p && fs.existsSync(p));
}

const chromePath = findChrome();
if (!chromePath) {
  console.error('Google Chrome was not found. Install it, or set CHROME_PATH to its program file, then run this again.');
  process.exit(1);
}

// A small client for Chrome's debugging pipe: JSON messages, each ended by a zero byte.
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'preview-kit-chrome-'));
const chrome = spawn(chromePath, [
  '--headless=new', '--remote-debugging-pipe', '--no-first-run', '--no-default-browser-check',
  '--disable-gpu', '--hide-scrollbars', `--user-data-dir=${profile}`, 'about:blank'
], { stdio: ['ignore', 'ignore', 'ignore', 'pipe', 'pipe'] });
const waiting = new Map();
const listeners = new Set();
let nextId = 0;
let buffer = '';
chrome.stdio[4].setEncoding('utf8');
chrome.stdio[4].on('data', (chunk) => {
  buffer += chunk;
  let end;
  while ((end = buffer.indexOf('\0')) >= 0) {
    const msg = JSON.parse(buffer.slice(0, end));
    buffer = buffer.slice(end + 1);
    if (msg.id && waiting.has(msg.id)) {
      const { resolve, reject } = waiting.get(msg.id);
      waiting.delete(msg.id);
      if (msg.error) reject(new Error(msg.error.message)); else resolve(msg.result);
    } else for (const fn of listeners) fn(msg);
  }
});
function send(method, params = {}, sessionId) {
  const id = ++nextId;
  chrome.stdio[3].write(JSON.stringify({ id, method, params, sessionId }) + '\0');
  return new Promise((resolve, reject) => waiting.set(id, { resolve, reject }));
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const errors = [];

// One tab in its own fresh browser profile.
async function open(url, size = { width: 1280, height: 860 }) {
  const { browserContextId } = await send('Target.createBrowserContext');
  const { targetId } = await send('Target.createTarget', { url: 'about:blank', browserContextId });
  const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
  const cmd = (method, params) => send(method, params, sessionId);
  await cmd('Page.enable');
  await cmd('Runtime.enable');
  await cmd('Emulation.setDeviceMetricsOverride', { ...size, deviceScaleFactor: 1, mobile: false });
  let loaded = null;
  const onEvent = (msg) => {
    if (msg.sessionId !== sessionId) return;
    if (msg.method === 'Page.loadEventFired' && loaded) loaded();
    if (msg.method === 'Runtime.exceptionThrown') errors.push(msg.params.exceptionDetails.exception?.description || msg.params.exceptionDetails.text);
  };
  listeners.add(onEvent);
  const page = {
    async goto(address) {
      const done = new Promise((r) => { loaded = r; });
      await cmd('Page.navigate', { url: address });
      await Promise.race([done, sleep(15000)]);
      await sleep(300);
    },
    async run(expression) {
      const r = await cmd('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
      if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
      return r.result.value;
    },
    async ready() {
      for (let i = 0; i < 150; i++) {
        if (await page.run('!!(window.__previewKit && window.__previewKit.scan)')) return;
        await sleep(100);
      }
      throw new Error(`The panel did not open at ${url}`);
    },
    css: (sel, prop) => page.run(`getComputedStyle(document.querySelector(${JSON.stringify(sel)}))[${JSON.stringify(prop)}]`),
    fam: (sel) => page.css(sel, 'fontFamily'),
    // Clicks the first panel element matching the selector, optionally the one whose text contains `text`.
    click: (sel, text = '') => page.run(`(function(){var list=[].slice.call(document.querySelector('preview-kit').shadowRoot.querySelectorAll(${JSON.stringify(sel)}));var el=list.filter(function(e){return e.textContent.indexOf(${JSON.stringify(text)})>=0})[0];if(!el)throw new Error('No panel element ${sel} ${text}');el.click();return true})()`),
    panel: (expr) => page.run(`(function(root){return ${expr}})(document.querySelector('preview-kit').shadowRoot)`),
    settle: () => sleep(300),
    async shot(name) {
      if (!shots) return;
      fs.mkdirSync(shots, { recursive: true });
      const { data } = await cmd('Page.captureScreenshot', { format: 'png' });
      fs.writeFileSync(path.join(shots, name), Buffer.from(data, 'base64'));
    },
    async close() { listeners.delete(onEvent); await send('Target.disposeBrowserContext', { browserContextId }); }
  };
  await page.goto(url);
  return page;
}

let failures = 0;
let count = 0;
function ok(cond, msg) { count++; console.log((cond ? 'PASS ' : 'FAIL ') + msg); if (!cond) failures++; }
const rgb = (hex) => 'rgb(' + [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(', ') + ')';
const kitRequests = "performance.getEntriesByType('resource').filter(function(r){return r.name.indexOf('preview-kit.js')>=0}).length";

// The demo page and the fixtures, served from one scratch folder.
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'preview-kit-site-'));
fs.copyFileSync(path.join(DEMO, 'index.html'), path.join(root, 'index.html'));
fs.cpSync(path.join(here, 'fixtures'), path.join(root, 'fixtures'), { recursive: true });
const server = await listen(0, root);
const base = `http://127.0.0.1:${server.address().port}`;

try {
  // 1. Ordinary visitors load nothing.
  {
    const page = await open(base + '/');
    ok(await page.run(kitRequests) === 0, 'no ?preview: preview-kit.js is never requested');
    ok(await page.run("document.querySelector('preview-kit') === null"), 'no ?preview: no panel');
    await page.close();
  }

  // 2. Demo page, CSS variable mode, driven through the panel.
  let share = '';
  {
    const page = await open(base + '/?preview');
    await page.ready();
    ok(await page.run('window.__previewKit.scan.mode') === 'vars', 'demo: variable mode detected');
    const origHead = await page.fam('h1');
    await page.click('button.pair', 'Fraunces');
    await page.settle();
    ok((await page.fam('h1')).startsWith('Fraunces'), 'demo: pairing sets heading font (' + await page.fam('h1') + ')');
    ok((await page.fam('.lead')).replace(/"/g, '').startsWith('DM Sans'), 'demo: pairing sets body font');
    await page.click('.tabs button', 'Colors');
    await page.click('button.pal', 'Forest');
    await page.settle();
    ok(await page.css('body', 'backgroundColor') === rgb('#f3f5f0'), 'demo: Forest palette sets background');
    ok(await page.css('.btn', 'backgroundColor') === rgb('#2f6b4f'), 'demo: Forest palette sets accent');
    await page.shot('demo-forest.png');
    await page.click('.seg button', 'Dark');
    await page.settle();
    ok(await page.css('body', 'backgroundColor') === rgb('#0f1712'), 'demo: dark mode swaps background');
    ok(await page.css('h1', 'color') === rgb('#eef3ec'), 'demo: dark mode swaps text');
    await page.shot('demo-forest-dark.png');

    await page.panel("root.querySelector('button.hold').dispatchEvent(new PointerEvent('pointerdown', { cancelable: true }))");
    await page.settle();
    ok(await page.fam('h1') === origHead, 'demo: holding Original shows the original font');
    await page.panel("root.querySelector('button.hold').dispatchEvent(new PointerEvent('pointerup'))");
    await page.settle();

    await page.run('window.__previewKit.setState(Object.assign(window.__previewKit.getState(), { radius: 0 }))');
    await page.settle();
    ok(await page.css('.card', 'borderTopLeftRadius') === '0px', 'demo: radius 0 squares the cards');
    await page.run('window.__previewKit.setState(Object.assign(window.__previewKit.getState(), { radius: 2 }))');
    await page.settle();
    ok(await page.css('.card', 'borderTopLeftRadius') === '28px', 'demo: radius 200% doubles the cards');
    ok(await page.css('.ring', 'borderTopLeftRadius') === '50%', 'demo: circles stay circles');

    // Moving to another address keeps the panel and the look in the same tab.
    await page.goto(base + '/');
    await page.ready();
    await page.settle();
    ok(await page.css('body', 'backgroundColor') === rgb('#0f1712'), 'demo: look survives a new page load without ?preview in the same tab');

    share = await page.run('window.__previewKit.shareUrl()');
    const note = await page.run('window.__previewKit.exportNote()');
    const cssOut = await page.run('window.__previewKit.exportCss()');
    ok(note.startsWith('Preview Kit settings for ' + base + '/\n'), 'demo: settings name the page');
    ok(/Make the look permanent/.test(note), 'demo: settings point the assistant at AGENTS.md');
    ok(/Heading font: Fraunces/.test(note) && /Palette: Forest \(dark\)/.test(note), 'demo: settings list the font and the palette');
    ok(/- --bg: #0f1712 \(was #f4eee4\)\./.test(note), 'demo: settings list each color variable with its old value');
    ok(/--radius: 28px \(was 14px\)/.test(note), 'demo: settings list the radius variable');
    ok(/--bg: #0f1712/.test(cssOut), 'demo: CSS export carries the variables');
    ok(await page.panel("root.querySelector('.foot button.copy-settings').textContent") === 'Copy settings', 'demo: Copy settings sits under every tab');
    await page.click('.foot button.copy-settings');
    await sleep(150);
    ok(await page.panel("root.querySelector('.foot button.copy-settings').textContent") === 'Copied', 'demo: Copy settings confirms the copy');
    await page.click('.tabs button', 'Share');
    ok(await page.panel("root.querySelector('.stack button').textContent") === 'Copy settings for your AI assistant', 'demo: Share tab leads with the settings');
    await page.close();
  }
  {
    const page = await open(share);
    await page.ready();
    await page.settle();
    ok(await page.css('body', 'backgroundColor') === rgb('#0f1712') && (await page.fam('h1')).startsWith('Fraunces'), 'demo: share link reopens the same look in a new browser');
    await page.click('button[title^="Close"]');
    await page.settle();
    ok(await page.run("document.querySelector('preview-kit') === null"), 'close: panel removed');
    ok(await page.run("document.querySelector('#preview-kit-style') === null"), 'close: kit styles removed');
    ok(await page.run("document.querySelectorAll('[data-pk-f],[data-pk-bg],[data-pk-r]').length") === 0, 'close: page tags removed');
    ok(await page.css('body', 'backgroundColor') === rgb('#f4eee4'), 'close: original colors back');
    await page.goto(base + '/?preview=off');
    ok(await page.run("sessionStorage.getItem('preview-kit:state:' + location.host) === null && document.querySelector('preview-kit') === null"), 'off: ?preview=off clears the saved look');
    await page.close();
  }

  // 3. Page with hard-coded colors and no variables.
  {
    const page = await open(base + '/fixtures/plain.html?preview');
    await page.ready();
    ok(await page.run('window.__previewKit.scan.mode') === 'remap', 'plain: color remap mode detected');
    console.log('     colors found: ' + await page.run("window.__previewKit.scan.visibleColors.map(function(c){return c.hex+':'+c.role}).join(' ')"));
    await page.run("window.__previewKit.setState({ head: 'Fraunces', body: 'DM Sans', palette: 0, radius: 2, space: 1.5, textScale: 1.2 })");
    await sleep(700);
    ok(await page.css('body', 'backgroundColor') === rgb('#f7f3ea'), 'plain: palette background applied');
    ok(await page.css('.btn', 'backgroundColor') === rgb('#c2410c'), 'plain: saturated button color became the accent');
    ok((await page.fam('h1')).startsWith('Fraunces') && (await page.fam('p')).includes('DM Sans'), 'plain: heading and body fonts applied');
    ok((await page.fam('code')).includes('Menlo'), 'plain: code keeps monospace');
    ok(await page.css('.card', 'borderTopLeftRadius') === '24px', 'plain: radius doubled');
    ok(await page.css('section', 'paddingTop') === '96px', 'plain: section spacing scaled');
    ok(await page.css('p', 'fontSize') === '19.2px', 'plain: text size scaled');
    ok((await page.fam('.late-p')).includes('DM Sans'), 'plain: content added after load picks up the body font');
    ok(/- Color #[0-9a-f]{6} becomes #[0-9a-f]{6}\./.test(await page.run('window.__previewKit.exportNote()')), 'plain: settings list each color swap');
    await page.shot('plain.png');
    await page.close();
  }

  // 4. Triplet variables in the style of shadcn, one font family for everything.
  {
    const page = await open(base + '/fixtures/triplet.html?preview');
    await page.ready();
    const info = await page.run("({ mode: window.__previewKit.scan.mode, same: window.__previewKit.scan.sameFamily, h: document.querySelector('h1').getAttribute('data-pk-f'), p: document.querySelector('p').getAttribute('data-pk-f') })");
    ok(info.mode === 'vars' && info.same, 'triplet: triplet variables and single family detected');
    ok(info.h === 'h' && info.p === 'b', 'triplet: headings and body told apart by size');
    await page.run("window.__previewKit.setState({ palette: 2, head: 'Sora' })");
    await page.settle();
    const btn = (await page.css('.btn', 'backgroundColor')).replace(/\s/g, '');
    ok(/rgb\(22[7-9],8[6-8],4[5-7]\)/.test(btn), 'triplet: primary written back as a triplet (' + btn + ')');
    ok((await page.fam('h1')).startsWith('Sora') && !(await page.fam('p')).startsWith('Sora'), 'triplet: heading font changes, body stays');
    await page.close();
  }

  // 5. Hostile share links.
  {
    const evil = { head: "x'}body{display:none}", body: 'DM Sans', colors: { '--bg': 'red;}body{display:none', '#000000; x': '#ffffff', '--ok': '#123456' }, radius: '1e9', palette: 99, textScale: 'NaN' };
    const enc = Buffer.from(JSON.stringify(evil)).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    const page = await open(base + '/?preview&pk=' + enc);
    await page.ready();
    const st = await page.run('window.__previewKit.getState()');
    ok(st.head === '' && st.body === 'DM Sans', 'hostile: unsafe font name dropped');
    ok(Object.keys(st.colors).join() === '--ok', 'hostile: unsafe color keys and values dropped');
    ok(st.radius === 2.5 && st.palette === 12 && st.textScale === 1, 'hostile: numbers clamped');
    ok(await page.css('body', 'display') === 'block', 'hostile: page still visible');
    ok(!(await page.run("document.querySelector('#preview-kit-style').textContent")).includes('display:none'), 'hostile: nothing injected into the stylesheet');
    await page.close();
    const bad = await open(base + '/?preview&pk=%%%not-base64');
    await bad.ready();
    ok(await bad.run("document.querySelector('preview-kit') !== null"), 'hostile: garbage pk still opens a clean panel');
    await bad.close();
  }

  // 6. Phone width.
  {
    const page = await open(base + '/?preview', { width: 390, height: 844 });
    await page.ready();
    const box = await page.panel("(function(r){return { x: r.left, y: r.top, right: r.right, bottom: r.bottom }})(root.querySelector('.pk').getBoundingClientRect())");
    ok(box.x >= 0 && box.right <= 390 && box.y >= 0 && box.bottom <= 844, 'phone: panel fits the screen');
    await page.shot('phone.png');
    await page.close();
  }

  ok(errors.length === 0, 'no page errors' + (errors.length ? ': ' + errors.join(' | ') : ''));
} catch (e) {
  failures++;
  console.error('STOPPED ' + e.message);
} finally {
  server.close();
  chrome.kill();
  await sleep(200);
  for (const dir of [profile, root]) fs.rmSync(dir, { recursive: true, force: true, maxRetries: 3 });
}

if (shots) console.log('\nScreenshots: ' + shots);
console.log(failures ? `\n${failures} of ${count} failed` : `\nAll ${count} checks passed`);
process.exit(failures ? 1 : 0);
