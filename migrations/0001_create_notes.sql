CREATE TABLE IF NOT EXISTS notes (
  id TEXT PRIMARY KEY,
  nickname TEXT NOT NULL CHECK (length(nickname) BETWEEN 1 AND 24),
  message TEXT NOT NULL CHECK (length(message) BETWEEN 1 AND 360),
  keyword TEXT NOT NULL CHECK (length(keyword) BETWEEN 1 AND 24),
  image_data TEXT NOT NULL,
  image_mime TEXT NOT NULL DEFAULT 'image/jpeg',
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_notes_created_at
  ON notes(created_at DESC);

CREATE TABLE IF NOT EXISTS submission_limits (
  identifier TEXT PRIMARY KEY,
  submitted_at INTEGER NOT NULL
);
