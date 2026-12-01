// Small local previews server that exposes `eas channel:list` over HTTP so the app's
// /api/previews route can list EAS channels without shipping an EXPO_TOKEN in the client.
//
// Run:
//   node --env-file=.env.local scripts/previews-server.mjs
//   EXPO_TOKEN=<robot-token> node --env-file=.env.local scripts/previews-server.mjs
import { execFile } from 'node:child_process';
import { timingSafeEqual } from 'node:crypto';
import { createServer } from 'node:http';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

const run = promisify(execFile);
const token = process.env.PREVIEWS_API_TOKEN;
const port = Number(process.env.PORT ?? 3000);
const pageSize = 25;
const projectDir = fileURLToPath(new URL('..', import.meta.url));

function isAuthorized(headerValue) {
  if (!token || typeof headerValue !== 'string') return false;
  const expected = Buffer.from(`Bearer ${token}`);
  const provided = Buffer.from(headerValue);
  return expected.length === provided.length && timingSafeEqual(expected, provided);
}

async function listChannels() {
  const channels = [];

  for (let offset = 0; ; offset += pageSize) {
    const { stdout } = await run(
      'eas',
      ['channel:list', '--json', '--limit', String(pageSize), '--offset', String(offset)],
      { cwd: projectDir },
    );

    const { currentPage } = JSON.parse(stdout);
    for (const entry of currentPage) {
      channels.push({
        id: entry.id,
        name: entry.name,
        createdAt: entry.createdAt,
        updatedAt: entry.updatedAt,
      });
    }

    if (currentPage.length < pageSize) {
      return channels;
    }
  }
}

const server = createServer(async (req, res) => {
  let pathname = '/';
  try {
    pathname = new URL(req.url ?? '/', 'http://localhost').pathname;
  } catch {
    res.writeHead(400).end();
    return;
  }

  if (req.method !== 'GET' || pathname !== '/previews') {
    res.writeHead(404).end();
    return;
  }

  if (!isAuthorized(req.headers.authorization)) {
    res.writeHead(401).end();
    return;
  }

  try {
    const channels = await listChannels();
    res.writeHead(200, {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store',
    });
    res.end(JSON.stringify(channels));
  } catch (error) {
    res.writeHead(502, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: error instanceof Error ? error.message : String(error) }));
  }
});

server.listen(port, () => {
  console.log(`Previews server listening on http://localhost:${port}/previews`);
});
