import http from 'node:http';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { InMemoryStore } from './db/inMemoryStore.js';
import { createApp } from './app.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const webRoot = path.resolve(__dirname, '../web');

const store = new InMemoryStore();
store.upsertUser({ id: 'admin-1', email: 'admin@rmtv.local', role: 'admin' });
store.upsertUser({ id: 'user-1', email: 'user@rmtv.local', role: 'user' });

const app = createApp(store);

function json(res, statusCode, data) {
  res.writeHead(statusCode, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(data));
}

const contentTypes = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
};

async function serveStatic(req, res) {
  const requestPath = req.url?.replace(/^\/web\//, '') ?? '';
  const filePath = path.resolve(webRoot, requestPath);
  if (!filePath.startsWith(webRoot)) {
    json(res, 403, { error: 'Forbidden path' });
    return true;
  }
  try {
    const data = await fs.readFile(filePath);
    const extension = path.extname(filePath);
    res.writeHead(200, {
      'Content-Type': contentTypes[extension] ?? 'application/octet-stream',
      'Cache-Control': 'no-cache',
    });
    res.end(data);
  } catch {
    json(res, 404, { error: 'Not found' });
  }
  return true;
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk;
    });
    req.on('end', () => {
      if (!body) return resolve({});
      try {
        resolve(JSON.parse(body));
      } catch (error) {
        reject(Object.assign(new Error('Invalid JSON body'), { statusCode: 400 }));
      }
    });
    req.on('error', reject);
  });
}

async function handle(req, res) {
  const userId = req.headers['x-user-id'];
  try {
    if (req.method === 'POST' && req.url === '/api/admin/channels') {
      const payload = await readBody(req);
      return json(res, 201, app.createChannel(userId, payload));
    }

    if (req.method === 'GET' && req.url === '/api/channels') {
      return json(res, 200, app.listChannels(userId));
    }

    if (req.method === 'POST' && req.url?.startsWith('/api/playback/')) {
      const channelId = req.url.split('/').pop();
      return json(res, 201, app.startPlayback(userId, channelId));
    }

    if (req.method === 'GET' && req.url === '/api/playback-sessions') {
      return json(res, 200, app.listPlaybackSessions(userId));
    }

    if (req.method === 'GET' && req.url === '/') {
      res.writeHead(302, { Location: '/web/index.html' });
      return res.end();
    }

    if (req.method === 'GET' && req.url?.startsWith('/web/')) {
      return serveStatic(req, res);
    }

    json(res, 404, { error: 'Not found' });
  } catch (error) {
    json(res, error.statusCode ?? 500, { error: error.message });
  }
}

export function startServer(port = process.env.PORT ?? 3000) {
  const server = http.createServer(handle);
  server.listen(port);
  return server;
}

const isMainModule = process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1]);

if (isMainModule && process.env.NODE_ENV !== 'test') {
  startServer();
}
