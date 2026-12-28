/**
 * scripts/seo-ci.mts — build, start, check, stop: `npm run seo:ci`.
 *
 * Runs `npm run build`, serves it on SEO_PORT (default 3020), runs
 * scripts/seo-check.mts against it with any extra arguments
 * (e.g. `npm run seo:ci -- --pricing-baseline`), then stops the server and
 * exits with the check's status. Used by .github/workflows/seo-check.yml.
 */

import { spawn, spawnSync } from "node:child_process";

const PORT = process.env.SEO_PORT ?? "3020";
const BASE = `http://localhost:${PORT}`;
const args = process.argv.slice(2);

if (!args.includes("--skip-build")) {
  const build = spawnSync("npm", ["run", "build"], { stdio: "inherit" });
  if (build.status !== 0) process.exit(build.status ?? 1);
}

const server = spawn("npx", ["next", "start", "-p", PORT], { stdio: ["ignore", "inherit", "inherit"], detached: true });
const stop = () => {
  try {
    process.kill(-server.pid!, "SIGTERM");
  } catch {}
};
process.on("exit", stop);

let up = false;
for (let i = 0; i < 120 && !up; i++) {
  await new Promise((r) => setTimeout(r, 500));
  up = await fetch(`${BASE}/sitemap.xml`).then((r) => r.ok, () => false);
}
if (!up) {
  console.error(`next start didn't answer on ${BASE} within 60 seconds.`);
  process.exit(1);
}

const check = spawnSync(
  process.execPath,
  ["--disable-warning=MODULE_TYPELESS_PACKAGE_JSON", "scripts/seo-check.mts", ...args.filter((a) => a !== "--skip-build")],
  { stdio: "inherit", env: { ...process.env, SEO_BASE_URL: BASE } },
);
stop();
process.exit(check.status ?? 1);
