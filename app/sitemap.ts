import type { MetadataRoute } from "next";

import { siteRoutes } from "@/lib/routes";
import { absoluteUrl } from "@/lib/seo";

/**
 * Indexable pages only, from the route registry (lib/routes.ts) — /login,
 * /checkout and noindex pages stay out. `lastModified` is set only where
 * there's a real date; a build timestamp on every URL teaches search
 * engines to ignore the field.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  return siteRoutes()
    .filter((route) => route.index)
    .map((route) => ({
      url: absoluteUrl(route.path),
      ...(route.lastModified && { lastModified: route.lastModified }),
    }));
}
