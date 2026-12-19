import type { NextConfig } from 'next';
import { PHASE_DEVELOPMENT_SERVER, PHASE_PRODUCTION_BUILD } from 'next/constants';

import { SEO_REDIRECTS } from './content/pages/redirects';
import { checkSiteConfig } from './site.config';

/* Every next/image on the site is a local file, so the image optimiser
   fetches from no other host. Allowing any host ('**') let anyone run
   arbitrary images through /_next/image at our cost. To show a remote
   image (e.g. a Google profile picture), add its exact hostname here. */
const nextConfig: NextConfig = {
  // Renamed exam and comparison pages keep their old URLs working: 308 to the new path.
  async redirects() {
    return SEO_REDIRECTS.map(({ from, to }) => ({ source: from, destination: to, permanent: true }));
  },
  images: {
    remotePatterns: [],
  },
};

const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '0.0.0.0', '[::1]']);

/** The production app: what a Vercel preview links to when it isn't told otherwise. */
const PRODUCTION_APP_URL = 'https://app.socrate.in';

/* Every link into the app is SOCRATE_APP_URL (lib/navigation.ts), fixed
   into the bundle when it's built: http://localhost:4100 in
   .env.development.local, https://app.socrate.in in production. Without it,
   or with a production build pointing at this machine, readers would be sent
   somewhere that isn't the app — so neither starts.

   One exception: a Vercel preview deployment (VERCEL_ENV=preview — every
   branch and pull request) with no SOCRATE_APP_URL of its own links to the
   production app, the only app there is, and says so in the build log. A
   preview is for reviewing the site; failing it over a link target blocks
   review without protecting anyone. Production and local builds stay strict.

   It has no NEXT_PUBLIC_ prefix, so Next wouldn't put it into browser code
   by itself: the buttons that call window.location.assign(APP_URL) would go
   to /undefined. `env` below puts it there, server and browser alike. */
function resolveAppUrl(phase: string): string | undefined {
  const raw = process.env.SOCRATE_APP_URL?.trim() || undefined;
  if (phase !== PHASE_DEVELOPMENT_SERVER && phase !== PHASE_PRODUCTION_BUILD) return raw;

  if (!raw && process.env.VERCEL_ENV === 'preview') {
    console.warn(
      `SOCRATE_APP_URL isn't set for this Vercel preview; linking to the production app, ${PRODUCTION_APP_URL}. Set it under Settings → Environment Variables → Preview to change that.`,
    );
    // Build workers inherit the environment and load this config again: resolve (and log) once.
    process.env.SOCRATE_APP_URL = PRODUCTION_APP_URL;
    return PRODUCTION_APP_URL;
  }

  let url: URL | null = null;
  try {
    url = new URL(raw ?? '');
  } catch {}
  if (!url || (url.protocol !== 'https:' && url.protocol !== 'http:')) {
    throw new Error(
      `SOCRATE_APP_URL must be the Socrate app's full URL, e.g. ${PRODUCTION_APP_URL} (see .env.example); it is ${JSON.stringify(raw ?? null)}.` +
        (process.env.VERCEL ? ' On Vercel: Settings → Environment Variables, for this environment.' : ''),
    );
  }
  if (phase === PHASE_PRODUCTION_BUILD && LOCAL_HOSTS.has(url.hostname)) {
    throw new Error(
      `SOCRATE_APP_URL is ${raw} in a production build. Set it to ${PRODUCTION_APP_URL} where this is built (on Vercel: Settings → Environment Variables), then build again.`,
    );
  }
  return raw;
}

export default function config(phase: string): NextConfig {
  const appUrl = resolveAppUrl(phase);
  // Missing facts the site states (a public plan without a price, …) fail
  // a production build; in development they're only a warning.
  if (phase === PHASE_DEVELOPMENT_SERVER || phase === PHASE_PRODUCTION_BUILD) {
    checkSiteConfig(phase === PHASE_PRODUCTION_BUILD);
  }
  return { ...nextConfig, env: { SOCRATE_APP_URL: appUrl } };
}
