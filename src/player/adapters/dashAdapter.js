export class DashAdapter {
  static supports(type) {
    return type === 'dash';
  }

  createSessionSource(channel) {
    return {
      protocol: 'dash',
      url: channel.streamUrl,
      mimeType: 'application/dash+xml',
    };
  }
}
