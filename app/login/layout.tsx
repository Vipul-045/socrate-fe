import type { Metadata } from "next";

import { NO_INDEX, SITE_DISPLAY_NAME, TITLE_TEMPLATE } from "@/lib/seo";

/** page.tsx is a client component and can't export metadata, so it lives here. */
export const metadata: Metadata = {
  title: { absolute: TITLE_TEMPLATE.replace("%s", "Sign in") },
  openGraph: { siteName: SITE_DISPLAY_NAME },
  description: "Sign in to Socrate, or create a free account with Google or your email.",
  robots: NO_INDEX,
};

export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return children;
}
