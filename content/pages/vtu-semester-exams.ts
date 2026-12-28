import type { SeoPage } from "@/lib/seo-pages";

/** /exams/vtu-semester-exams — VTU (Visvesvaraya Technological University) semester exams. Draft. */
const page: SeoPage = {
  slug: "vtu-semester-exams",
  kind: "exam",
  status: "draft",
  label: "VTU semester exams",
  title: "VTU Semester Exam Revision, by Module",
  description:
    "Revise for VTU semester exams module by module from your own notes: use your scheme's syllabus and model papers, cited answers, quizzes and a 7-day plan.",
  h1: "Revise for VTU semester exams, module by module",
  intro:
    "Socrate (socrate.in) helps you revise for VTU semester exams from your own notes: upload each module as a {upload type} file, get explanations that cite the page in your PDFs, then practise with quizzes and flashcards. It fits the way VTU syllabi are written — course by course, module by module.",
  sections: [
    {
      heading: "How VTU semester exams are set",
      body: [
        "Visvesvaraya Technological University (VTU) is Karnataka's technological university; it was set up under the VTU Act of 1994 and came into existence in 1998, and its engineering colleges follow the schemes and syllabi it publishes. TODO(founder): verify \"Karnataka's technological university\" and the Belagavi headquarters wording against vtu.ac.in before publishing.",
        "VTU publishes a scheme and syllabus for each batch, named by year (for example the 2022 and 2025 schemes), so the first thing to check is which scheme your batch follows. Rules differ between schemes, and VTU issues circulars that change them.",
        "In the 2025-scheme course syllabus we checked, the content of the course is laid out in five modules, and assessment is split between Continuous Internal Evaluation (CIE) — internal tests and continuous assessment through the semester — and the Semester End Examination (SEE). Check the syllabus for your own scheme and course for the exact split and the pass rules, since they vary.",
      ],
    },
    {
      heading: "What VTU students revise from",
      body: [
        "Because the syllabus is already divided into modules, the simplest way to organise revision is one upload per module. Useful material:",
      ],
      list: [
        "The syllabus PDF for each course in your scheme, from VTU's scheme and syllabus page — it tells you what each module covers.",
        "Your class notes for each module, saved or scanned as a PDF.",
        "The textbook chapters the syllabus prescribes for each module.",
        "VTU's model question papers for your scheme, which VTU publishes on its website, and any previous papers you have.",
        "Lab manuals, for courses with a practical component.",
      ],
    },
    {
      heading: "A 7-day revision plan with Socrate",
      body: [
        "This plan covers one course with five modules in a week. With several exams close together, run it in parallel and shorten each day.",
      ],
      days: [
        { label: "Day 1", text: "Upload the course syllabus and one PDF per module. Make notes for each module and compare them with the syllabus, so you can see anything your notes are missing." },
        { label: "Day 2", text: "Modules 1 and 2: read the notes, ask Socrate about anything that didn't make sense in class, and check each answer on the page it cites. Finish with a short quiz on each module." },
        { label: "Day 3", text: "Modules 3 and 4, the same way. Go back to the cited pages for every question you got wrong." },
        { label: "Day 4", text: "Module 5, then free-response questions across all five modules. Writing an answer in your own words is closer to a semester exam than picking from options." },
        { label: "Day 5", text: "Make flashcard decks for definitions, formulas and the processes you need to describe in every module, and review them in short sessions." },
        { label: "Day 6", text: "Work through a VTU model question paper for your scheme with your notes closed, then take a timed practice exam in Socrate built from the modules you're weakest on." },
        { label: "Day 7", text: "Revise from your edited module notes, downloaded as PDFs, and the flashcards you keep missing. Stop early and sleep." },
      ],
    },
    {
      heading: "Make the model papers work for you",
      body: [
        "VTU's model question papers show how questions are phrased for your scheme. Upload a model paper alongside your module notes and, for each question, ask Socrate which part of your notes answers it — the citation tells you which pages to practise from. If a question needs something your notes don't cover, that's a gap to fill now, not in the exam hall.",
        "TODO(founder): if the current scheme's SEE paper pattern (for example, questions grouped by module with a choice) is confirmed in a VTU circular, describe it here with a link; otherwise leave it out.",
      ],
    },
    {
      heading: "What Socrate does and doesn't do",
      body: [
        "Socrate works from the files you upload; it doesn't come with VTU syllabi, notes, previous papers or answer keys, and it isn't affiliated with VTU. You can upload {uploads}; {uploads in progress}. {page citations}. TODO(founder): confirm whether scanned handwritten notes in a PDF work well in Socrate before recommending them.",
      ],
    },
  ],
  faqs: [
    { q: "Does Socrate have VTU notes or previous question papers?", a: "No. Socrate works from the files you upload. VTU publishes model question papers on its website; upload them with your module notes and practise from both." },
    { q: "Can I revise one module at a time?", a: "Yes. Upload each module as its own PDF and make quizzes, flashcards and notes from it separately, so you can see which modules are solid." },
    { q: "Which VTU scheme does this apply to?", a: "The method works for any scheme. Check which scheme your batch follows and download that scheme's syllabus from VTU's website, since rules and syllabi differ between schemes." },
    { q: "Can I practise writing long answers?", a: "Yes. Choose free-response questions, which ask you to write the answer in your own words, and check it against the cited section of your notes." },
    { q: "Is Socrate affiliated with VTU?", a: "No. Socrate is an independent study platform. For syllabi, schemes and exam rules, use VTU's own website and circulars." },
  ],
  sources: [
    { label: "VTU: about the university (came into existence in 1998)", url: "https://vtu.ac.in/en/about-vtu/", checkedOn: "2026-12-15" },
    { label: "VTU: the VTU Act, 1994", url: "https://vtu.ac.in/en/vtuact/", checkedOn: "2026-12-15" },
    { label: "VTU: B.E. scheme and syllabus, by scheme year", url: "https://vtu.ac.in/en/b-e-scheme-syllabus/", checkedOn: "2026-12-15" },
    { label: "VTU: a 2025-scheme course syllabus (Module-1 to Module-5; CIE and SEE)", url: "https://vtu.ac.in/pdf/UG2024/1BMATC101.pdf", checkedOn: "2026-12-15" },
    { label: "VTU: model question papers", url: "https://vtu.ac.in/model-question-paper-b-e-b-tech-b-arch/", checkedOn: "2026-12-15" },
  ],
  lastReviewed: "2026-12-15",
  related: ["aktu-semester-exams", "mumbai-university-semester-exams"],
  tool: { label: "Make study notes from a PDF", href: "/notes-from-pdf" },
};

export default page;
