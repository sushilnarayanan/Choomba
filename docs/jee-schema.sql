-- Samjho waitlist. Run once in the D1 console, or:
-- npx wrangler d1 execute samjho --remote --file=docs/jee-schema.sql
CREATE TABLE IF NOT EXISTS waitlist (
  email TEXT PRIMARY KEY,
  created_at TEXT NOT NULL
);

-- AI tutor: questions asked per person per day (free-tier cap). "who" is a salted hash, never the raw IP.
CREATE TABLE IF NOT EXISTS tutor_usage (
  day TEXT NOT NULL,
  who TEXT NOT NULL,
  n INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (day, who)
);
