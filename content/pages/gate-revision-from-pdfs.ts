import type { SeoPage } from "@/lib/seo-pages";

/**
 * /exams/gate-revision-from-pdfs — GATE in general, across papers. The
 * branch pages (gate-cse-revision, gate-ece-revision) go into one paper each;
 * this one covers what every GATE paper shares.
 */
const page: SeoPage = {
  slug: "gate-revision-from-pdfs",
  kind: "exam",
  status: "published",
  label: "GATE revision from PDFs",
  title: "GATE Revision from Your Own PDFs",
  description:
    "Revise for GATE from your own notes and textbook PDFs: how the paper is set, what to revise from, and a 7-day plan with page-cited answers and timed practice.",
  h1: "GATE revision from your own PDFs",
  intro:
    "Socrate (socrate.in) helps you revise for GATE from the notes and textbooks you already have: upload them as {upload type} files, get explanations that cite the page in your PDFs, then practise with quizzes, flashcards and timed practice exams. It suits the part of GATE preparation where you go back over subjects you studied semesters ago.",
  sections: [
    {
      heading: "How GATE is set",
      body: [
        "GATE (Graduate Aptitude Test in Engineering) is conducted jointly by IISc and the IITs on behalf of the National Coordination Board under the Ministry of Education. Scores are used for admission to postgraduate and doctoral programmes, and several public sector undertakings use them for recruitment. The organising institute changes each year, and so does the website: for GATE 2027 it is IIT Madras.",
        "A few things about the paper have stayed stable and shape how you should revise. Check the current year's GATE website for the details, since the organisers revise syllabi and rules:",
      ],
      list: [
        "It is a computer-based test of three hours, with an on-screen virtual scientific calculator; your own calculator isn't allowed.",
        "There are three question types: multiple choice (MCQ), multiple select (MSQ) and numerical answer type (NAT), where you type a number and there are no options to guess from.",
        "On the GATE 2027 pattern, only MCQs carry negative marks; MSQ and NAT questions don't, and MSQs get no partial credit.",
        "Every paper has a General Aptitude section alongside the subject questions; on the GATE 2027 site it carries 15 of the 100 marks.",
      ],
    },
    {
      heading: "What to revise from",
      body: [
        "GATE draws on the core subjects of your degree, so the best material is usually what you already studied from: your own notes, the standard textbooks your courses used, and the syllabus for your paper. The GATE website publishes a syllabus PDF for each paper; download the one for your paper and treat it as the checklist, because it is revised from time to time.",
        "Keep each subject, or each long textbook chapter, in its own PDF. Focused uploads keep explanations, questions and notes on one topic, and they make it obvious which subjects are solid and which aren't. Add your General Aptitude material as its own upload too, so it gets regular practice rather than a cram at the end.",
        "Previous GATE papers, and the mock tests on the GATE website, are the closest thing to the real exam. Socrate doesn't include either, but if you have past papers as PDFs you can upload them, ask about any question you couldn't solve, and check the explanation against your textbook.",
      ],
    },
    {
      heading: "A 7-day revision plan with Socrate",
      body: [
        "A week is enough to rebuild two or three subjects properly. Repeat the cycle for the next set of subjects.",
      ],
      days: [
        { label: "Day 1", text: "Upload your notes and textbook chapters for this week's subjects, one PDF each. Make notes for each upload to see what it covers and mark the topics you've forgotten." },
        { label: "Day 2", text: "First subject: ask Socrate to explain the ideas you've lost, step by step. An answer from a PDF cites the page it used, so open it and check the explanation against your book." },
        { label: "Day 3", text: "Quiz yourself on the first subject. Mix multiple choice with multiple select, since GATE MSQs need every correct option and nothing else. Go back to the cited pages for anything you missed." },
        { label: "Day 4", text: "Repeat days 2 and 3 for the second subject. Work numerical problems through to a final number on paper, as NAT questions give you nothing to eliminate." },
        { label: "Day 5", text: "Make flashcard decks for formulas, definitions and standard results across both subjects, and review them in short sessions through the day." },
        { label: "Day 6", text: "Take a timed practice exam built from the sections you covered, then review every answer with the section it came from. Spend the rest of the day on the weakest topic." },
        { label: "Day 7", text: "Revise from your edited notes, downloaded as PDFs, and the flashcards you keep missing. Take a GATE mock test from the GATE website if you have time, and plan next week's subjects." },
      ],
    },
    {
      heading: "Practise the way GATE marks",
      body: [
        "Because the question types are marked differently, practise them differently. For MCQs, practise deciding when not to answer: a wrong MCQ costs marks on the current pattern, so a guess needs a reason. For MSQs, check every option on its own merits rather than stopping at the first right one. For NAT questions, get used to finishing a calculation without the reassurance of a list of options.",
        "Use the on-screen calculator in a mock test at least once before the exam. It is slower than a handheld one, and it is better to find that out in practice than in the hall.",
      ],
    },
    {
      heading: "What Socrate does and doesn't do",
      body: [
        "Socrate works only from what you upload. It doesn't come with GATE syllabi, question banks, past papers or answer keys, and it isn't affiliated with IISc, the IITs or the GATE organising institute. You can upload {uploads}; {uploads in progress}. {page citations}.",
        "What it adds is speed and a check on accuracy: explanations come from your own textbooks and, in a PDF, cite the page, practice questions follow the material you're revising, and notes you can edit and download keep the final days focused.",
      ],
    },
  ],
  faqs: [
    { q: "Does Socrate have GATE question banks or past papers?", a: "No. Socrate writes practice questions from the files you upload, so they follow your own notes and textbooks. The GATE website has mock tests for each paper, and you can upload any past papers you have as PDFs." },
    { q: "Can I practise one subject at a time?", a: "Yes. Upload each subject or textbook chapter as its own PDF and make quizzes, flashcards, practice exams and notes from it separately." },
    { q: "Can I take timed practice exams?", a: "Yes. Choose the sections to cover and Socrate builds a timed practice exam from them, scores it and shows you every answer with the section it came from." },
    { q: "Can Socrate make multiple select questions like GATE MSQs?", a: "Yes. Quizzes can use multiple choice, multiple select, true or false, fill in the blank and free response questions, at easy, medium or hard difficulty." },
    { q: "Is Socrate connected to the GATE organisers?", a: "No. Socrate is an independent study platform and isn't affiliated with IISc, the IITs or the GATE organising institute. For dates, syllabus and rules, use the current year's GATE website." },
  ],
  sources: [
    { label: "GATE 2027 website (IIT Madras): who conducts GATE and how scores are used", url: "https://gate2027.iitm.ac.in/", checkedOn: "2026-12-15" },
    { label: "GATE 2027: question paper pattern", url: "https://gate2027.iitm.ac.in/question_paper_pattern", checkedOn: "2026-12-15" },
    { label: "GATE 2027: exam papers and syllabus", url: "https://gate2027.iitm.ac.in/exam_papers_and_syllabus", checkedOn: "2026-12-15" },
    { label: "GATE 2027: FAQs (virtual calculator)", url: "https://gate2027.iitm.ac.in/faqs", checkedOn: "2026-12-15" },
    { label: "GATE 2027: mock test links", url: "https://gate2027.iitm.ac.in/mock_test_links", checkedOn: "2026-12-15" },
  ],
  lastReviewed: "2026-12-28",
  related: ["gate-cse-revision", "gate-ece-revision"],
  tool: { label: "Make a quiz from a PDF", href: "/pdf-to-quiz" },
};

export default page;
