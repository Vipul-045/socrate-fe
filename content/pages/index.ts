/**
 * Every exam and comparison page, in the order the hub and footer list them.
 * Add a page: create content/pages/<slug>.ts with status "draft" (see the
 * new-seo-page skill in .claude/skills/) and register it here.
 */

import type { SeoPage } from "@/lib/seo-pages";
import { withUploadFacts } from "@/lib/uploads";

import exams from "./exams";
import gateRevisionFromPdfs from "./gate-revision-from-pdfs";
import gateCseRevision from "./gate-cse-revision";
import gateEceRevision from "./gate-ece-revision";
import vtuSemesterExams from "./vtu-semester-exams";
import aktuSemesterExams from "./aktu-semester-exams";
import mumbaiUniversitySemesterExams from "./mumbai-university-semester-exams";
import socrateVsStudyfetch from "./socrate-vs-studyfetch";

export const SEO_PAGES: SeoPage[] = withUploadFacts<SeoPage[]>([
  exams,
  gateRevisionFromPdfs,
  gateCseRevision,
  gateEceRevision,
  vtuSemesterExams,
  aktuSemesterExams,
  mumbaiUniversitySemesterExams,
  socrateVsStudyfetch,
]);
