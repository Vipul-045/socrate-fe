import type { SeoPage } from "@/lib/seo-pages";

/** /exams/aktu-semester-exams — AKTU (Dr. A.P.J. Abdul Kalam Technical University) semester exams. Draft. */
const page: SeoPage = {
  slug: "aktu-semester-exams",
  kind: "exam",
  status: "draft",
  label: "AKTU semester exams",
  title: "AKTU Semester Exam Revision",
  description:
    "Revise for AKTU semester exams from your own notes: start from your session's syllabus and evaluation scheme, then practise unit by unit with a 7-day plan.",
  h1: "Revise for AKTU semester exams from your own notes",
  intro:
    "Socrate (socrate.in) helps you revise for AKTU semester exams from the notes and PDFs you were taught from. Start from the syllabus for your session and branch, upload each part of a subject as a {upload type} file, get explanations that cite the page in your PDFs, then practise with quizzes, flashcards and timed practice exams.",
  sections: [
    {
      heading: "How AKTU semester exams are set",
      body: [
        "Dr. A.P.J. Abdul Kalam Technical University (AKTU), Lucknow, is the technical university for engineering and other professional colleges across Uttar Pradesh. TODO(founder): verify \"across Uttar Pradesh\", the number of affiliated institutes if you want to mention it, and the former name (Uttar Pradesh Technical University) on an aktu.ac.in page before publishing — none of these were found on the pages checked on 2026-12-15.",
        "AKTU publishes its syllabi by academic session (2025-26, 2026-27 and so on), and for B.Tech it lists a course structure and evaluation scheme by year and by branch or stream. Your syllabus depends on both your admission session and your branch, so download the right one from AKTU's syllabus page before planning — a senior's syllabus may not match yours.",
        "TODO(founder): verify on a current AKTU B.Tech syllabus PDF that subjects are divided into units (Unit I to Unit V) and what the evaluation scheme says about sessional marks versus the end-semester exam, then describe both here in general terms with the link. The PDF host fms.aktu.ac.in couldn't be read on 2026-12-15.",
      ],
    },
    {
      heading: "What AKTU students revise from",
      body: [
        "Most of what you need is already in your bag. Turn it into focused uploads:",
      ],
      list: [
        "The syllabus and evaluation scheme for your session and branch, from AKTU's syllabus page.",
        "Your class notes, one PDF per unit or topic of each subject.",
        "The textbook chapters your teachers taught from.",
        "Previous question papers you have as PDFs. TODO(founder): check whether AKTU publishes previous papers on its own site and link it if so.",
        "Lab manuals and practical files, for subjects with a practical component.",
      ],
    },
    {
      heading: "A 7-day revision plan with Socrate",
      body: [
        "This plan covers one subject in a week. During the exam period, when papers come close together, compress it into two or three days per subject.",
      ],
      days: [
        { label: "Day 1", text: "Upload the subject's syllabus and one PDF per unit of your notes. Make notes for each upload and compare them with the syllabus to find topics you never covered in class." },
        { label: "Day 2", text: "First two units: read your notes, ask Socrate about anything unclear and check each answer on the page it cites. Take a short quiz on each unit." },
        { label: "Day 3", text: "Next two units, the same way. Go back to the cited pages for every question you missed." },
        { label: "Day 4", text: "The last unit, then free-response questions across the whole subject to practise writing complete answers." },
        { label: "Day 5", text: "Make flashcard decks for definitions, formulas and key points in every unit and review them in short sessions." },
        { label: "Day 6", text: "Answer a previous paper with your notes closed, then take a timed practice exam in Socrate built from your weakest units." },
        { label: "Day 7", text: "Revise from your edited notes, downloaded as PDFs, and the flashcards you keep missing. Get a full night's sleep before the paper." },
      ],
    },
    {
      heading: "Start from the evaluation scheme",
      body: [
        "Before you revise anything, read the evaluation scheme for your branch and year. It tells you which subjects have an end-semester theory paper, which are practical, and how the marks are divided, so you can put your time where the marks are.",
        "Then use the syllabus as a checklist. Upload it with your notes and ask Socrate which units your notes cover thinly; the citations show you exactly where each topic sits in your material, and anything with no citation is a gap to fill.",
      ],
    },
    {
      heading: "What Socrate does and doesn't do",
      body: [
        "Socrate works only from the files you upload: it doesn't come with AKTU syllabi, notes, previous papers or answer keys, and it isn't affiliated with AKTU. You can upload {uploads}; {uploads in progress}. {page citations}.",
      ],
    },
  ],
  faqs: [
    { q: "Does Socrate have AKTU notes or previous papers?", a: "No. Socrate works from the files you upload. If you have previous papers as PDFs, upload them with your notes and practise from both." },
    { q: "Where do I find my AKTU syllabus?", a: "AKTU publishes syllabi by academic session on its syllabus page, with B.Tech course structures and evaluation schemes listed by year and branch. Download the one for your session and branch." },
    { q: "Can I revise one unit at a time?", a: "Yes. Upload each unit as its own PDF and make quizzes, flashcards and notes from it separately, so you can see which units need more work." },
    { q: "Can I practise writing full answers?", a: "Yes. Choose free-response questions, which ask you to write the answer in your own words, then check it against the cited page of your notes." },
    { q: "Is Socrate affiliated with AKTU?", a: "No. Socrate is an independent study platform. For syllabi, evaluation schemes and exam notices, use AKTU's own website." },
  ],
  sources: [
    { label: "AKTU: home page (name and location)", url: "https://aktu.ac.in/", checkedOn: "2026-12-15" },
    { label: "AKTU: syllabus, by academic session", url: "https://aktu.ac.in/syllabus.html", checkedOn: "2026-12-15" },
    { label: "AKTU: syllabus 2026-27 (B.Tech by year and stream, course structure and evaluation scheme)", url: "https://aktu.ac.in/syllabus%202026-2027.html", checkedOn: "2026-12-15" },
  ],
  lastReviewed: "2026-12-15",
  related: ["vtu-semester-exams", "mumbai-university-semester-exams"],
  tool: { label: "Make a quiz from a PDF", href: "/pdf-to-quiz" },
};

export default page;
