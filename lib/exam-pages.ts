/**
 * /exams/[slug]: how to revise for a specific exam from your own PDFs with
 * Socrate. Rendered by components/site/landing-page.tsx like the study-tool
 * pages.
 *
 * No syllabus details, dates, marking schemes or past-paper claims are made
 * here: `examFacts` holds them once the owner supplies them, and renders
 * nothing while it's null. Until then the pages are general method, so
 * they're noindex (see `index`).
 */

import type { FaqItem } from "@/lib/content";
import type { Section, Step } from "@/lib/landing-pages";

export type ExamPage = {
  slug: string;
  /** Footer and index label. */
  label: string;
  title: string;
  description: string;
  h1: string;
  answer: string;
  intro: string[];
  steps: Step[];
  canDo: Step[];
  /** The one-week plan. */
  plan: { day: string; body: string }[];
  sections: Section[];
  goodToKnow: string[];
  faqs: FaqItem[];
  /** TODO(owner): verified facts about the exam (structure, dates, marking), with sources. Not rendered while null. */
  examFacts: { heading: string; points: string[]; source: { label: string; url: string } } | null;
  index: boolean;
};

const ONE_WEEK_STEPS: Step[] = [
  { title: "Upload the material you're examined on", body: "Your syllabus, the lecture notes for each module and any chapters you were assigned, each as its own PDF. Socrate reads every page." },
  { title: "Check what you don't understand", body: "Ask about anything unclear. Answers come from your PDFs and cite the page and section they used." },
  { title: "Practise module by module", body: "Generate quiz questions for one module at a time, then a timed practice exam from the sections the paper covers." },
  { title: "Revise from notes", body: "Make structured notes for each module, edit them, and download them as a PDF for the last days before the exam." },
];

