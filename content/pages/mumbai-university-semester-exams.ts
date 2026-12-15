import type { SeoPage } from "@/lib/seo-pages";

/**
 * /exams/mumbai-university-semester-exams — University of Mumbai semester
 * exams. Draft: how MU's semester exams are assessed (internal vs
 * semester-end) couldn't be confirmed on mu.ac.in, see the TODOs.
 */
const page: SeoPage = {
  slug: "mumbai-university-semester-exams",
  kind: "exam",
  status: "draft",
  label: "Mumbai University semester exams",
  title: "Mumbai University Exam Revision",
  description:
    "Revise for Mumbai University semester exams from your own notes: start from your programme's NEP-2020 syllabus, practise module by module, 7-day plan.",
  h1: "Revise for Mumbai University semester exams from your own PDFs",
  intro:
    "Socrate (socrate.in) helps you revise for University of Mumbai semester exams from the notes and PDFs you were taught from. Start from your programme's syllabus, upload each module as a PDF, get explanations that cite the page, then practise with quizzes, flashcards and timed practice exams.",
  sections: [
    {
      heading: "How Mumbai University semester exams are set",
      body: [
        "The University of Mumbai, known earlier as the University of Bombay, was established in 1857 and is one of the first three universities in India. Its affiliated colleges teach to syllabi the university publishes for each programme, and exams are held semester by semester.",
        "For students admitted under the National Education Policy, the university publishes NEP-2020 syllabi for its undergraduate and postgraduate programmes, organised by faculty and by credit structure. Older batches may still follow earlier CBCS syllabi, so check which one applies to your year before you plan.",
        "TODO(founder): confirm on mu.ac.in (or a current MU circular) how semester assessment is divided between internal assessment and the semester-end examination for the programmes this page targets, and whether those syllabi are written in modules or units; describe it here in general terms with the link. This couldn't be found on the pages checked on 2026-12-15.",
      ],
    },
    {
      heading: "What Mumbai University students revise from",
      body: [
        "Semester exams test the modules you were taught, from the material your college used. The fastest revision usually works from that material directly rather than from a generic summary of the subject:",
      ],
      list: [
        "The syllabus for your programme and semester, from the university's syllabus pages.",
        "Your lecture notes and the handouts your college gave you, one PDF per module.",
        "The prescribed chapters for each module.",
        "Previous question papers. The university's Publication Section lists old question papers for some years; check whether yours are covered, and upload any papers you have as PDFs.",
      ],
    },
    {
      heading: "A 7-day revision plan with Socrate",
      body: [
        "This plan covers one subject with several modules in a week; shorten it when exams come close together.",
      ],
      days: [
        { label: "Day 1", text: "Upload the syllabus and one PDF per module. Make notes for each module to see what it covers, and compare them with the syllabus to find gaps." },
        { label: "Day 2", text: "First two modules: read the notes, ask about anything unclear, then take a quiz and go back to the pages behind the questions you missed." },
        { label: "Day 3", text: "Next two modules, the same way." },
        { label: "Day 4", text: "Remaining modules, then free-response questions across the subject to practise writing complete answers in your own words." },
        { label: "Day 5", text: "Make flashcard decks for definitions and key terms in every module, and review them in short sessions." },
        { label: "Day 6", text: "Answer a previous paper with your notes closed if you have one, then take a timed practice exam across all modules and spend the rest of the day on the weakest." },
        { label: "Day 7", text: "Revise from your downloaded notes and the flashcards you keep missing. Stop early and sleep." },
      ],
    },
    {
      heading: "Make the syllabus the map",
      body: [
        "Upload your syllabus alongside your notes and use it to decide what to practise. If a topic is on the syllabus but not in your notes, that's a gap to fill before the exam, not after. Ask Socrate where each syllabus topic appears in your material; the citations point to the exact pages, and a topic with nothing to cite needs a new source.",
      ],
    },
    {
      heading: "What Socrate does and doesn't do",
      body: [
        "Socrate works from the PDFs you upload; it doesn't come with Mumbai University syllabi, past papers or answer keys, and it isn't affiliated with the University of Mumbai. Uploads are PDF today, with DOCX, PPTX and EPUB support in progress.",
      ],
    },
  ],
  faqs: [
    { q: "Does Socrate have Mumbai University past papers?", a: "No. Socrate works from the PDFs you upload. If you have past papers as PDFs, upload them and ask about the questions in them." },
    { q: "Where do I find my syllabus?", a: "The University of Mumbai publishes syllabi on its website, including NEP-2020 syllabi for undergraduate and postgraduate programmes. Download the one for your programme and semester." },
    { q: "Can I practise one module at a time?", a: "Yes. Upload each module as its own PDF and make quizzes, flashcards and notes from it separately." },
    { q: "Can I practise writing longer answers?", a: "Yes. Choose free-response questions, which ask you to write the answer in your own words." },
    { q: "Is Socrate affiliated with the University of Mumbai?", a: "No. Socrate is an independent study platform. For syllabi, timetables and exam rules, use the university's own website." },
  ],
  sources: [
    { label: "University of Mumbai: about (established 1857, formerly University of Bombay)", url: "https://mu.ac.in/about.php", checkedOn: "2026-12-15" },
    { label: "University of Mumbai: NEP-2020 syllabi", url: "https://mu.ac.in/old/syllabus-of-nep-2020.html", checkedOn: "2026-12-15" },
    { label: "University of Mumbai: NEP-2020 UG syllabi and credit structure", url: "https://mu.ac.in/old/syllabus-of-nep-2020/syllabus-of-nep-2020-ug-programme.html", checkedOn: "2026-12-15" },
    { label: "University of Mumbai: Publication Section, old question papers", url: "https://mu.ac.in/old/publication-section-2.html", checkedOn: "2026-12-15" },
  ],
  lastReviewed: "2026-12-15",
  related: ["vtu-semester-exams", "aktu-semester-exams"],
  tool: { label: "Make study notes from a PDF", href: "/notes-from-pdf" },
};

export default page;
