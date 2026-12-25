// The Cloudflare build with the CMS of this computer (the "local" block of wrangler.jsonc), to try the website and the
// dashboard together the way they run live. Never deploy this one: `npm run cf:deploy` makes its own build.
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const cli = fileURLToPath(new URL("../node_modules/@opennextjs/cloudflare/dist/cli/index.js", import.meta.url));
const { status } = spawnSync(process.execPath, [cli, "build"], { stdio: "inherit", env: { ...process.env, CMS_ENV: "local" } });
process.exit(status ?? 1);
