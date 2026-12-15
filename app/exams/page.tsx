import { SiteShell } from "@/components/site/site-shell";
import { SeoPageView } from "@/components/site/seo-page-view";
import { pageMetadata } from "@/lib/seo";
import { examHubIndexable, getExamHub, publishedSeoPages } from "@/lib/seo-pages";

/* /exams lists the published exam pages, straight from content/pages — no
   hand-kept list. With none published it is noindex, like a draft. */

const hub = getExamHub();

export const metadata = pageMetadata({
  title: hub.title,
  description: hub.description,
  path: "/exams",
  index: examHubIndexable(),
  image: { url: "/exams/opengraph-image", alt: `${hub.h1} — Socrate (socrate.in) exam guides` },
});

export default function ExamsPage() {
  const listing = publishedSeoPages("exam");
  return (
    <SiteShell>
      <SeoPageView
        page={hub}
        eyebrow="Exams"
        trail={[{ name: "Exams", path: "/exams" }]}
        listing={listing}
        related={[
          { label: "All Socrate features", href: "/features" },
          { label: "Make a quiz from a PDF", href: "/pdf-to-quiz" },
          { label: "Plans and pricing", href: "/pricing" },
        ]}
      />
    </SiteShell>
  );
}

