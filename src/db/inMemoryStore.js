import { randomUUID } from 'node:crypto';

export class InMemoryStore {
  constructor() {
    this.users = new Map();
    this.channels = new Map();
    this.playbackSessions = new Map();
  }

  upsertUser(user) {
    this.users.set(user.id, user);
    return user;
  }

  findUser(id) {
    return this.users.get(id) ?? null;
  }

  createChannel(input) {
    const channel = { id: randomUUID(), ...input, createdAt: new Date().toISOString() };
    this.channels.set(channel.id, channel);
    return channel;
  }

  listChannels() {
    return [...this.channels.values()];
  }

  getChannel(id) {
    return this.channels.get(id) ?? null;
  }

  createPlaybackSession(input) {
    const session = { id: randomUUID(), ...input, startedAt: new Date().toISOString() };
    this.playbackSessions.set(session.id, session);
    return session;
  }

  listPlaybackSessions() {
    return [...this.playbackSessions.values()];
  }
}
