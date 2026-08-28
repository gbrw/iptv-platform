CREATE TABLE users (
  id UUID PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('admin', 'user')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE channels (
  id UUID PRIMARY KEY,
  name TEXT NOT NULL,
  stream_url TEXT NOT NULL,
  stream_type TEXT NOT NULL CHECK (stream_type IN ('hls', 'dash')),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_by UUID NOT NULL REFERENCES users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE playback_sessions (
  id UUID PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES users(id),
  channel_id UUID NOT NULL REFERENCES channels(id),
  adapter TEXT NOT NULL,
  started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  ended_at TIMESTAMPTZ
);

ALTER TABLE channels ENABLE ROW LEVEL SECURITY;
ALTER TABLE playback_sessions ENABLE ROW LEVEL SECURITY;

CREATE POLICY channels_admin_manage ON channels
  FOR ALL
  USING (EXISTS (
    SELECT 1 FROM users
    WHERE users.id = current_setting('app.user_id', TRUE)::UUID
      AND users.role = 'admin'
  ));

CREATE POLICY channels_user_read ON channels
  FOR SELECT
  USING (is_active = TRUE);

CREATE POLICY sessions_user_isolation ON playback_sessions
  FOR ALL
  USING (user_id = current_setting('app.user_id', TRUE)::UUID)
  WITH CHECK (user_id = current_setting('app.user_id', TRUE)::UUID);
