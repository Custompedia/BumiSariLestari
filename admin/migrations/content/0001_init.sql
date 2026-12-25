-- bsl-content: the products. `draft` is what the editor works on; `published` is the snapshot the website shows. Editing
-- something live changes nothing on the website until it is published again. JSON shapes: cms/content.ts.
CREATE TABLE products (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  state TEXT NOT NULL DEFAULT 'draft' CHECK (state IN ('draft', 'published', 'taken_down', 'trashed')),
  title TEXT NOT NULL,                      -- Indonesian name, for lists and search
  category TEXT NOT NULL,                   -- of the draft, for the list
  draft TEXT NOT NULL,                      -- ProductContent JSON
  published TEXT,                           -- ProductContent JSON, null until the first publish
  dirty INTEGER NOT NULL DEFAULT 1,         -- the draft differs from what is published
  created_by TEXT,
  updated_by TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  published_at TEXT,
  trashed_at TEXT
);
CREATE INDEX products_state ON products(state);

-- the order on the website, by row id (a draft's address may still change); live as soon as it is saved
CREATE TABLE catalogue_order (
  kind TEXT PRIMARY KEY,                    -- 'product'
  ids TEXT NOT NULL                         -- JSON array of row ids
);

-- bumped on every publish / take down, so the website's cache key changes
CREATE TABLE meta (key TEXT PRIMARY KEY, value TEXT NOT NULL);
INSERT INTO meta (key, value) VALUES ('version', strftime('%Y-%m-%dT%H:%M:%fZ', 'now'));

-- a draft shown on the website through a link that expires after an hour (the Preview button)
CREATE TABLE previews (
  token TEXT PRIMARY KEY,
  kind TEXT NOT NULL,                       -- 'product'
  ref TEXT NOT NULL,                        -- the product's slug
  content TEXT NOT NULL,
  expires_at TEXT NOT NULL
);
