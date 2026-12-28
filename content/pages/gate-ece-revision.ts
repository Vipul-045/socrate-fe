import type { SeoPage } from "@/lib/seo-pages";

/** /exams/gate-ece-revision — the GATE EC paper (Electronics & Communication Engineering). Draft. */
const page: SeoPage = {
  slug: "gate-ece-revision",
  kind: "exam",
  status: "draft",
  label: "GATE ECE revision",
  title: "GATE ECE Revision from Your PDFs",
  description:
    "Revise for the GATE EC paper from your own ECE notes and textbook PDFs: formula flashcards, derivations checked against the page, and a 7-day revision plan.",
  h1: "GATE ECE revision from your own PDFs",
  intro:
    "Socrate (socrate.in) helps you revise for the GATE Electronics and Communication Engineering (EC) paper from your own notes and textbook PDFs. Upload a chapter, follow derivations with explanations that cite the page, and drill formulas and numerical problems with flashcards, quizzes and timed practice exams.",
  sections: [
    {
      heading: "How the EC paper is set",
      body: [
        "The EC paper is one of the GATE test papers, conducted jointly by IISc and the IITs; IIT Madras is the organising institute for GATE 2027. Like every GATE paper it is a three-hour computer-based test with multiple choice, multiple select and numerical answer questions, plus the General Aptitude section common to all papers.",
        "On the GATE 2027 site, Engineering Mathematics is counted within the EC paper's subject marks, so it belongs in your revision plan rather than being left to the end. The syllabi for GATE 2027 were revised: download the current EC syllabus PDF from the GATE website and use it as your checklist, and check again in a later year.",
        "The GATE website also lists which papers can be taken together. On the GATE 2027 list, EC can be paired with papers including Electrical Engineering (EE), Instrumentation (IN) and Computer Science (CS) — check the current list if you're thinking of a second paper.",
      ],
    },
    {
      heading: "What ECE students revise from",
      body: [
        "EC revision leans on textbooks more than most papers, because so much of it is derivation and worked problems. Useful uploads:",
      ],
      list: [
        "Textbook chapters from your core ECE courses, one chapter per PDF so a long book doesn't blur together.",
        "Your own class notes, especially the worked examples your teachers chose.",
        "Formula sheets or summary notes you made for semester exams, which turn quickly into flashcards.",
        "Engineering Mathematics notes, uploaded separately.",
        "Past GATE EC papers you have as PDFs, to work through the questions you couldn't finish.",
      ],
    },
    {
      heading: "A 7-day revision plan with Socrate",
      body: [
        "This plan rebuilds two subjects in a week, with a day set aside for formulas, since they cost the most marks when they slip.",
      ],
      days: [
        { label: "Day 1", text: "Pick two sections from the EC syllabus PDF. Upload the matching textbook chapters and notes, one PDF each, and make structured notes for each to see what it covers." },
        { label: "Day 2", text: "First subject: work through the derivations you've forgotten. Ask Socrate to explain each step; the answer cites the page, so keep the textbook open beside it and follow along." },
        { label: "Day 3", text: "Quiz yourself on the first subject. Use free-response questions to explain a result in your own words, and multiple select questions to test where a result does and doesn't apply." },
        { label: "Day 4", text: "Repeat days 2 and 3 for the second subject, and solve numerical problems to a final value with units — numerical answer questions give no options to check against." },
        { label: "Day 5", text: "Formula day: make flashcard decks of the formulas, standard results and conditions from both subjects and from Engineering Mathematics. Review them in several short sessions." },
        { label: "Day 6", text: "Take a timed practice exam across both subjects and review every answer with the section it came from. Then try an EC mock test on the GATE website to get used to the on-screen calculator." },
        { label: "Day 7", text: "Revise from your edited notes, downloaded as PDFs, and the flashcards you keep missing. Mark the week's sections off the syllabus and pick the next two." },
      ],
    },
    {
      heading: "Revising derivations and formulas",
      body: [
        "A derivation you can follow isn't the same as one you can reproduce. After reading an explanation, close the PDF and write the derivation out, then compare it with the cited page. Where you got stuck is what to ask about next.",
        "Formulas are worth learning with their conditions attached: when an approximation holds, what each symbol stands for, and the units. Put the condition on the flashcard, not just the formula, so you practise knowing when to use it.",
      ],
    },
    {
      heading: "What Socrate does and doesn't do",
      body: [
        "Socrate works only from the files you upload: it doesn't come with GATE syllabi, past papers, question banks or answer keys, and it isn't affiliated with IISc, the IITs or the GATE organising institute. You can upload {uploads}; {uploads in progress}. {page citations}.",
      ],
    },
  ],
  faqs: [
    { q: "Does Socrate have GATE EC past papers?", a: "No. Socrate works from the files you upload. Mock tests for each paper are on the GATE website, and you can upload past papers you have as PDFs." },
    { q: "Can Socrate explain a derivation from my textbook?", a: "Yes. Upload the chapter and ask about the step you're stuck on. The explanation comes from your textbook and cites the page and section it used, so you can check it." },
    { q: "Can I make flashcards of formulas?", a: "Yes. Socrate makes flashcard decks from your PDF — key terms, definitions and concepts, one idea per card. Upload your formula sheet or summary notes for a focused deck." },
    { q: "Is Engineering Mathematics part of the EC paper?", a: "On the GATE 2027 website it is counted within the EC paper's subject marks. Check the current year's GATE website, since papers are revised." },
    { q: "Is Socrate affiliated with GATE?", a: "No. Socrate is an independent study platform. For dates, syllabus and rules, use the current year's GATE website." },
  ],
  sources: [
    { label: "GATE 2027 website (IIT Madras): who conducts GATE", url: "https://gate2027.iitm.ac.in/", checkedOn: "2026-12-15" },
    { label: "GATE 2027: exam papers and syllabus (EC paper, Engineering Mathematics, revised syllabi)", url: "https://gate2027.iitm.ac.in/exam_papers_and_syllabus", checkedOn: "2026-12-15" },
    { label: "GATE 2027: EC syllabus (PDF)", url: "https://gate2027.iitm.ac.in/static/doc/GATE2027_Syllabus/EC_GATE2027_Syllabus.pdf", checkedOn: "2026-12-15" },
    { label: "GATE 2027: question paper pattern", url: "https://gate2027.iitm.ac.in/question_paper_pattern", checkedOn: "2026-12-15" },
    { label: "GATE 2027: two-paper combinations", url: "https://gate2027.iitm.ac.in/two_paper_combinations", checkedOn: "2026-12-15" },
    { label: "GATE 2027: mock test links", url: "https://gate2027.iitm.ac.in/mock_test_links", checkedOn: "2026-12-15" },
  ],
  lastReviewed: "2026-12-15",
  related: ["gate-revision-from-pdfs", "gate-cse-revision"],
  tool: { label: "Make flashcards from a PDF", href: "/pdf-to-flashcards" },
};

export default page;
