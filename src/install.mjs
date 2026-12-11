// Adds the Preview Kit loader to HTML pages, checks for it, and takes it out again.
// The loader is one small script tag. A visitor without ?preview downloads nothing extra.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const KIT_FILE = path.join(REPO, 'kit', 'preview-kit.js');
export const KIT_NAME = 'preview-kit.js';
export const MARK = '<!-- preview-kit -->';
const BLOCK = /[ \t]*<!-- preview-kit -->\s*<script>[\s\S]*?<\/script>\n?/;
const SAFE_SRC = /^[A-Za-z0-9_.~:\/@%+-]+$/;

// The loader line for a page. `src` is where that page finds preview-kit.js.
export function snippet(src = KIT_NAME) {
  if (!SAFE_SRC.test(src)) throw new Error(`"${src}" cannot be used as the script address. Use a plain path or a web address.`);
  return `${MARK}\n<script>(function(){try{if(!/[?&](preview|pk)(=|&|$)/.test(location.search)&&sessionStorage.getItem('preview-kit:on')!=='1')return}catch(e){return}var s=document.createElement('script');s.src='${src}';s.async=true;document.head.appendChild(s)})();</script>\n`;
}

export const hasLoader = (html) => BLOCK.test(html);

// Returns the page with the loader in place, or null when the page has nowhere to put it.
export function addTo(html, src = KIT_NAME) {
  const block = snippet(src);
  if (BLOCK.test(html)) return html.replace(BLOCK, () => block);
  if (/<\/head>/i.test(html)) return html.replace(/<\/head>/i, (m) => block + m);
  if (/<body[\s>]/i.test(html)) return html.replace(/<body[\s>]/i, (m) => block + m);
  return null;
}

export const removeFrom = (html) => html.replace(BLOCK, '');

function walk(dir, out = []) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    if (ent.name === 'node_modules' || ent.name.startsWith('.')) continue;
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) walk(p, out);
    else if (/\.html?$/i.test(ent.name)) out.push(p);
  }
  return out;
}

// A target is a folder (every page under it) or one HTML file.
// `base` is the folder that receives the copy of preview-kit.js.
export function resolveTarget(target) {
  if (!target) throw new Error('Name a folder or an HTML file.');
  const full = path.resolve(target);
  if (!fs.existsSync(full)) throw new Error(`Nothing found at ${full}.`);
  if (fs.statSync(full).isDirectory()) return { base: full, files: walk(full).sort(), folder: true };
  if (!/\.html?$/i.test(full)) throw new Error(`${full} is not an HTML file.`);
  return { base: path.dirname(full), files: [full], folder: false };
}

const isOurs = (file) => {
  try { return fs.readFileSync(file, 'utf8').slice(0, 40).includes('Preview Kit'); } catch { return false; }
};

// Where a page finds the copy that sits in `base`: always a relative path,
// so the page works from a subfolder, from a file opened on disk, and on any host.
export function relativeSrc(file, base) {
  return path.relative(path.dirname(file), path.join(base, KIT_NAME)).split(path.sep).join('/');
}

// Adds the loader to every page of the target and copies preview-kit.js beside them.
// With opts.src the pages load the script from that address and nothing is copied.
export function add(target, opts = {}) {
  const t = resolveTarget(target);
  const rows = [];
  if (!t.files.length) return { ...t, rows, copied: null };
  if (opts.src) snippet(opts.src);
  let copied = null;
  if (!opts.src) {
    copied = path.join(t.base, KIT_NAME);
    if (fs.existsSync(copied) && !isOurs(copied)) throw new Error(`${copied} already exists and is a different file. Move it, or pass --src with the address of your own copy.`);
    fs.copyFileSync(KIT_FILE, copied);
  }
  for (const file of t.files) {
    const html = fs.readFileSync(file, 'utf8');
    const next = addTo(html, opts.src || relativeSrc(file, t.base));
    if (next === null) rows.push({ file, state: 'skipped' });
    else if (next === html) rows.push({ file, state: 'current' });
    else { fs.writeFileSync(file, next); rows.push({ file, state: hasLoader(html) ? 'updated' : 'added' }); }
  }
  return { ...t, rows, copied };
}

// Takes the loader out. The copied script goes too, once no page beside it still uses it.
export function remove(target) {
  const t = resolveTarget(target);
  const rows = [];
  for (const file of t.files) {
    const html = fs.readFileSync(file, 'utf8');
    if (hasLoader(html)) { fs.writeFileSync(file, removeFrom(html)); rows.push({ file, state: 'removed' }); }
    else rows.push({ file, state: 'none' });
  }
  let deleted = null;
  const copy = path.join(t.base, KIT_NAME);
  if (fs.existsSync(copy) && isOurs(copy)) {
    const stillUsed = walk(t.base).some((f) => hasLoader(fs.readFileSync(f, 'utf8')));
    if (!stillUsed) { fs.unlinkSync(copy); deleted = copy; }
  }
  return { ...t, rows, deleted };
}

// Lists which pages carry the loader. Changes nothing.
export function check(target) {
  const t = resolveTarget(target);
  const rows = t.files.map((file) => ({ file, state: hasLoader(fs.readFileSync(file, 'utf8')) ? 'ok' : 'missing' }));
  return { ...t, rows, missing: rows.filter((r) => r.state === 'missing').length };
}
