import { HlsAdapter } from './adapters/hlsAdapter.js';
import { DashAdapter } from './adapters/dashAdapter.js';

const ADAPTERS = [new HlsAdapter(), new DashAdapter()];

export class PlayerEngine {
  constructor(adapters = ADAPTERS) {
    this.adapters = adapters;
  }

  resolveAdapter(streamType) {
    const adapter = this.adapters.find(
      (candidate) => candidate.constructor.supports(streamType),
    );
    if (!adapter) {
      throw new Error(`Unsupported stream type: ${streamType}`);
    }
    return adapter;
  }

  startPlayback(channel) {
    if (!channel?.streamType) {
      throw new Error('Channel stream type is required');
    }
    const adapter = this.resolveAdapter(channel.streamType);
    return {
      channelId: channel.id,
      source: adapter.createSessionSource(channel),
      adapter: channel.streamType,
      startedAt: new Date().toISOString(),
    };
  }
}
