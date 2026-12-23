CREATE TABLE files (
 id TEXT PRIMARY KEY,
 bytes INTEGER NOT NULL CHECK(bytes BETWEEN 1 AND 1048576),
 state TEXT NOT NULL CHECK(state IN ('pending','ready')),
 created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX files_state ON files(state,created_at);
