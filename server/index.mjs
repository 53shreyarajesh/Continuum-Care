// Minimal production server: serves the built site from dist/ and the
// Care Assistant route. Run with `npm run preview` (builds first).
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { handleAssistant } from './assistant.mjs';

const root = fileURLToPath(new URL('../dist/', import.meta.url));
const port = Number(process.env.PORT || 4173);

const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.json': 'application/json',
  '.ico': 'image/x-icon',
};

async function serveFile(res, path, status = 200) {
  const body = await readFile(path);
  res.statusCode = status;
  res.setHeader('Content-Type', types[extname(path)] || 'application/octet-stream');
  if (path.includes(`${join('dist', 'assets')}`)) res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
  res.end(body);
}

createServer(async (req, res) => {
  const url = new URL(req.url || '/', 'http://localhost');
  if (url.pathname === '/api/assistant') return handleAssistant(req, res);

  const safe = normalize(decodeURIComponent(url.pathname)).replace(/^(\.\.[/\\])+/, '');
  const file = join(root, safe);
  try {
    if (file.startsWith(root) && (await stat(file)).isFile()) return await serveFile(res, file);
  } catch {
    // fall through to the single-page app
  }
  return serveFile(res, join(root, 'index.html'));
}).listen(port, () => {
  console.log(`CareLink running at http://localhost:${port}`);
  if (!process.env.OPENROUTER_API_KEY) console.log('Care Assistant: no OPENROUTER_API_KEY set, using built-in replies.');
});
