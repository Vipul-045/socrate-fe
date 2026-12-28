/**
 * The study-tool and comparison pages (/pdf-to-quiz, /socrate-vs-knowt, …),
 * rendered by components/site/landing-page.tsx. Content only — the template
 * adds the plan facts (free allowance, prices) from lib/plans.ts, and fills
 * the upload tokens ({uploads}, {upload types}, …) from lib/uploads.ts, so
 * neither is ever typed here.
 *
 * Every product claim matches /features and the product demo. Competitor
 * claims are taken from the competitor's own pages, linked in `sources`
 * and dated by `lastChecked`; a claim that couldn't be checked there isn't
 * made.
 */

import type { FaqItem } from "@/lib/content";

export type Step = { title: string; body: string };
export type Source = { label: string; url: string };

export type ComparisonRow = {
  label: string;
  socrate: string;
  them: string;
  /** Where the competitor's cell comes from. */
  source: Source;
};

export type Comparison = {
  competitor: string;
  /** The competitor's name in the comparison table, when it differs from `competitor`. */
  columnLabel?: string;
  lastChecked: string;
  rows: ComparisonRow[];
  /** "When Knowt is the better choice". */
  theyFit: { heading: string; points: string[] };
  /** "When Socrate is the better choice". */
  weFit: { heading: string; points: string[] };
};

export type Section = {
  heading: string;
  paragraphs: string[];
  /** Links listed under the paragraphs. */
  links?: { label: string; href: string }[];
  /** Fill `links` with the published exam pages (lib/seo-pages.ts), so a draft is never linked. */
  examLinks?: boolean;
};

export type LandingPage = {
  slug: string;
  kind: "tool" | "comparison";
  /** Footer and related-link label. */
  label: string;
  /** The <title> before the " — Socrate (socrate.in)" suffix, ≤ 37 characters. */
  title: string;
  /** Meta description, 120–160 characters. */
  description: string;
  h1: string;
  /** First sentence answers the search directly, names Socrate, < 30 words. */
  answer: string;
  intro: string[];
  steps: Step[];
  canDo: Step[];
  sections?: Section[];
  comparison?: Comparison;
  /** Honest limits beyond the shared ones the template adds. */
  goodToKnow: string[];
  faqs: FaqItem[];
  related: string[];
  /** false: noindex, out of the sitemap. */
  index: boolean;
  /** ISO date this page's content was last reviewed: shown on the page, and its sitemap lastmod. */
  lastReviewed: string;
};

/**
 * Placeholders for Socrate's own cells in a comparison table: the template
 * fills them from the live plans, so no price is typed here.
 */
export const FREE_ALLOWANCE = "{free allowance}";
export const PLAN_PRICES = "{plan prices}";

const KNOWT_CHECKED = "2026-12-02";
const NOTEBOOK_CHECKED = "2026-12-28";

