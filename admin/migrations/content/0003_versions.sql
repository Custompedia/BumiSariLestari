-- What the website showed before: every Publish keeps its content, the newest 20 of each product and page
-- (worker/versions.ts), so an earlier one can be put back in the form.
CREATE TABLE versions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  kind TEXT NOT NULL,                       -- 'product' | 'page'
  ref TEXT NOT NULL,                        -- the product's row id, or the page's key
  content TEXT NOT NULL,                    -- the JSON that went live
  by TEXT,                                  -- who published it; null for what was live before versions were kept
  at TEXT NOT NULL
);
CREATE INDEX versions_of ON versions(kind, ref, id);
