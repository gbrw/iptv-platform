export class HlsAdapter {
  static supports(type) {
    return type === 'hls';
  }

  createSessionSource(channel) {
    return {
      protocol: 'hls',
      url: channel.streamUrl,
      mimeType: 'application/vnd.apple.mpegurl',
    };
  }
}
