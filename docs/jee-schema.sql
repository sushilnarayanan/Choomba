-- Samjho waitlist. Run once in the D1 console, or:
-- npx wrangler d1 execute samjho --remote --file=docs/jee-schema.sql
CREATE TABLE IF NOT EXISTS waitlist (
  email TEXT PRIMARY KEY,
  created_at TEXT NOT NULL
);
