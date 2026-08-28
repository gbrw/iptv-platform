export function isStreamingPath(pathname) {
  const path = pathname.toLowerCase();
  return (
    path.endsWith('.m3u8') ||
    path.endsWith('.ts') ||
    path.endsWith('.mpd') ||
    path.endsWith('.m4s') ||
    path.includes('/playback/')
  );
}

export function shouldBypassStreamingCache(url, hasRangeHeader = false) {
  const parsed = new URL(url, 'https://rmtv.local');
  if (hasRangeHeader) return true;
  return isStreamingPath(parsed.pathname) || parsed.searchParams.has('stream');
}
