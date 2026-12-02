import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { SiteShell } from "@/components/site/site-shell";
import { CtaBand } from "@/components/site/cta-band";
import { Container, PageHeader, Section } from "@/components/site/primitives";
import { EXAM_PAGES } from "@/lib/exam-pages";
import { pageMetadata } from "@/lib/seo";

/* Lists the exam pages that exist. While every exam page is noindex (their
   exam-specific facts are still to come), so is this index. */
const INDEXABLE = EXAM_PAGES.some((page) => page.index);

export const metadata = pageMetadata({
  title: "Revise for Exams from Your Own PDFs",
  description:
    "How to revise for specific exams from your own notes and PDFs with Socrate: upload your material, practise module by module and revise from notes.",
  path: "/exams",
  index: INDEXABLE,
});

export default function ExamsPage() {
  return (
    <SiteShell>
      <Section>
        <Container>
          <PageHeader
            eyebrow="Exams"
            title="Revise for your exams from your own PDFs"
            lede="Guides to revising for specific exams with Socrate, from the notes and PDFs you were taught from."
          />
          <ul className="border-t border-line-strong">
            {EXAM_PAGES.map((page) => (
              <li key={page.slug} className="border-b border-line-strong">
                <Link
                  href={`/exams/${page.slug}`}
                  className="group flex items-center justify-between gap-6 py-6 text-ink"
                >
                  <span>
                    <span className="block text-title">{page.label}</span>
                    <span className="mt-1.5 block text-small text-ink-soft">{page.description}</span>
                  </span>
                  <ArrowRight
                    className="h-4 w-4 shrink-0 text-ink-muted transition-transform duration-200 ease-calm group-hover:translate-x-1"
                    aria-hidden
                  />
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      </Section>
      <CtaBand />
    </SiteShell>
  );
}
