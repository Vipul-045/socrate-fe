import Link from "next/link";

import type { Crumb } from "@/lib/seo";
import { cn } from "@/lib/utils";

/**
 * The visible breadcrumb trail. Pass the same `trail` the page hands to its
 * BreadcrumbList JSON-LD (lib/seo.ts → breadcrumbs), so what readers see
 * and what search engines read can't drift apart. Home comes first; the
 * current page comes last and isn't a link.
 *
 * Set in the eyebrow's type, and used in its place, so a page doesn't
 * print "Pricing" twice above its headline.
 */
export function Breadcrumbs({
  trail,
  className,
}: {
  trail: readonly Crumb[];
  className?: string;
}) {
  const crumbs = [{ name: "Home", path: "/" }, ...trail];

  return (
    <nav aria-label="Breadcrumb" className={cn("min-w-0", className)}>
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[11px] font-medium uppercase leading-[1.4] tracking-[0.14em] text-ink-soft">
        {crumbs.map((crumb, i) => {
          const current = i === crumbs.length - 1;
          return (
            <li key={`${i}-${crumb.path}`} className="flex min-w-0 items-center gap-x-2">
              {i > 0 ? (
                <span aria-hidden className="text-ink-muted">
                  /
                </span>
              ) : null}
              {current ? (
                <span aria-current="page" className="truncate text-ink-muted">
                  {crumb.name}
                </span>
              ) : (
                <Link
                  href={crumb.path}
                  className="-my-3 whitespace-nowrap py-3 transition-colors duration-200 hover:text-ink"
                >
                  {crumb.name}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
