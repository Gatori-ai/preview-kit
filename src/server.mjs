// The local server. With no folder it serves the demo page; with a folder it serves that folder,
// so a page can be tried at ?preview before it is published. Listens on 127.0.0.1 only.
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { REPO, KIT_FILE, KIT_NAME } from './install.mjs';

export const PORT = 4762;
export const DEMO = path.join(REPO, 'demo');
const NAME = 'preview-kit';
const PING = '/__preview-kit/ping';
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.htm': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml', '.svg': 'image/svg+xml', '.png': 'image/png',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif', '.webp': 'image/webp', '.avif': 'image/avif',
  '.ico': 'image/x-icon', '.woff': 'font/woff', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.otf': 'font/otf',
  '.mp4': 'video/mp4', '.webm': 'video/webm', '.mp3': 'audio/mpeg', '.pdf': 'application/pdf'
};

function send(res, status, body, type = 'text/plain; charset=utf-8') {
  res.writeHead(status, { 'content-type': type, 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' });
  res.end(body);
}

const isFile = (p) => { try { return fs.statSync(p).isFile(); } catch { return false; } };

// The file a request path points at inside root, or null. Hidden files and anything outside root are never served.
export function resolveFile(root, pathname) {
  let rel;
  try { rel = decodeURIComponent(pathname); } catch { return null; }
  if (rel.includes('\0') || rel.split(/[\\/]/).some((part) => part.startsWith('.'))) return null;
  const full = path.join(root, rel);
  if (full !== root && !full.startsWith(root + path.sep)) return null;
  const tries = rel.endsWith('/') ? [path.join(full, 'index.html')] : [full, `${full}.html`, path.join(full, 'index.html')];
  return tries.find(isFile) || null;
}

export function createServer(root = DEMO) {
  root = path.resolve(root);
  return http.createServer((req, res) => {
    try {
      // Only this computer's own address is answered.
      const host = String(req.headers.host || '').replace(/:\d+$/, '');
      if (host !== 'localhost' && host !== '127.0.0.1') return send(res, 403, 'Open this page at localhost.');
      if (req.method !== 'GET' && req.method !== 'HEAD') return send(res, 405, 'This server only reads files.');
      const url = new URL(req.url, 'http://127.0.0.1');
      if (url.pathname === PING) return send(res, 200, JSON.stringify({ name: NAME, repo: REPO, root }), TYPES['.json']);
      let file = resolveFile(root, url.pathname);
      // A page that asks for the script before a copy sits in its folder gets the one from this project.
      if (!file && path.posix.basename(url.pathname) === KIT_NAME) file = KIT_FILE;
      if (!file) return send(res, 404, 'Nothing here.');
      return send(res, 200, req.method === 'HEAD' ? '' : fs.readFileSync(file), TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream');
    } catch (e) {
      return send(res, 500, e.message);
    }
  });
}

export function listen(port = PORT, root = DEMO) {
  return new Promise((resolve, reject) => {
    const server = createServer(root);
    server.once('error', reject);
    server.listen(port, '127.0.0.1', () => resolve(server));
  });
}

// 'same' (this project already serving this folder), 'other' (anything else on the port), or false (free).
export async function running(port = PORT, root = DEMO) {
  try {
    const r = await fetch(`http://127.0.0.1:${port}${PING}`, { signal: AbortSignal.timeout(1500) });
    const j = r.ok ? await r.json().catch(() => ({})) : {};
    return j.name === NAME && j.repo === REPO && j.root === path.resolve(root) ? 'same' : 'other';
  } catch {
    return false;
  }
}
