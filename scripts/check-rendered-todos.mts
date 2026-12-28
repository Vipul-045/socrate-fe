/**
 * scripts/check-rendered-todos.mts — runs after `next build` in `npm run build`.
 *
 * Fails the build if "TODO(founder)" reached anything Next pre-rendered (HTML,
 * RSC payloads, llms.txt, the sitemap), so an unanswered question can't go live.
 */

import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const MARKER = "TODO(founder)";
const dir = join(import.meta.dirname, "../.next/server/app");
const rendered = readdirSync(dir, { recursive: true, encoding: "utf8" }).filter((file) => /\.(html|rsc|body)$/.test(file));
if (rendered.length === 0) throw new Error(`${dir} has no pre-rendered pages to check.`);

const found = rendered.filter((file) => readFileSync(join(dir, file), "utf8").includes(MARKER));
if (found.length > 0) {
  console.error(`${MARKER} would be shown on a page. Fill it in, or keep it out of the page:\n  ${found.join("\n  ")}`);
  process.exit(1);
}
console.log(`No ${MARKER} in ${rendered.length} pre-rendered files.`);
