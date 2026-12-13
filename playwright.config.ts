/* ─── Browser tests (npm run test:e2e) ───
   The launch offer on /pricing, end to end: this site in `next dev` on :3020
   against a test backend on :3011 — the NChatAI backend's
   `npm run e2e:offer-server`: the real API on an in-memory database, seeded
   with the public plans and a few students (never a real database).

   E2E_BACKEND_DIR is that backend's folder (default ../NChatAI/backend).
   Both servers are reused when already running. Tests share the backend's
   data, so they run one at a time; each resets it first. */

import { defineConfig, devices } from "@playwright/test";

const BACKEND_PORT = Number(process.env.E2E_BACKEND_PORT ?? 3011);
const SITE_PORT = Number(process.env.E2E_SITE_PORT ?? 3020);
export const BACKEND_URL = `http://localhost:${BACKEND_PORT}`;
const backendDir = process.env.E2E_BACKEND_DIR ?? "../NChatAI/backend";

export default defineConfig({
  testDir: "./e2e",
  timeout: 60_000,
  workers: 1,
  fullyParallel: false,
  retries: 0,
  reporter: [["list"]],
  use: {
    baseURL: `http://localhost:${SITE_PORT}`,
    trace: "retain-on-failure",
    reducedMotion: "reduce",
  },
  projects: [
    {
      name: "mobile-390",
      use: { browserName: "chromium", viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true },
    },
    { name: "desktop-1440", use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } } },
  ],
  webServer: [
    {
      command: `npm --prefix ${backendDir} run e2e:offer-server`,
      url: `${BACKEND_URL}/api/offers/launch-free`,
      reuseExistingServer: true,
      timeout: 120_000,
      env: { E2E_BACKEND_PORT: String(BACKEND_PORT), CORS_ALLOWED_ORIGINS: `http://localhost:${SITE_PORT}` },
    },
    {
      command: `npx next dev -p ${SITE_PORT}`,
      url: `http://localhost:${SITE_PORT}/pricing`,
      reuseExistingServer: true,
      timeout: 180_000,
      env: {
        NEXT_PUBLIC_BACKENDBASEURL: BACKEND_URL,
        SOCRATE_APP_URL: "http://localhost:4100",
        NEXT_TELEMETRY_DISABLED: "1",
      },
    },
  ],
});
