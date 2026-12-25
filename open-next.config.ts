import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import staticAssetsIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache";

// The prerendered pages are read from the Workers static assets. No R2 bucket, no
// queue: nothing is revalidated while the news shows the example articles.
// Connecting Artikel Flow (revalidate: 60) first needs a cache that can be written
// and a queue: https://opennext.js.org/cloudflare/caching
export default defineCloudflareConfig({
  incrementalCache: staticAssetsIncrementalCache,
});
