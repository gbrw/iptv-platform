export function canManageChannels(user) {
  return user?.role === 'admin';
}

export function canViewChannel(user, channel) {
  if (!channel) return false;
  return channel.isActive || canManageChannels(user);
}

export function canAccessPlaybackSession(user, session) {
  if (!session || !user) return false;
  return user.role === 'admin' || session.userId === user.id;
}
