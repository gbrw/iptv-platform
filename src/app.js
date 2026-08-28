import { PlayerEngine } from './player/engine.js';
import { canManageChannels, canViewChannel, canAccessPlaybackSession } from './security/rules.js';

export function createApp(store) {
  const engine = new PlayerEngine();

  function requireUser(userId) {
    const user = store.findUser(userId);
    if (!user) {
      throw Object.assign(new Error('User not found'), { statusCode: 401 });
    }
    return user;
  }

  return {
    createChannel(userId, payload) {
      const user = requireUser(userId);
      if (!canManageChannels(user)) {
        throw Object.assign(new Error('Forbidden'), { statusCode: 403 });
      }
      if (!payload?.name || !payload?.streamUrl || !payload?.streamType) {
        throw Object.assign(new Error('Missing required channel fields'), { statusCode: 400 });
      }
      return store.createChannel({
        name: payload.name,
        streamUrl: payload.streamUrl,
        streamType: payload.streamType,
        isActive: payload.isActive ?? true,
        createdBy: user.id,
      });
    },

    listChannels(userId) {
      const user = requireUser(userId);
      return store.listChannels().filter((channel) => canViewChannel(user, channel));
    },

    startPlayback(userId, channelId) {
      const user = requireUser(userId);
      const channel = store.getChannel(channelId);
      if (!canViewChannel(user, channel)) {
        throw Object.assign(new Error('Channel not available'), { statusCode: 404 });
      }

      const playback = engine.startPlayback(channel);
      const session = store.createPlaybackSession({
        userId: user.id,
        channelId: channel.id,
        adapter: playback.adapter,
      });

      return { session, playback };
    },

    listPlaybackSessions(userId) {
      const user = requireUser(userId);
      return store
        .listPlaybackSessions()
        .filter((session) => canAccessPlaybackSession(user, session));
    },
  };
}