export const LANDING_PAGES: LandingPage[] = [
  {
    slug: "pdf-to-quiz",
    kind: "tool",
    label: "PDF to quiz",
    title: "PDF to Quiz Generator for Students",
    description:
      "Turn any PDF into a quiz. Socrate writes multiple-choice and exam-style questions from your notes, and every review points back to the section it used.",
    h1: "PDF to quiz generator for students",
    answer:
      "Upload a PDF and Socrate writes multiple-choice and exam-style questions from it; when you review your answers, each explanation points back to the section of your PDF it came from.",
    intro: [
      "Most quiz generators test you on whatever their question bank happens to contain. Socrate only uses the document you give it — your lecture slides, the chapter your professor assigned, the notes you typed up after class — so the questions are about your course, in your course's words.",
      "That matters more than it sounds. If an exam asks about the four stages of cellular respiration the way your textbook describes them, practising with questions written from that textbook is closer to the real thing than practising with someone else's summary of the topic.",
    ],
    steps: [
      { title: "Upload the PDF", body: "Drop in a chapter, a set of lecture slides exported to PDF, or your own notes. Socrate reads every page and keeps track of where each passage sits." },
      { title: "Choose what to be quizzed on", body: "Name the topic you want to practise, then pick question types — multiple choice, multiple select, true or false, fill in the blank or free response — and a difficulty: easy, medium or hard." },
      { title: "Answer from memory", body: "Work through the questions without looking at the PDF. Retrieving an answer is what makes it stick; recognising it on the page is not the same skill." },
      { title: "Review what you missed", body: "Each question shows whether you were right and why, with the explanation tied to the section it came from, so you know exactly which pages to go back to." },
    ],
    canDo: [
      { title: "Quick checks after a lecture", body: "A handful of multiple-choice questions on the slides you just sat through tells you, while it's fresh, which parts didn't land." },
      { title: "Exam-style practice", body: "When a test is close, switch to harder questions and free-response answers that make you explain an idea rather than spot it in a list." },
      { title: "Timed practice exams", body: "Pick the sections of your PDF an exam will cover and Socrate builds a timed practice exam from them, then scores it and walks you through every answer." },
      { title: "Find weak topics early", body: "The questions you get wrong are a map of what to study next. Going back to the cited section is faster than re-reading the whole chapter." },
    ],
    sections: [
      {
        heading: "Why quizzing beats re-reading",
        paragraphs: [
          "Re-reading a chapter makes it feel familiar, and familiarity is easy to mistake for knowing it. Answering a question forces you to pull the idea out of memory, which is the thing an exam actually asks you to do — and it shows you what you can't yet recall while there's still time to fix it.",
          "That's why Socrate puts the quiz right next to the document. You read a section, test yourself on it, and go back to the exact pages you missed. Our essay on why re-reading your notes doesn't work goes through the research behind it.",
        ],
      },
      {
        heading: "Getting good questions out of a PDF",
        paragraphs: [
          "Questions can only be as good as the material behind them. One topic per upload — a single chapter or a week's lecture — keeps quizzes focused. A focused upload also makes it easier to see which topics your wrong answers come from.",
          "Mix the question types. Multiple choice is quick for checking definitions; fill in the blank and free response are closer to how most university exams are marked, because you have to produce the answer yourself.",
        ],
      },
    ],
    goodToKnow: [
      "Questions come only from what's in your PDF. If a topic isn't covered in the document, Socrate won't invent questions about it.",
      "Practice exams are built from the sections you select, so check the selection covers your syllabus before you start the timer.",
    ],
    faqs: [
      { q: "What kinds of PDF can I make a quiz from?", a: "Textbook chapters, lecture slides exported to PDF, papers and your own notes. Socrate reads {uploads}, and one chapter or lecture per upload keeps the questions focused." },
      { q: "What kinds of questions does it write?", a: "Multiple choice, multiple select, true or false, fill in the blank and free response, at easy, medium or hard difficulty." },
      { q: "How do I know the answers are right?", a: "Every question is drawn from your document, and the review explains each answer with reference to the section it came from, so you can check it against the original." },
      { q: "Can I take a timed practice exam?", a: "Yes. Choose the sections of your PDF an exam will cover, and Socrate builds a timed practice exam from them, scores it and shows you every answer." },
    ],
    related: ["pdf-to-flashcards", "notes-from-pdf", "chat-with-pdf"],
    index: true,
    lastReviewed: "2026-12-28",
  },
  {
    slug: "pdf-to-flashcards",
    kind: "tool",
    label: "PDF to flashcards",
    title: "Make Flashcards from a PDF",
    description:
      "Make flashcards from a PDF in seconds. Socrate turns the key terms, definitions and concepts in your notes into a deck you can review before the exam.",
    h1: "Make flashcards from a PDF",
    answer:
      "Socrate turns the key terms, definitions and concepts in your PDF into flashcards you can review, one idea per card, in your course's own wording.",
    intro: [
      "Writing flashcards by hand is useful, but it often takes longer than reviewing them. For a 40-page chapter, the hour spent copying definitions onto cards is an hour not spent practising recall. Socrate does the copying so your time goes into the part that works.",
      "Because the cards come from the PDF you uploaded, the terms and definitions match what your lecturer and textbook use — not a generic deck written for a different syllabus.",
    ],
    steps: [
      { title: "Upload your PDF", body: "A textbook chapter, lecture slides exported to PDF, or your own notes as a {upload type} file. Socrate reads every page." },
      { title: "Create a flashcard deck", body: "Choose Create flashcards on the document. Socrate picks out the key terms, definitions and concepts and puts one idea on each card." },
      { title: "Review the deck", body: "Go through the cards one at a time. Say the answer out loud before you flip the card — that small act of recall is what makes it stick." },
      { title: "Come back to the hard ones", body: "Make a new deck when you move on to the next chapter, and return to the cards you missed in short, frequent sessions rather than one long one." },
    ],
    canDo: [
      { title: "Vocabulary and definitions", body: "Subjects with a lot of terminology — biology, law, economics, a new language — are where flashcards earn their keep." },
      { title: "Formulas and key facts", body: "Turn the facts you need to recall instantly into cards, and review them in the ten minutes before a lecture or on the commute." },
      { title: "Last-minute review", body: "The night before an exam, a deck built from the exact chapters on the paper is a faster way through the material than your highlighted notes." },
      { title: "Pair them with quizzes", body: "Flashcards are good for single facts; a quiz on the same PDF checks whether you can use them. Socrate makes both from one upload." },
    ],
    sections: [
      {
        heading: "Why flashcards work, and when they don't",
        paragraphs: [
          "A flashcard is a tiny test: you see a prompt and have to produce the answer. That's retrieval practice, and it's one of the most reliable ways to remember things. Spreading reviews out over days works better than cramming them into one evening.",
          "Flashcards are weaker for ideas that only make sense in context — a derivation, an argument, a process with many linked steps. For those, ask Socrate to explain the section, then test yourself with free-response questions or make notes that show how the steps connect.",
        ],
      },
      {
        heading: "Getting a better deck",
        paragraphs: [
          "Make one deck per chapter or lecture rather than one deck for the whole course. Smaller decks are easier to finish, and you can see which topics are solid and which aren't.",
          "If a card's wording doesn't make sense, open the PDF at that topic and ask Socrate to explain it. A card you understand is much easier to remember than one you've memorised as a string of words.",
        ],
      },
    ],
    goodToKnow: [
      "Cards are made from your PDF, so a deck is only as complete as the document behind it.",
      "Socrate doesn't import decks from other flashcard apps.",
    ],
    faqs: [
      { q: "How does Socrate decide what goes on a card?", a: "It picks out the key terms, definitions and concepts in your PDF and puts one idea on each card, using the wording from your document." },
      { q: "Can I make flashcards from lecture slides?", a: "Yes. Export the slides to PDF and upload them, one lecture per upload, and make a deck from each." },
      { q: "Are flashcards better than quizzes?", a: "They do different jobs. Flashcards are quick for single facts and definitions; quizzes check whether you can apply them. Socrate makes both from the same PDF." },
      { q: "Can I make more than one deck from a PDF?", a: "Yes. Make a new deck whenever you move on to another chapter or topic, and keep each deck small enough to finish in one sitting." },
    ],
    related: ["pdf-to-quiz", "notes-from-pdf", "chat-with-pdf"],
    index: true,
    lastReviewed: "2026-12-28",
  },
  {
    slug: "notes-from-pdf",
    kind: "tool",
    label: "Notes from PDF",
    title: "Make Study Notes from a PDF",
    description:
      "Make study notes from any PDF. Socrate reads every page and builds revision notes — key concepts, definitions, summaries — you can download as a PDF.",
    h1: "Make study notes from a PDF",
    answer:
      "Socrate reads every page of your PDF and builds structured revision notes you can edit and download as a formatted PDF.",
    intro: [
      "Turning a long chapter into notes can take an evening. Socrate gives you a structured starting point in a minute — key concepts, definitions and summaries laid out as a clean outline — so your time goes into understanding the material rather than copying it out.",
      "The notes come from your document, not from the internet, so they follow the order and the terms your course uses. You can edit them, add what your lecturer stressed in class, and download them when you're done.",
    ],
    steps: [
      { title: "Upload the PDF", body: "A textbook chapter, lecture slides, a paper or a past handout. Socrate reads every page." },
      { title: "Choose Make notes", body: "Socrate builds an outline of the document: headings for each topic, the key points under each, and the definitions you'll need." },
      { title: "Edit them", body: "Notes open in an editor. Rewrite a point in your own words, add an example from the lecture, or cut what your exam won't cover." },
      { title: "Download and revise", body: "Download the notes as a formatted PDF to revise offline, print before the exam, or share with your study group." },
    ],
    canDo: [
      { title: "A revision sheet per topic", body: "One set of notes per chapter gives you a stack of short revision sheets that map onto your syllabus." },
      { title: "Catch up on a missed lecture", body: "Upload the slides and get the outline of what was covered, then ask Socrate about anything the slides skip over." },
      { title: "Preview before you read", body: "Make notes for a chapter before reading it to see the shape of the topic, then read with that structure in mind." },
      { title: "Summarise a long paper", body: "Get the main argument, methods and findings of a paper in outline before a seminar." },
    ],
    sections: [
      {
        heading: "Notes are a starting point, not the finish line",
        paragraphs: [
          "Reading a good set of notes feels like studying, but recognising a summary isn't the same as being able to recall it. The notes are most useful as a map: they show you what's in the chapter and how it fits together, so you know what to practise.",
          "After making notes, quiz yourself on the same PDF. Questions you get wrong point to the parts of the notes worth rewriting in your own words.",
        ],
      },
      {
        heading: "When to trust a summary",
        paragraphs: [
          "Any summary leaves things out. If a point in your notes looks thin, ask Socrate about it — the answer cites the page and section it came from, so you can read the original passage in seconds.",
          "Use notes alongside the source, not instead of it, for anything you'll be examined on in detail: proofs, worked examples, case facts and exact definitions.",
        ],
      },
    ],
    goodToKnow: [
      "Notes download as formatted PDFs. Markdown and DOCX export are on the way.",
      "Notes cover what's in the document you uploaded; add anything from lectures or other sources yourself.",
    ],
    faqs: [
      { q: "What do the notes include?", a: "Key concepts, definitions and summaries, laid out as an outline with a heading for each topic in your document." },
      { q: "Can I edit the notes?", a: "Yes. Notes open in an editor, so you can rewrite points, add examples and remove what you don't need before you download them." },
      { q: "What format do notes download in?", a: "Notes download as formatted PDFs. Markdown and DOCX export are on the way." },
      { q: "Can I make notes from lecture slides?", a: "Yes. Export the slides to PDF and upload them; Socrate builds notes from the text on the slides." },
    ],
    related: ["pdf-to-flashcards", "pdf-to-quiz", "chat-with-pdf"],
    index: true,
    lastReviewed: "2026-12-28",
  },
  {
    slug: "chat-with-pdf",
    kind: "tool",
    label: "Chat with PDF",
    title: "Chat with a PDF, with Page Citations",
    description:
      "Ask questions about your lecture notes PDF and get answers that cite the page and section they used. Socrate says so when your PDF doesn't cover it.",
    h1: "Chat with your lecture notes PDF, with page citations",
    answer:
      "Ask a question about your PDF and Socrate answers with the page and section it used, so you can check it.",
    intro: [
      "General-purpose AI can be fluent and wrong, and a wrong definition you memorise costs marks in an exam. Socrate answers from the document you uploaded, explains difficult passages step by step, and points to where in the PDF the answer came from.",
      "If your document doesn't contain the answer, Socrate says so rather than guessing. That's the difference between studying from your own material and studying with a chatbot that sounds confident.",
    ],
    steps: [
      { title: "Upload your lecture notes", body: "A PDF of slides, a chapter or your own notes. Socrate reads every page and keeps track of where each passage sits." },
      { title: "Ask in plain language", body: "Why does this step follow from the last one? What does this paragraph mean in simpler words? How are these two terms different? Ask the way you'd ask a tutor." },
      { title: "Check the cited page", body: "Each answer points to the page and section it drew from. Open it, read the original passage, and make sure the explanation matches." },
      { title: "Keep asking", body: "Follow up until you could explain the idea in your own words, then quiz yourself on the same section." },
    ],
    canDo: [
      { title: "Untangle a dense paragraph", body: "Ask for a step-by-step explanation of the passage you've read three times without it landing." },
      { title: "Fill the gaps in slides", body: "Lecture slides skip steps. Ask what connects two slides, and Socrate explains from what's in the document." },
      { title: "Search by meaning", body: "Find the section on a topic even when you can't remember the exact words the author used." },
      { title: "Summarise a document", body: "Get a summary of the whole PDF before you dive in, then ask about the parts that matter for your exam." },
    ],
    sections: [
      {
        heading: "Why citations matter for studying",
        paragraphs: [
          "When you study, you're going to repeat what you learn — in an exam, an assignment or a viva. An answer you can check in ten seconds is worth more than a longer one you have to trust. Page citations make every answer checkable against the source your course actually uses.",
          "Citations also keep you close to the material. Instead of a chat that drifts away from your syllabus, every answer sends you back into the document, which is where the marks are.",
        ],
      },
      {
        heading: "Asking better questions",
        paragraphs: [
          "Specific questions get specific answers. \"Explain section 6.4\" works, but \"why does the Krebs cycle stop without oxygen if it doesn't use oxygen directly?\" makes Socrate explain the reasoning, which is what you'll need to reproduce.",
          "When an answer helps, turn it into practice: ask for a few questions on the same section, or make flashcards for the terms it used.",
        ],
      },
    ],
    goodToKnow: [
      "Socrate answers from the document you uploaded. When the PDF doesn't cover something, it tells you instead of filling the gap from elsewhere.",
      "Citations point to a page and section of your PDF, so open them: a citation is there to be checked.",
    ],
    faqs: [
      { q: "Does Socrate use the internet to answer?", a: "No. It answers from the document you uploaded and cites the page and section it used. If your PDF doesn't contain the answer, it says so." },
      { q: "How accurate are the answers?", a: "Socrate answers only from your document and, in a PDF, cites the section it drew from, so you can check any claim against the source rather than taking it on trust." },
      { q: "Can I search inside a long PDF?", a: "Yes. Search works by meaning, so you can find the section on a topic even if the exact words never appear on the page." },
      { q: "Is my PDF private?", a: "Your documents are encrypted in transit and at rest, and are never used to train models. You can delete any file from your dashboard at any time." },
    ],
    related: ["pdf-to-quiz", "notes-from-pdf", "notebooklm-alternative"],
    index: true,
    lastReviewed: "2026-12-28",
  },
  {
    slug: "socrate-vs-knowt",
    kind: "comparison",
    label: "Socrate vs Knowt",
    title: "Socrate vs Knowt: PDF Study Compared",
    description:
      "Socrate vs Knowt, compared from each one's own site: file uploads, page-cited answers, flashcards, practice tests, exam hubs, apps and pricing.",
    h1: "Socrate vs Knowt: which is better for studying from PDFs?",
    answer:
      "Knowt is a flashcard-first study site with AP, SAT and ACT prep hubs; Socrate is a study platform built around your own {upload types} files, with page-cited answers from PDFs, then quizzes, flashcards and notes.",
    intro: [
      "Both make study material from your uploads, and both have a free plan. They start from different places. Knowt describes itself as a Quizlet alternative with AI study tools, and much of its site is built around flashcard sets, study modes and hubs for US exams. Socrate starts from the document you're examined on and keeps every answer tied to it.",
      "This page compares the two using only what each one says on its own site, with links to Knowt's pages and the date we last checked them. If something has changed, tell us and we'll update it.",
    ],
    steps: [
      { title: "Upload your file to Socrate", body: "A chapter, slides exported to PDF, or your notes. Socrate reads every page and keeps track of where each passage sits." },
      { title: "Ask about what you don't follow", body: "Answers come from your document and, in a PDF, cite the page and section, so you can check them." },
      { title: "Practise", body: "Make a quiz, a flashcard deck or a timed practice exam from the sections your exam covers." },
      { title: "Revise", body: "Make structured notes, edit them, and download them as a formatted PDF." },
    ],
    canDo: [
      { title: "Study your own syllabus", body: "Everything Socrate makes comes from the file you upload, so it fits your course rather than a standard exam." },
      { title: "Check every answer", body: "Explanations cite the page and section of your PDF they came from." },
      { title: "Pay in rupees", body: "Plans are priced in INR, paid through Razorpay with UPI or cards, and don't renew automatically." },
    ],
    comparison: {
      competitor: "Knowt",
      lastChecked: KNOWT_CHECKED,
      rows: [
        {
          label: "How it describes itself",
          socrate: "A study platform for college students, built around your own {upload types} files",
          them: "\"The #1 Quizlet Alternative with AI Study Tools\"",
          source: { label: "knowt.com", url: "https://knowt.com/" },
        },
        {
          label: "What you can upload",
          socrate: "{uploads}; {uploads in progress}",
          them: "\"PDFs, images, videos, ppts, and audio\", up to 30 files",
          source: { label: "knowt.com", url: "https://knowt.com/" },
        },
        {
          label: "What it makes from a PDF",
          socrate: "Cited answers, quizzes, timed practice exams, flashcards, notes",
          them: "\"notes, flashcards, podcasts, and practice tests\"",
          source: { label: "Knowt AI PDF summarizer", url: "https://knowt.com/ai-pdf-summarizer" },
        },
        {
          label: "Chat about your file",
          socrate: "Yes, with the page and section cited for PDFs",
          them: "Yes (\"Chat Tutor\"); page citations aren't mentioned",
          source: { label: "Knowt AI PDF summarizer", url: "https://knowt.com/ai-pdf-summarizer" },
        },
        {
          label: "Flashcard study modes",
          socrate: "Flashcard decks from your file",
          them: "Learn mode, spaced repetition, practice tests, matching game",
          source: { label: "Knowt flashcards", url: "https://knowt.com/flashcards" },
        },
        {
          label: "Exam prep content",
          socrate: "None of its own: it works from your material",
          them: "AP, SAT and ACT exam prep",
          source: { label: "knowt.com", url: "https://knowt.com/" },
        },
        {
          label: "Import from Quizlet",
          socrate: "No",
          them: "Yes, \"with 2 clicks\"",
          source: { label: "knowt.com", url: "https://knowt.com/" },
        },
        {
          label: "Apps",
          socrate: "In the browser on phone, tablet and desktop",
          them: "Web, iOS and Android",
          source: { label: "knowt.com", url: "https://knowt.com/" },
        },
        {
          label: "Paid plan",
          socrate: PLAN_PRICES,
          them: "Ultra: $7.99 a month billed annually ($95.99), or $24.99 monthly",
          source: { label: "Knowt plans", url: "https://knowt.com/plans" },
        },
      ],
      theyFit: {
        heading: "When Knowt is the better choice",
        points: [
          "You're preparing for AP, SAT or ACT and want ready-made prep material, not just tools for your own notes.",
          "You already have flashcard sets on Quizlet and want to bring them across.",
          "You want several flashcard study modes, such as spaced repetition and a matching game.",
          "You study from PowerPoint files without exporting them first, or want a native phone app.",
        ],
      },
      weFit: {
        heading: "When Socrate is the better choice",
        points: [
          "Your exams are set on your own course material — lecture slides, assigned chapters, your notes — rather than a standard test.",
          "You want to check every answer against the page it came from.",
          "You want timed practice exams built from the sections an exam covers.",
          "You'd rather pay in rupees with UPI, for a fixed period that doesn't renew automatically.",
        ],
      },
    },
    goodToKnow: [
      "Knowt's details come from Knowt's own pages, linked in the table, as of the date above. Prices on Knowt's plans page are shown in dollars.",
    ],
    faqs: [
      { q: "Is Socrate a Knowt alternative?", a: "For studying from your own {upload types} files, yes: Socrate answers from your document, with page citations for PDFs, and makes quizzes, practice exams, flashcards and notes from it. It doesn't have Knowt's AP, SAT or ACT prep hubs." },
      { q: "Does Socrate import Quizlet or Knowt flashcards?", a: "No. Socrate makes flashcards from the {upload types} files you upload." },
      { q: "Which is better for college exams in India?", a: "If your exams are set on your own course material, Socrate is built for that: it works from your {upload types} files, cites the page for PDFs, and is priced in INR with UPI through Razorpay." },
      { q: "Do Socrate's answers cite sources?", a: "Yes. Answers from a PDF cite the page and section they came from; Word files have no fixed pages to cite. Socrate also says so when your document doesn't cover something." },
    ],
    related: ["notebooklm-alternative", "pdf-to-flashcards", "pdf-to-quiz"],
    index: true,
    lastReviewed: "2026-12-28",
  },
  {
    slug: "notebooklm-alternative",
    kind: "comparison",
    label: "NotebookLM alternative",
    title: "NotebookLM Alternative for Students",
    description:
      "NotebookLM is now Gemini Notebook. See how it compares with Socrate for college exams: page citations, quizzes, timed practice exams and file types.",
    h1: "NotebookLM (now Gemini Notebook) alternative for college students",
    answer:
      "Socrate does what students use NotebookLM for — cited answers from their own files — inside a study platform built for exams, with timed practice exams, downloadable notes and pricing in rupees.",
    intro: [
      "NotebookLM is Google's research assistant for your own sources; Google's help pages now call it Gemini Notebook. It's a strong, free tool, and it supports far more source types than Socrate does today. Students often use it for one job: asking questions about their notes and getting answers they can check.",
      "Socrate does that job and is organised around what comes next in a student's week — practising and revising for an exam. This page compares the two using only what Google's own help pages say, with links and the date we checked.",
    ],
    steps: [
      { title: "Upload your file", body: "A chapter, lecture slides exported to PDF, or your notes. Socrate reads every page." },
      { title: "Ask, and check the page", body: "Answers come from your document and, in a PDF, cite the page and section they used." },
      { title: "Practise for the exam", body: "Quizzes in five question types and three difficulties, flashcards, and timed practice exams from the sections you choose." },
      { title: "Revise from notes", body: "Structured notes you can edit and download as a formatted PDF." },
    ],
    canDo: [
      { title: "Exam-shaped practice", body: "Select the sections an exam covers and take a timed practice exam, then review every answer with the section it came from." },
      { title: "One place per course", body: "Upload, ask, practise and revise from the same document, without moving between tools." },
      { title: "Pay in rupees, when you need more", body: "Plans are priced in INR, paid through Razorpay with UPI or cards, and don't renew automatically." },
    ],
    comparison: {
      competitor: "NotebookLM",
      columnLabel: "NotebookLM (Gemini Notebook)",
      lastChecked: NOTEBOOK_CHECKED,
      rows: [
        {
          label: "What it is",
          socrate: "A study platform for college students",
          them: "\"an AI-powered research assistant\"",
          source: { label: "Google help: overview", url: "https://support.google.com/gemininotebook/answer/16164461" },
        },
        {
          label: "Sources you can add",
          socrate: "{uploads}; {uploads in progress}",
          them: "PDF, Google Docs, Slides and Sheets, docx, pptx, txt, Markdown, CSV, ePub, images, audio, web pages, public YouTube videos, pasted text",
          source: { label: "Google help: sources", url: "https://support.google.com/gemininotebook/answer/16215270" },
        },
        {
          label: "Answers cite your sources",
          socrate: "Yes, the page and section, for PDFs",
          them: "Yes, \"clear in-line citations\"",
          source: { label: "Google help: overview", url: "https://support.google.com/gemininotebook/answer/16164461" },
        },
        {
          label: "Flashcards and quizzes",
          socrate: "Yes, from your file",
          them: "Yes, with easy, medium and hard difficulty",
          source: { label: "Google help: flashcards and quizzes", url: "https://support.google.com/gemininotebook/answer/16958963" },
        },
        {
          label: "Audio, video overviews and mind maps",
          socrate: "No",
          them: "Yes",
          source: { label: "Google help: studio", url: "https://support.google.com/gemininotebook/answer/16206563" },
        },
        {
          label: "Exporting",
          socrate: "Notes download as formatted PDFs",
          them: "Reports export to Google Docs; flashcards download as CSV",
          source: { label: "Google help: studio", url: "https://support.google.com/gemininotebook/answer/16206563" },
        },
        {
          label: "Free version",
          socrate: FREE_ALLOWANCE,
          them: "Yes: up to 100 notebooks, 50 sources each",
          source: { label: "Google help: plans and limits", url: "https://support.google.com/gemininotebook/answer/16213268" },
        },
        {
          label: "Paid plans",
          socrate: PLAN_PRICES,
          them: "Higher limits with Google AI Plus, Pro or Ultra",
          source: { label: "Google help: plans and limits", url: "https://support.google.com/gemininotebook/answer/16213268" },
        },
        {
          label: "Account",
          socrate: "Email or Google sign-in",
          them: "A Google Account, and above the age of consent",
          source: { label: "Google help: overview", url: "https://support.google.com/gemininotebook/answer/16164461" },
        },
      ],
      theyFit: {
        heading: "When NotebookLM is the better choice",
        points: [
          "Your sources are Google Docs, Slides or Sheets, web pages, or PowerPoint files you don't want to export.",
          "You want Audio or Video Overviews, or mind maps, of your material.",
          "You're doing open-ended research across many sources rather than preparing for a specific exam.",
          "You already pay for a Google AI plan and want everything in one Google account.",
        ],
      },
      weFit: {
        heading: "When Socrate is the better choice",
        points: [
          "Your course material is in {upload types} files and you're studying for an exam on it.",
          "You want timed practice exams built from the sections the exam covers.",
          "You want revision notes you can edit and download as a PDF.",
          "You'd rather pay in rupees with UPI, for a fixed period that doesn't renew automatically.",
        ],
      },
    },
    goodToKnow: [
      "NotebookLM's details come from Google's help pages, linked in the table, as of the date above. Google lists its usage limits as subject to change.",
    ],
    sections: [
      {
        heading: "Built for Indian college exams",
        paragraphs: [
          "Most college exams in India are set on the syllabus your university publishes and the material your college teaches from: module notes, prescribed chapters and previous papers. Socrate works from exactly that. Upload each module or subject as its own file, check explanations against the pages they cite, then practise with quizzes, flashcards and timed practice exams built from the same file.",
          "Plans are priced in rupees and paid through Razorpay with UPI or cards. Our exam guides walk through a week of revision for specific exams.",
        ],
        examLinks: true,
        links: [{ label: "See current plans", href: "/pricing" }],
      },
    ],
    faqs: [
      { q: "Is Socrate better than NotebookLM?", a: "For studying for exams from {upload types} files, Socrate is built for that job, with timed practice exams and downloadable notes. NotebookLM supports many more source types and adds audio and video overviews." },
      { q: "Does Socrate cite sources like NotebookLM?", a: "Yes. Answers from a PDF cite the page and section they came from; Word files have no fixed pages to cite. Socrate also says so when your document doesn't cover something." },
      { q: "Can I upload Google Docs or PowerPoint files to Socrate?", a: "Not directly. Socrate reads {uploads}, so download a Google Doc as a {upload type} file, or export slides to PDF, first. {uploads in progress}." },
      { q: "Is NotebookLM the same as Gemini Notebook?", a: "Google's help pages now use the name Gemini Notebook for the product, and notebooklm.google redirects to notebook.google." },
    ],
    related: ["chat-with-pdf", "socrate-vs-knowt", "notes-from-pdf"],
    index: true,
    lastReviewed: "2026-12-28",
  },
];

export function getLandingPage(slug: string): LandingPage | undefined {
  return LANDING_PAGES.find((page) => page.slug === slug);
}
