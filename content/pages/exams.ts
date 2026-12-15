import type { SeoPage } from "@/lib/seo-pages";

/** /exams — lists the published exam pages, generated from content/pages. */
const page: SeoPage = {
  slug: "exams",
  kind: "exam-hub",
  status: "published",
  label: "All exam guides",
  title: "Revise for Exams from Your Own PDFs",
  description:
    "Exam revision guides for college students in India: how each exam works, what to revise from, and a 7-day plan using your own notes and PDFs in Socrate.",
  h1: "Revise for your exams from your own PDFs",
  intro:
    "These guides show how to revise for specific exams with Socrate (socrate.in), a study platform for college students, using the notes and PDFs you were taught from. Each one explains how that exam is set, what students usually revise from, and a 7-day plan.",
  sections: [
    {
      heading: "How these guides work",
      body: [
        "Every guide starts from what the exam actually tests and points you to the exam body's or university's own website for anything that changes from year to year, such as dates, syllabus revisions and marking. We link those pages and note the date we last checked them.",
        "The revision method is the same idea in each guide, shaped to the exam: upload your material, make sure you understand it with explanations that cite the page, then practise until you can answer without looking. Socrate isn't affiliated with any university or exam body, and it doesn't come with question banks or past papers of its own — it works from what you upload.",
      ],
    },
  ],
  lastReviewed: "2026-12-15",
  related: [],
};

export default page;
