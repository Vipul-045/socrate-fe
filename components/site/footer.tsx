import Link from "next/link";

import { Container, MonoLabel, Rule } from "@/components/site/primitives";
import { FOOTER_LINKS } from "@/lib/content";
import { LANDING_PAGES } from "@/lib/landing-pages";
import { examHubIndexable, publishedSeoPages, seoPagePath } from "@/lib/seo-pages";
import { SITE, SOCIAL_LABELS } from "@/site.config";

/* Generated from the content: only published pages are listed, so a draft
   exam or comparison page is never linked from here. */
const examLinks = publishedSeoPages("exam").map((page) => ({ label: page.label, href: seoPagePath(page) }));

const COLUMNS = [
  {
    title: "Study tools",
    links: [
      ...LANDING_PAGES.filter((page) => page.index).map((page) => ({ label: page.label, href: `/${page.slug}` })),
      ...publishedSeoPages("comparison").map((page) => ({ label: page.label, href: seoPagePath(page) })),
    ],
  },
  ...(examLinks.length > 0
    ? [
        {
          title: "Exams",
          links: [...examLinks, ...(examHubIndexable() ? [{ label: "All exam guides", href: "/exams" }] : [])],
        },
      ]
    : []),
  { title: "Socrate", links: [...FOOTER_LINKS] },
];

const linkClass =
  "flex min-h-11 items-center text-small text-ink-soft transition-colors duration-200 hover:text-ink lg:min-h-0 lg:py-1.5";

/** Small monochrome marks, inline so no icon library is pulled in for them. */
const SOCIAL_ICONS: Record<keyof typeof SITE.social, React.ReactNode> = {
  linkedin: <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.75h4v11H3v-11Zm6.5 0h3.8v1.5h.05c.53-1 1.83-2.05 3.77-2.05 4.03 0 4.78 2.65 4.78 6.1v5.45h-4v-4.83c0-1.15-.02-2.63-1.6-2.63-1.6 0-1.85 1.25-1.85 2.55v4.91h-4v-11Z" />,
  x: <path d="M17.75 3h3.07l-6.7 7.66L22 21h-6.17l-4.83-6.32L5.47 21H2.4l7.17-8.2L2 3h6.33l4.37 5.77L17.75 3Zm-1.08 16.2h1.7L7.4 4.73H5.58L16.67 19.2Z" />,
  instagram: <path d="M12 7.3a4.7 4.7 0 1 0 0 9.4 4.7 4.7 0 0 0 0-9.4Zm0 7.75a3.05 3.05 0 1 1 0-6.1 3.05 3.05 0 0 1 0 6.1ZM17.98 7.1a1.1 1.1 0 1 1-2.2 0 1.1 1.1 0 0 1 2.2 0ZM12 3.6c2.73 0 3.06.01 4.14.06 2.77.13 4.06 1.44 4.2 4.2.05 1.08.06 1.4.06 4.14s-.01 3.06-.06 4.14c-.14 2.76-1.43 4.07-4.2 4.2-1.08.05-1.4.06-4.14.06s-3.06-.01-4.14-.06c-2.78-.13-4.07-1.45-4.2-4.2C3.61 15.06 3.6 14.74 3.6 12s.01-3.06.06-4.14c.13-2.77 1.43-4.07 4.2-4.2C8.94 3.61 9.27 3.6 12 3.6Z" />,
  youtube: <path d="M21.6 7.2a2.5 2.5 0 0 0-1.77-1.77C18.27 5 12 5 12 5s-6.27 0-7.83.43A2.5 2.5 0 0 0 2.4 7.2 26 26 0 0 0 2 12a26 26 0 0 0 .4 4.8 2.5 2.5 0 0 0 1.77 1.77C5.73 19 12 19 12 19s6.27 0 7.83-.43a2.5 2.5 0 0 0 1.77-1.77A26 26 0 0 0 22 12a26 26 0 0 0-.4-4.8ZM10 15V9l5.2 3L10 15Z" />,
  producthunt: <path d="M13.6 8.4H10.2v3.6h3.4a1.8 1.8 0 1 0 0-3.6ZM12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm1.6 12.4H10.2V18H7.8V6h5.8a4.2 4.2 0 1 1 0 8.4Z" />,
};

/** Profiles that are set in site.config.ts. With none set, nothing renders. */
function SocialLinks() {
  const profiles = (Object.keys(SITE.social) as (keyof typeof SITE.social)[]).flatMap((key) => {
    const url = SITE.social[key];
    return url ? [{ key, url }] : [];
  });
  if (profiles.length === 0) return null;

  return (
    <ul className="flex gap-1" aria-label="Socrate elsewhere">
      {profiles.map(({ key, url }) => (
        <li key={key}>
          <a
            href={url}
            target="_blank"
            rel="me noopener noreferrer"
            aria-label={`Socrate on ${SOCIAL_LABELS[key]}`}
            className="flex h-11 w-11 items-center justify-center rounded-lg text-ink-soft transition-colors hover:bg-surface hover:text-ink"
          >
            <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="currentColor" aria-hidden>
              {SOCIAL_ICONS[key]}
            </svg>
          </a>
        </li>
      ))}
    </ul>
  );
}

export function Footer() {
  return (
    <footer className="border-t border-line bg-paper">
      <Container className="pb-[max(clamp(2.5rem,5vw,3.5rem),env(safe-area-inset-bottom))] pt-[clamp(2.5rem,5vw,3.5rem)]">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-10">
          <div className="flex flex-col gap-4 lg:col-span-4">
            <Link
              href="/"
              className="-my-2.5 inline-block self-start py-2.5 text-[1.0625rem] font-semibold tracking-[-0.02em] text-ink lg:my-0 lg:py-1"
            >
              Socrate
            </Link>
            <p className="max-w-[38ch] text-small text-pretty text-ink-soft">{SITE.brandLine}</p>
            <SocialLinks />
          </div>

          <nav aria-label="Footer" className="grid gap-8 sm:grid-cols-3 lg:col-span-8">
            {COLUMNS.map((column) => (
              <div key={column.title}>
                <MonoLabel as="p" className="mb-2 lg:mb-3">
                  {column.title}
                </MonoLabel>
                <ul>
                  {column.links.map((link) => (
                    <li key={link.href}>
                      <Link href={link.href} className={linkClass}>
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <Rule className="mt-[clamp(1.75rem,3.5vw,2.5rem)] border-[#eae6de]" />

        <p className="mt-5 text-xs tracking-[0.01em] text-ink-muted">
          © {new Date().getFullYear()} Socrate (socrate.in). All rights reserved.
        </p>
      </Container>
    </footer>
  );
}
