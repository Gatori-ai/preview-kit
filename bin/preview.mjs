#!/usr/bin/env node
// Preview Kit: the command line. One case per command.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { add, remove, check, snippet, KIT_FILE } from '../src/install.mjs';
import { PORT, DEMO, listen, running } from '../src/server.mjs';

const HELP = `Preview Kit

  node bin/preview.mjs serve [folder] [--open] [--port 4762]   the demo page, or your own folder, on this computer
  node bin/preview.mjs add <folder or file> [--src address]    put the loader line in your pages and copy preview-kit.js beside them
  node bin/preview.mjs check <folder or file>                  list which pages carry the loader
  node bin/preview.mjs remove <folder or file>                 take the loader and the copied script out again
  node bin/preview.mjs snippet [--src address]                 print the loader line, for a site built by a framework

Then open a page with ?preview on the end of its address. ?preview=off closes the panel and clears the look.
With --src the pages load preview-kit.js from that address and no copy is made.`;

function flags(args) {
  const out = { _: [] };
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a.startsWith('--')) {
      const next = args[i + 1];
      if (next === undefined || next.startsWith('--') || a === '--open') out[a.slice(2)] = true;
      else out[a.slice(2)] = args[++i];
    } else out._.push(a);
  }
  return out;
}

function openUrl(url) {
  const cmd = process.platform === 'darwin' ? ['open', [url]] : process.platform === 'win32' ? ['cmd', ['/c', 'start', '', url]] : ['xdg-open', [url]];
  try { spawn(cmd[0], cmd[1], { stdio: 'ignore', detached: true }).unref(); } catch { /* the address is printed */ }
}

const show = (file) => path.relative(process.cwd(), file) || file;
const targets = (f) => { if (!f._.length) throw new Error('Name a folder or an HTML file.'); return f._; };
const src = (f) => (typeof f.src === 'string' ? f.src : undefined);

const [cmd, ...rest] = process.argv.slice(2);
const f = flags(rest);

try {
  switch (cmd) {
    case 'serve': {
      const root = f._[0] ? path.resolve(f._[0]) : DEMO;
      if (!fs.existsSync(root) || !fs.statSync(root).isDirectory()) throw new Error(`${root} is not a folder. Name the folder that holds the page.`);
      const what = f._[0] ? root : 'the demo page (Maya Okafor, a made-up breathwork coach)';
      let port = Number(f.port) || PORT;
      let url = '';
      for (let i = 0; i < 20; i++, port++) {
        url = `http://localhost:${port}/?preview`;
        const state = await running(port, root);
        if (state === 'same') { console.log(`Preview Kit is already serving ${what}.\nOpen ${url}`); break; }
        if (state === 'other') continue;
        try { await listen(port, root); } catch (e) { if (e.code === 'EADDRINUSE') continue; throw e; }
        console.log(`Preview Kit is serving ${what}.\nOpen ${url}\nThe panel opens because the address ends in ?preview. The page works while this process runs. Press Ctrl+C to stop it.`);
        break;
      }
      if (f.open) openUrl(url);
      break;
    }
    case 'add': {
      for (const target of targets(f)) {
        const r = add(target, { src: src(f) });
        if (!r.files.length) { console.log(`No HTML pages found in ${show(r.base)}.`); process.exitCode = 1; continue; }
        if (r.copied) console.log(`copied  ${show(r.copied)}`);
        for (const row of r.rows) console.log(`${row.state.padEnd(7)} ${show(row.file)}${row.state === 'skipped' ? ' (no <head> or <body> to put it in)' : ''}`);
      }
      if (!process.exitCode) console.log('Open a page with ?preview on the end of its address to see the panel.');
      break;
    }
    case 'remove': {
      for (const target of targets(f)) {
        const r = remove(target);
        for (const row of r.rows) console.log(`${row.state.padEnd(7)} ${show(row.file)}`);
        if (r.deleted) console.log(`deleted ${show(r.deleted)}`);
      }
      break;
    }
    case 'check': {
      let missing = 0;
      for (const target of targets(f)) {
        const r = check(target);
        for (const row of r.rows) console.log(`${row.state.padEnd(7)} ${show(row.file)}`);
        missing += r.missing;
      }
      console.log(missing ? `${missing} without the loader.` : 'Every page carries the loader.');
      process.exitCode = missing ? 1 : 0;
      break;
    }
    case 'snippet':
      console.log(`Copy ${show(KIT_FILE)} into the folder your site serves files from, then put this in the <head> of the root layout:\n`);
      console.log(snippet(src(f) || '/preview-kit.js'));
      break;
    case undefined: case 'help': case '--help': case '-h':
      console.log(HELP); break;
    default:
      console.log(`There is no "${cmd}" command.\n\n${HELP}`); process.exitCode = 1;
  }
} catch (e) {
  console.error(e.message);
  process.exitCode = 1;
}
