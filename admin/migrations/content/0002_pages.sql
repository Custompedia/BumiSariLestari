-- The texts, photos and settings of every page, and what they share ('site': contact details, menu, footer;
-- 'certificates'): one document each, with a draft and a published copy. A page never saved has no row, and the website
-- then shows what ships with it. JSON shape: PageDoc in cms/pages.ts.
CREATE TABLE pages (
  key TEXT PRIMARY KEY,                     -- PageKey in cms/pages.ts
  draft TEXT NOT NULL,
  published TEXT,                           -- null until the first publish
  dirty INTEGER NOT NULL DEFAULT 1,         -- the draft differs from what is published
  updated_by TEXT,
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  published_at TEXT
);
