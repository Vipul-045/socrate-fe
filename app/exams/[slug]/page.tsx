import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { SiteShell } from "@/components/site/site-shell";
import { LandingPage } from "@/components/site/landing-page";
import { EXAM_PAGES, getExamPage } from "@/lib/exam-pages";
import { getPublicPlans } from "@/lib/plans";
import { pageMetadata } from "@/lib/seo";
import { SITE } from "@/site.config";

/* /exams/<slug>: revising for one exam from your own PDFs. Only the exams
   in lib/exam-pages.ts exist; any other slug is a real 404. */

type Params = Promise<{ slug: string }>;

export const dynamicParams = false;
export const revalidate = 3600;

export function generateStaticParams() {
  return EXAM_PAGES.map((page) => ({ slug: page.slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const page = getExamPage((await params).slug);
  if (!page) return {};
  return pageMetadata({
    title: { absolute: page.title },
    description: page.description,
    path: `/exams/${page.slug}`,
    index: page.index,
  });
}

export default async function ExamPage({ params }: { params: Params }) {
  const page = getExamPage((await params).slug);
  if (!page) notFound();
  const { plans } = await getPublicPlans();
  const path = `/exams/${page.slug}`;

  return (
    <SiteShell>
      <LandingPage
        plans={plans}
        view={{
          path,
          campaign: `exam-${page.slug}`,
          eyebrow: "Exams",
          trail: [
            { name: "Exams", path: "/exams" },
            { name: page.label, path },
          ],
          title: page.title,
          description: page.description,
          h1: page.h1,
          answer: page.answer,
          intro: page.intro,
          steps: page.steps,
          canDo: page.canDo,
          plan: page.plan,
          // Verified exam facts, once the owner adds them, lead the extra sections.
          sections: [
            ...(page.examFacts
              ? [{ heading: page.examFacts.heading, paragraphs: page.examFacts.points }]
              : []),
            ...page.sections,
          ],
          goodToKnow: page.goodToKnow,
          faqs: page.faqs,
          related: [
            ...EXAM_PAGES.filter((other) => other.slug !== page.slug).map((other) => ({
              label: other.label,
              href: `/exams/${other.slug}`,
            })),
            { label: "PDF to quiz", href: "/pdf-to-quiz" },
            { label: "Notes from PDF", href: "/notes-from-pdf" },
            { label: "Plans and pricing", href: "/pricing" },
          ],
          lastReviewed: SITE.lastReviewed,
        }}
      />
    </SiteShell>
  );
}