export const EXAM_PAGES: ExamPage[] = [
  {
    slug: "mumbai-university-semester-exams",
    label: "Mumbai University semester exams",
    title: "Revise for Mumbai University Semester Exams — Socrate",
    description:
      "Revise for Mumbai University semester exams from your own notes: upload your module PDFs to Socrate, practise module by module and revise from notes.",
    h1: "Revise for Mumbai University semester exams from your own PDFs",
    answer:
      "Socrate helps you revise for Mumbai University semester exams from the notes and PDFs you were taught from: ask questions with page citations, practise each module, and revise from notes.",
    intro: [
      "Semester exams test the modules you were taught, from the material your college used. The fastest revision usually works from that material directly — your lecture notes, the prescribed chapters, the handouts — rather than a generic summary of the subject.",
      "Socrate is a study platform built for that. Upload each module as a PDF, ask about what didn't make sense in class, and practise until you can answer without looking.",
    ],
    steps: ONE_WEEK_STEPS,
    canDo: [
      { title: "Work module by module", body: "One PDF per module keeps questions, flashcards and notes focused, and shows you which modules are solid." },
      { title: "Practise writing answers", body: "Free-response questions make you produce an answer in your own words rather than recognise one." },
      { title: "Revise from one place", body: "Explanations, practice and notes all come from the same PDFs, so they line up with what you were taught." },
    ],
    plan: [
      { day: "Day 1", body: "Upload the syllabus and one PDF per module. Make notes for each module to see what each one covers." },
      { day: "Days 2–4", body: "Two modules a day: read the notes, ask about anything unclear, then take a quiz and go back to the pages behind the questions you missed." },
      { day: "Day 5", body: "Make flashcard decks for definitions and key terms in every module, and review them in short sessions." },
      { day: "Day 6", body: "Take a timed practice exam across all modules. Spend the rest of the day on the weakest ones." },
      { day: "Day 7", body: "Revise from your downloaded notes and the flashcards you keep missing. Stop early and sleep." },
    ],
    sections: [
      {
        heading: "Make the syllabus the map",
        paragraphs: [
          "Upload your syllabus alongside your notes and use it to decide what to practise. If a topic is on the syllabus but not in your notes, that's a gap to fill before the exam, not after.",
        ],
      },
    ],
    goodToKnow: [
      "Socrate works from the PDFs you upload; it doesn't come with Mumbai University syllabi, past papers or answer keys.",
    ],
    faqs: [
      { q: "Does Socrate have Mumbai University past papers?", a: "No. Socrate works from the PDFs you upload. If you have past papers as PDFs, upload them and ask about the questions in them." },
      { q: "Can I practise one module at a time?", a: "Yes. Upload each module as its own PDF and make quizzes, flashcards and notes from it separately." },
      { q: "Can I practise writing longer answers?", a: "Yes. Choose free-response questions, which ask you to write the answer in your own words." },
    ],
    examFacts: null, // TODO(owner): verified exam structure, dates or marking, with a source link.
    index: false,
  },
  {
    slug: "gate-revision-from-pdfs",
    label: "GATE revision from PDFs",
    title: "GATE Revision from Your Own PDFs — Socrate",
    description:
      "Revise for GATE from your own notes and textbook PDFs: Socrate explains with page citations, writes practice questions by subject and builds revision notes.",
    h1: "GATE revision from your own PDFs",
    answer:
      "Socrate helps you revise for GATE from your own notes and textbook PDFs: ask questions with page citations, practise each subject, and revise from structured notes.",
    intro: [
      "GATE preparation usually means returning to subjects you studied semesters ago, from the notes and textbooks you already have. Socrate is a study platform for working through that material again: upload it, ask about what you've forgotten, and practise until it's back.",
      "Socrate doesn't come with GATE question banks or a syllabus of its own. It works from what you upload, so the questions and notes follow the books you're revising from.",
    ],
    steps: ONE_WEEK_STEPS,
    canDo: [
      { title: "One subject per upload", body: "Keep each subject or textbook chapter in its own PDF, so quizzes and notes stay focused and you can see which subjects need work." },
      { title: "Relearn, then test", body: "Ask Socrate to explain a concept from your notes, then test yourself on it straight away." },
      { title: "Timed practice", body: "Take timed practice exams across the sections you choose, and review every answer with the section it came from." },
    ],
    plan: [
      { day: "Day 1", body: "Upload your notes for the subjects you're revising this week, one PDF each, and make notes to see what each covers." },
      { day: "Days 2–4", body: "One or two subjects a day: ask about anything you've forgotten, quiz yourself, and go back to the pages behind wrong answers." },
      { day: "Day 5", body: "Make flashcards for formulas, definitions and results you need to recall quickly." },
      { day: "Day 6", body: "A timed practice exam across the week's subjects; spend the rest of the day on the weakest." },
      { day: "Day 7", body: "Revise from your notes and the flashcards you keep missing, then plan next week's subjects." },
    ],
    sections: [
      {
        heading: "Check every answer against the book",
        paragraphs: [
          "Every explanation cites the page and section of your PDF it used. When an answer doesn't match how your textbook sets the idea out, the textbook wins — open the cited page and read it there.",
        ],
      },
    ],
    goodToKnow: [
      "Socrate doesn't include GATE syllabi, past papers or question banks; it works from the PDFs you upload.",
    ],
    faqs: [
      { q: "Does Socrate have GATE question banks?", a: "No. Socrate writes practice questions from the PDFs you upload, so they follow your own notes and textbooks." },
      { q: "Can I practise one subject at a time?", a: "Yes. Upload each subject as its own PDF and make quizzes, flashcards and notes from it separately." },
      { q: "Can I take timed practice exams?", a: "Yes. Choose the sections to cover and Socrate builds a timed practice exam from them, scores it and shows you every answer." },
    ],
    examFacts: null, // TODO(owner): verified exam structure, dates or marking, with a source link.
    index: false,
  },
];

export function getExamPage(slug: string): ExamPage | undefined {
  return EXAM_PAGES.find((page) => page.slug === slug);
}
