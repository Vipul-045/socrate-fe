import type { SeoPage } from "@/lib/seo-pages";

/**
 * /socrate-vs-studyfetch — neutral and dated. Every StudyFetch claim is from
 * StudyFetch's own pages (sources, checkedOn); anything that couldn't be
 * checked there is a TODO(founder), not a guess. Draft.
 */
const page: SeoPage = {
  slug: "socrate-vs-studyfetch",
  kind: "comparison",
  status: "draft",
  label: "Socrate vs StudyFetch",
  title: "Socrate vs StudyFetch for PDF Study",
  description:
    "Socrate vs StudyFetch for studying from PDFs, compared from each one's own site: uploads, AI tutor, citations, quizzes, practice tests, apps and pricing.",
  h1: "Socrate vs StudyFetch: studying from your PDFs",
  intro:
    "StudyFetch is an AI learning platform that turns slides, lectures, notes and videos into flashcards, quizzes and practice tests, with an AI tutor called Sparky. Socrate (socrate.in) is a study platform for college students built around your own {upload types} files, with answers from PDFs that cite the page, then quizzes, flashcards, timed practice exams and exportable notes from the same file.",
  sections: [
    {
      heading: "The short version",
      body: [
        "Both make study material from what you upload and both are free to start. StudyFetch adds things Socrate doesn't have, such as voice tutoring, audio recaps, explainer videos and study games. Socrate does fewer things, centred on the files you're examined on: chat answers from a PDF cite the page and section they came from, and notes download as formatted PDFs.",
        "TODO(founder): decide what this page says about recordings, videos and images in Socrate, then recheck the \"Recording lectures\" row and the \"When StudyFetch is the better choice\" list before publishing.",
        "This page compares the two using only what each says on its own site, with links to StudyFetch's pages and the date we checked them. If something has changed, tell us and we'll update it.",
      ],
    },
    {
      heading: "Socrate and StudyFetch, side by side",
      body: [],
      table: {
        competitor: "StudyFetch",
        rows: [
          {
            label: "How it describes itself",
            socrate: "A study platform for college students, built around your own {upload types} files",
            them: "\"The Top AI Learning Platform\"",
            source: "https://www.studyfetch.com/",
          },
          {
            label: "What you can upload",
            socrate: "{uploads}; {uploads in progress}",
            them: "\"PDFs, slides, documents, lecture recordings, images of notes, or YouTube video links\"",
            source: "https://www.studyfetch.com/",
          },
          {
            label: "What it makes from your material",
            socrate: "Cited answers, quizzes, timed practice exams, flashcards, notes",
            them: "\"flashcards, quizzes, practice tests, audio recaps, explainer videos, and study games\"",
            source: "https://www.studyfetch.com/",
          },
          {
            label: "AI tutor",
            socrate: "Chat about your file, typed",
            them: "Sparky, by chat or voice (\"Tutor Me\")",
            source: "https://www.studyfetch.com/features/tutor-me",
          },
          {
            label: "Citations",
            socrate: "Chat answers from a PDF cite the page and section",
            them: "Its FAQ says study tools come \"with citations back to your original materials\"; page citations in tutor answers aren't mentioned",
            source: "https://www.studyfetch.com/",
          },
          {
            label: "Quiz question types",
            socrate: "Multiple choice, multiple select, true or false, fill in the blank, free response",
            them: "\"Multiple choice, true/false, fill-in-the-blank, short answer, and free response\"",
            source: "https://www.studyfetch.com/features/quizzes",
          },
          {
            label: "Timed practice",
            socrate: "Timed practice exams from the sections you choose",
            them: "Practice tests \"with timed sessions and detailed result breakdowns\"",
            source: "https://www.studyfetch.com/features/practice-tests",
          },
          {
            label: "Recording lectures",
            socrate: "No",
            them: "Yes, Live Lecture, then turn it into flashcards, a practice test or an audio recap",
            source: "https://www.studyfetch.com/features/live-lecture",
          },
          {
            label: "Exporting notes",
            socrate: "Notes download as formatted PDFs",
            them: "Not mentioned on the pages we checked. TODO(founder): verify",
          },
          {
            label: "Apps",
            socrate: "In the browser on phone, tablet and desktop",
            them: "\"Web, iOS, and Android\"",
            source: "https://www.studyfetch.com/",
          },
          {
            label: "Free to start",
            socrate: "Yes, no card required",
            them: "Yes: \"Getting started with StudyFetch is free\"",
            source: "https://www.studyfetch.com/",
          },
          {
            label: "Paid plans",
            socrate: "Priced in rupees, paid with UPI or cards; see current plans",
            them: "TODO(founder): verify — StudyFetch's plans page couldn't be read on 2026-12-15. Quote its price in its own currency, as published.",
          },
        ],
      },
    },
    {
      heading: "When StudyFetch is the better choice",
      body: [],
      list: [
        "You study from PowerPoint slides and don't want to export them first.",
        "You want to record a lecture live and turn it into study material afterwards.",
        "You'd rather talk to a tutor by voice than type.",
        "You want audio recaps, explainer videos or study games alongside flashcards and quizzes.",
        "You want a native iOS or Android app.",
      ],
    },
    {
      heading: "When Socrate is the better choice",
      body: [],
      list: [
        "Your exams are set on your own course files — lecture slides, prescribed chapters, your notes — and you want everything to come from them.",
        "You want answers from your PDFs to cite the page and section, so you can check them in seconds.",
        "You want timed practice exams built from the sections an exam covers.",
        "You want revision notes you can edit and download as a PDF.",
        "You'd rather pay in rupees with UPI, for a fixed period that doesn't renew automatically.",
      ],
    },
    {
      heading: "Using either for Indian college exams",
      body: [
        "For a university semester exam, the material that matters is the syllabus and what your college taught from it. Whichever tool you use, upload that material rather than a generic summary, practise from it module by module, and check explanations against the page before you memorise them. Our exam guides set out a week of revision for specific exams.",
      ],
      examLinks: true,
    },
  ],
  faqs: [
    { q: "Is Socrate a StudyFetch alternative?", a: "For studying from your own {upload types} files, yes: Socrate answers from your document, with page citations for PDFs, and makes quizzes, timed practice exams, flashcards and notes from it. It doesn't offer voice tutoring." },
    { q: "Do Socrate's answers cite sources?", a: "Yes. Answers from a PDF cite the page and section they came from; Word files have no fixed pages to cite. Socrate also says so when your document doesn't cover something." },
    { q: "What files can I upload to Socrate?", a: "{uploads}. {uploads in progress}." },
    { q: "Which is cheaper?", a: "Socrate is priced in rupees and is free to start; see the pricing page for current plans. TODO(founder): add StudyFetch's published price, in its own currency, once verified on its own site." },
  ],
  sources: [
    { label: "StudyFetch home page (description, uploads, outputs, citations FAQ, apps, free start)", url: "https://www.studyfetch.com/", checkedOn: "2026-12-15" },
    { label: "StudyFetch: Sparky AI tutor", url: "https://www.studyfetch.com/features/sparky", checkedOn: "2026-12-15" },
    { label: "StudyFetch: Tutor Me (voice or chat)", url: "https://www.studyfetch.com/features/tutor-me", checkedOn: "2026-12-15" },
    { label: "StudyFetch: quizzes", url: "https://www.studyfetch.com/features/quizzes", checkedOn: "2026-12-15" },
    { label: "StudyFetch: practice tests", url: "https://www.studyfetch.com/features/practice-tests", checkedOn: "2026-12-15" },
    { label: "StudyFetch: Live Lecture", url: "https://www.studyfetch.com/features/live-lecture", checkedOn: "2026-12-15" },
  ],
  lastReviewed: "2026-12-15",
  related: ["socrate-vs-knowt", "notebooklm-alternative"],
};

export default page;
