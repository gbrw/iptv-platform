import test from 'node:test';
import assert from 'node:assert/strict';
import { InMemoryStore } from '../src/db/inMemoryStore.js';
import { createApp } from '../src/app.js';
import { shouldBypassStreamingCache } from '../src/pwa/streamingBypass.js';
import { PlayerEngine } from '../src/player/engine.js';

function seedApp() {
  const store = new InMemoryStore();
  store.upsertUser({ id: 'admin', email: 'admin@rmtv.local', role: 'admin' });
  store.upsertUser({ id: 'user', email: 'user@rmtv.local', role: 'user' });
  return createApp(store);
}

test('admin can create channel and user can list active channels', () => {
  const app = seedApp();
  app.createChannel('admin', {
    name: 'Main Feed',
    streamUrl: 'https://cdn.example/live.m3u8',
    streamType: 'hls',
  });

  const channels = app.listChannels('user');
  assert.equal(channels.length, 1);
  assert.equal(channels[0].name, 'Main Feed');
});

test('user cannot create admin channel', () => {
  const app = seedApp();
  assert.throws(
    () =>
      app.createChannel('user', {
        name: 'Blocked',
        streamUrl: 'https://cdn.example/live.m3u8',
        streamType: 'hls',
      }),
    /Forbidden/,
  );
});

test('playback sessions are user-scoped', () => {
  const app = seedApp();
  const channel = app.createChannel('admin', {
    name: 'Main Feed',
    streamUrl: 'https://cdn.example/live.m3u8',
    streamType: 'hls',
  });

  app.startPlayback('user', channel.id);
  const sessions = app.listPlaybackSessions('user');
  assert.equal(sessions.length, 1);
  assert.equal(sessions[0].userId, 'user');
});

test('player engine rejects unsupported stream type', () => {
  const engine = new PlayerEngine();
  assert.throws(
    () => engine.startPlayback({ id: 'x', streamType: 'webrtc', streamUrl: 'wss://x' }),
    /Unsupported stream type/,
  );
});

test('service worker bypass rules exclude streaming requests from cache', () => {
  assert.equal(shouldBypassStreamingCache('https://rmtv.local/live/main.m3u8'), true);
  assert.equal(shouldBypassStreamingCache('https://rmtv.local/api/playback/channel-1'), true);
  assert.equal(shouldBypassStreamingCache('https://rmtv.local/web/index.html'), false);
  assert.equal(
    shouldBypassStreamingCache('https://rmtv.local/content/segment', true),
    true,
  );
});
