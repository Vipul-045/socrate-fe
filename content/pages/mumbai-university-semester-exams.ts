import type { SeoPage } from "@/lib/seo-pages";

/**
 * /exams/mumbai-university-semester-exams — University of Mumbai semester
 * exams. The internal / semester-end split and the paper pattern come from
 * two University of Mumbai B.E. syllabi, read in full on 2026-12-28.
 */
const page: SeoPage = {
  slug: "mumbai-university-semester-exams",
  kind: "exam",
  status: "published",
  label: "Mumbai University semester exams",
  title: "Mumbai University Exam Revision",
  description:
    "Revise for Mumbai University semester exams from your own notes: start from your programme's NEP-2020 syllabus, practise module by module, 7-day plan.",
  h1: "Revise for Mumbai University semester exams from your own PDFs",
  intro:
    "Socrate (socrate.in) helps you revise for University of Mumbai semester exams from the notes and PDFs you were taught from. Start from your programme's syllabus, upload each module as a {upload type} file, get explanations that cite the page in your PDFs, then practise with quizzes, flashcards and timed practice exams.",
  sections: [
    {
      heading: "How Mumbai University semester exams are set",
      body: [
        "The University of Mumbai, known earlier as the University of Bombay, was established in 1857 and is one of the first three universities in India. Its affiliated colleges teach to syllabi the university publishes for each programme, and exams are held semester by semester.",
        "For students admitted under the National Education Policy, the university publishes NEP-2020 syllabi for its undergraduate and postgraduate programmes, organised by faculty and by credit structure. Older batches may still follow earlier CBCS syllabi, so check which one applies to your year before you plan.",
        "For engineering programmes under NEP 2020, the University of Mumbai's syllabi split a theory course into 40% internal assessment and 60% semester-end examination. In a 100-mark course, the internal part is two compulsory tests of 20 marks each. The third-year Mechanical Engineering syllabus for 2026-27 sets the 60-mark paper as six questions of 15 marks. Question 1 is compulsory and covers the whole syllabus, and you answer four questions in total. Internal and external marks must be passed separately. Other programmes and older batches differ, so check the syllabus for your own year.",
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
        "Upload your syllabus alongside your notes and use it to decide what to practise. If a topic is on the syllabus but not in your notes, that's a gap to fill before the exam, not after. Ask Socrate where each syllabus topic appears in your material; in a PDF, the citations point to the exact pages, and a topic with nothing to cite needs a new source.",
      ],
    },
    {
      heading: "What Socrate does and doesn't do",
      body: [
        "Socrate works from the files you upload; it doesn't come with Mumbai University syllabi, past papers or answer keys, and it isn't affiliated with the University of Mumbai. You can upload {uploads}; {uploads in progress}. {page citations}.",
      ],
    },
  ],
  faqs: [
    { q: "Does Socrate have Mumbai University past papers?", a: "No. Socrate works from the files you upload. If you have past papers as PDFs, upload them and ask about the questions in them." },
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
    { label: "University of Mumbai: B.E. Mechatronics Engineering syllabus, 2024-25 (NEP 2020)", url: "https://mu.ac.in/admin/upload/circular/555916.19%20(R)%20B.E.%20(Mechatronics%20Engineering)%20(Theory%20&%20Practical)%20(Sem.%20II)%20(Technology)%20UG%20(Vertical%201%20&%204)%20Engineering%202024-25%20(NEP%202020).pdf", checkedOn: "2026-12-28" },
    { label: "University of Mumbai: third-year B.E. Mechanical Engineering syllabus, 2026-27 (copy on a college site, famt.ac.in)", url: "https://famt.ac.in/wp-content/uploads/2026/08/240_Mech_compressed.pdf", checkedOn: "2026-12-28" },
  ],
  lastReviewed: "2026-12-28",
  related: ["vtu-semester-exams", "aktu-semester-exams"],
  tool: { label: "Make study notes from a PDF", href: "/notes-from-pdf" },
};

export default page;
