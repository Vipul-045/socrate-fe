/**
 * Single source of truth for site copy.
 * Pages stay layout-only; edit wording here. Facts — prices, plan limits,
 * contact details — come from site.config.ts (plans through lib/plans.ts).
 */

import { SITE } from "@/site.config";
import {
  allowanceSentence,
  fairUseNote,
  freePlan,
  freeTierNote,
  hasFairUse,
  paidPlans,
  priceForPeriod,
  type SitePlan,
} from "@/lib/plans";

export const NAV_LINKS = [
  { label: "Features", href: "/features" },
  { label: "Pricing", href: "/pricing" },
  { label: "Blog", href: "/blog" },
  { label: "Contact", href: "/contact" },
  { label: "FAQs", href: "/faq" },
] as const;

export const FOOTER_LINKS = [
  { label: "Features", href: "/features" },
  { label: "Pricing", href: "/pricing" },
  { label: "FAQ", href: "/faq" },
  { label: "Blog", href: "/blog" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Terms & Conditions", href: "/terms" },
] as const;

/**
 * For client components, which can't read the live plans: built from the
 * configured fallback. Server components use freeTierNote(plans) instead.
 */
export const FREE_TIER_NOTE = freeTierNote(
  SITE.fallbackPlans.filter((plan) => SITE.publicPlanIds.includes(plan.id)),
);

export const STATS = [
  { value: "10K+", label: "PDFs analyzed" },
  { value: "500K+", label: "Notes generated" },
  { value: "3", label: "Free PDFs a month" },
] as const;

/**
 * The homepage headline. The full sentence ("The study platform for college
 * students: learn from your PDFs, make notes, practise and revise for
 * exams.") is too long for the display size, so it's split: the headline
 * keeps "study platform" and "PDFs", the softer line under it finishes it.
 */
export const HERO_HEADLINE = "The study platform for college students: learn from your PDFs.";
export const HERO_TAGLINE = "Make notes, practise and revise for exams.";
export const HERO_SUBHEAD =
  "Upload your lecture notes or textbook PDFs. Ask questions and get answers that cite the page, practise with quizzes and flashcards, and revise from notes you can export. Free to start.";

export const STUDY_PILLARS_HEADING = "One upload, three ways to study";

export const STUDY_PILLARS = [
  {
    title: "Understand",
    description: "Turn difficult topics into simple explanations.",
  },
  {
    title: "Practice",
    description: "Generate quizzes, questions and exams from your material.",
  },
  {
    title: "Revise",
    description: "Create structured notes and flashcards in seconds.",
  },
] as const;

export const VALUE_PROPS = [
  {
    title: "Free to start",
    description: "No card required",
  },
  {
    title: "Instant AI insights",
    description: "Summarize, ask, and quiz from your PDFs",
  },
  {
    title: "Built for students",
    description: "Learn faster without any confusion",
  },
] as const;

export const SHOWCASE = {
  understand: {
    eyebrow: "01 — Understand",
    title: "Ask anything. Get answers that point to the page.",
    body: "Chat with your document in plain language. Socrate explains difficult passages step by step and cites the exact section it drew from, so you can always check the source.",
  },
  practice: {
    eyebrow: "02 — Practice",
    title: "Quiz yourself before the exam does.",
    body: "Socrate turns your material into questions drawn from what you uploaded. Answering them is how knowledge sticks, and every wrong answer shows you exactly where to look next.",
  },
  revise: {
    eyebrow: "03 — Revise",
    title: "Notes worth revising from.",
    body: "Generate structured study notes in one click: key concepts, definitions, and summaries in a clean outline. Download them as a PDF to review offline or print before the exam.",
  },
} as const;

export const JOURNEY = [
  {
    title: "Upload",
    lead: "Bring your study material",
    description:
      "Drop in textbooks, lecture slides, papers, or your own notes. Socrate reads every page.",
    tags: ["PDFs"],
  },
  {
    title: "Understand",
    lead: "Ask questions, search PDFs and get explanations",
    description:
      "Plain-language answers that cite the page they came from, so you can always check the source.",
    tags: ["AI Chat", "Search"],
  },
  {
    title: "Practice",
    lead: "Generate quizzes, questions and exam-style tests",
    description:
      "Test yourself on your own material and see exactly where you went wrong.",
    tags: ["Quizzes", "Exams"],
  },
  {
    title: "Revise",
    lead: "Create notes and flashcards and review key concepts",
    description:
      "Structured notes and flashcards you can review right up to exam day.",
    tags: ["Notes", "Flashcards"],
  },
] as const;

export const TOOLS = [
  "PDFs",
  "AI Chat",
  "Notes",
  "Search",
  "Quizzes",
  "Flashcards",
  "Exams",
] as const;

export const AUDIENCES = [
  {
    title: "Students",
    description:
      "Turn lecture slides and textbook chapters into explanations, practice questions, and revision notes ahead of every exam.",
  },
  {
    title: "Researchers",
    description:
      "Get through dense papers faster. Ask about methods and findings, and get answers tied back to the exact section.",
  },
  {
    title: "Lifelong learners",
    description:
      "Pick up a new subject from books and reports on your own schedule, with a tutor that never runs out of patience.",
  },
] as const;

export type Feature = {
  /** Anchor on /features. */
  id: string;
  title: string;
  /** One line for the overview grid. */
  summary: string;
  /** What it does and why it's useful. */
  body: readonly string[];
  howTo: string;
  problem: string;
  useCases: readonly string[];
};

/** /features — one section per feature, in study order: understand, practise, revise. */
export const FEATURES: readonly Feature[] = [
  {
    id: "upload",
    title: "Upload your notes and PDFs",
    summary:
      "Bring textbooks, lecture slides, papers or your own notes. Socrate reads every page.",
    body: [
      "Everything in Socrate starts with your own material. Drag in a PDF — a textbook chapter, exported lecture slides, a research paper, a past paper or notes you've typed up — and Socrate reads every page and keeps track of where each passage sits.",
      "That page-by-page map is what makes the rest of the platform trustworthy: every explanation, quiz question and note can point back to the exact place it came from. PDF is supported today; DOCX, PPTX and EPUB support is in progress.",
    ],
    howTo:
      "Upload one file per topic, chapter or lecture so each study session stays focused, and generate quizzes, flashcards and practice exams from each one. The free plan needs no card; see the pricing page for what each plan includes.",
    problem:
      "Study material ends up scattered across slides, handouts and textbooks. Keeping it in one place means you search, ask and revise from the same source instead of juggling tabs and folders.",
    useCases: [
      "Lecture slides exported to PDF",
      "Textbook chapters and course readers",
      "Research papers and reports",
      "Your own notes, saved as a PDF",
    ],
  },
  {
    id: "explanations",
    title: "AI explanations that cite the source page",
    summary:
      "Ask in plain language and get answers that point to the exact page they came from.",
    body: [
      "Ask about your document the way you'd ask a tutor: why does this step follow from the last one, what does this paragraph mean in simpler words, how are these two terms different? Socrate answers from the material you uploaded, explains difficult passages step by step, and cites the page and section it drew from.",
      "If your document doesn't contain the answer, Socrate says so rather than guessing. That's the difference between studying with AI and studying with a chatbot that sounds confident.",
    ],
    howTo:
      "Read a section, then ask about whatever didn't land. Open the cited page to check the answer against the original, and keep asking follow-up questions until you could explain the idea in your own words.",
    problem:
      "General-purpose AI can be fluent and wrong, and a wrong definition you memorise costs marks in the exam. Page citations make every answer checkable in seconds.",
    useCases: [
      "Untangling a dense textbook paragraph",
      "Filling the gaps when lecture slides skip steps",
      "Checking you've understood the method section of a paper",
    ],
  },
  {
    id: "search",
    title: "Search inside your PDFs",
    summary:
      "Find what you need by meaning, not just exact words, across long documents.",
    body: [
      "Smart search looks through your documents by meaning. A search for “how cells make energy” can surface the section on cellular respiration even if those exact words never appear on the page.",
      "It makes long PDFs far easier to study from: a 300-page textbook becomes something you can query, not just scroll.",
    ],
    howTo:
      "Use search when you know a topic is in there somewhere but not where — before an open-book test, while writing an essay, or when a quiz question sends you back to the material.",
    problem:
      "Ctrl+F only finds exact words. When you can't remember the term the author used, searching by meaning still gets you to the right page.",
    useCases: [
      "Finding a definition in a long textbook",
      "Locating evidence for an essay or assignment",
      "Going back to a topic you got wrong in a quiz",
    ],
  },
  {
    id: "quizzes",
    title: "AI quiz generator and exam practice",
    summary:
      "Generate quizzes and exam-style questions from your own material.",
    body: [
      "Socrate's AI quiz generator turns what you uploaded into questions — quick multiple-choice checks after a lecture, or exam-style practice when a test is coming up.",
      "Every question is drawn from your document, so you're tested on your course rather than on whatever a generic question bank happens to cover. When you get one wrong, Socrate shows you where in the material to look next.",
    ],
    howTo:
      "Quiz yourself after each study session, not only the week before the exam. Answer from memory first, then review the questions you missed and go back to the pages they point to.",
    problem:
      "Re-reading feels productive but mostly builds familiarity. Answering questions makes you retrieve the material, which is what makes it stick — and it shows you what you don't know while there's still time to fix it.",
    useCases: [
      "Exam preparation for school and university courses",
      "Checking your understanding after a lecture",
      "Finding weak topics before a test",
    ],
  },
  {
    id: "flashcards",
    title: "Flashcards from your material",
    summary:
      "Turn key terms, definitions and concepts into flashcards for quick review.",
    body: [
      "Socrate creates flashcards from your material: key terms, definitions and concepts, one idea per card. Because they come from your own document, the wording matches what your course actually uses.",
    ],
    howTo:
      "Use flashcards for short, frequent reviews — between classes, on the commute, or for ten minutes before bed. Say the answer out loud before you flip a card, and come back to the ones you miss.",
    problem:
      "Writing flashcards by hand often takes longer than reviewing them. Generating them from the source lets you spend that time practising recall instead.",
    useCases: [
      "Vocabulary, definitions and formulas",
      "Memory-heavy subjects like anatomy, law and languages",
      "Last-minute review before an exam",
    ],
  },
  {
    id: "notes",
    title: "AI notes you can export",
    summary:
      "Structured study notes in one click, downloadable as a formatted PDF.",
    body: [
      "Generate structured notes from any document in one click: key concepts, definitions and summaries laid out as a clean outline.",
      "Download your AI notes as a formatted PDF to review offline, print before the exam, or share with a study group. Markdown and DOCX export are on the way.",
    ],
    howTo:
      "Generate notes for a chapter before you read it to see the shape of the topic, then come back to them for revision. Print the PDF if you prefer revising on paper.",
    problem:
      "Turning a long chapter into notes can take an evening. Socrate gives you a structured starting point in seconds, so your time goes into understanding the material rather than copying it out.",
    useCases: [
      "A revision sheet for each topic",
      "Catching up on a missed lecture",
      "Summarising a long paper before a seminar",
    ],
  },
];

export type FaqItem = {
  q: string;
  a: string;
  /** Shown on the homepage. The full list lives on /faq. */
  featured?: boolean;
};

/** "Week (₹99 for 7 days) and Pro (₹399 for 30 days)" */
export function paidPlansPhrase(plans: SitePlan[]): string {
  const parts = paidPlans(plans).map((plan) => `${plan.name} (${priceForPeriod(plan)})`);
  if (parts.length <= 1) return parts.join("");
  return `${parts.slice(0, -1).join(", ")} and ${parts[parts.length - 1]}`;
}

/**
 * "What does Unlimited* mean?" — for each paid plan on fair use, from its
 * limits (lib/plans.ts), so the numbers can't drift from /pricing. None
 * when no plan is on fair use.
 */
export function fairUseFaq(plans: SitePlan[]): FaqItem[] {
  const fair = paidPlans(plans).filter(hasFairUse);
  if (fair.length === 0) return [];
  const names = fair.map((plan) => plan.name).join(" and ");
  const note = fairUseNote(fair[0])!.replace(/^\*/, "");
  const support = fair.some((plan) => plan.prioritySupport)
    ? ` ${names} also includes priority support: email ${SITE.prioritySupportEmail} with [Pro] in the subject and it's answered first.`
    : "";
  return [
    {
      q: `What does "Unlimited*" mean on ${names}?`,
      a: `${names} has no monthly cap on quizzes, flashcard decks or practice exams. ${note} If you reach it, you can keep studying with chat and notes, and make more after midnight.${support}`,
    },
  ];
}

/**
 * The full FAQ, as shown on /faq and marked up there as FAQPage. Answers
 * that state a price or a limit are built from the plans the page read
 * (lib/plans.ts), so they can't drift from /pricing.
 */
export function getFaqs(plans: SitePlan[]): FaqItem[] {
  const free = freePlan(plans);
  const paid = paidPlansPhrase(plans);

  return [
    {
      q: "What file types are supported?",
      a: `Currently we support ${SITE.supportedUploads.now.join(", ")} files of any size. Support for ${SITE.supportedUploads.inProgress.join(", ")} is in progress.`,
      featured: true,
    },
    {
      q: "How accurate is the AI?",
      a: "Socrate answers only from the document you uploaded and cites the section it drew from, so you can check any claim against the source rather than taking it on trust.",
      featured: true,
    },
    {
      q: "Can I use it on mobile?",
      a: "Yes. Socrate works on phones and tablets in the browser. A native app is coming.",
    },
    {
      q: "Is my data private?",
      a: PRIVACY_CLAIM,
      featured: true,
    },
    ...(free
      ? [
          {
            q: "What does the Free plan include?",
            a: `Free includes ${allowanceSentence(free)}, with no card required.${paid ? ` ${paid} raise those limits.` : ""}`,
            featured: true,
          },
        ]
      : []),
    ...fairUseFaq(plans),
    {
      q: "How does paying for a plan work?",
      a: `You pay once for one period of a plan${paid ? `: ${paid}` : ""}. Prices include taxes. Payments are handled securely by Razorpay — card, UPI, net banking and wallets all work. Nothing is charged again unless you choose to renew.`,
    },
    {
      q: "Do plans renew automatically?",
      a: "No. Each payment covers one period, and nothing renews by itself. In the last 7 days of your plan you can renew from the pricing page; the new period starts when the current one ends, so you don't lose any days. If you started a recurring subscription earlier, it keeps renewing until you cancel it.",
    },
    {
      q: "Can I upgrade or cancel?",
      a: "Upgrading to a higher plan takes effect straight away. There's nothing to cancel on a one-time payment — your plan simply ends at the end of the period you paid for. Recurring subscriptions started earlier can be cancelled from Settings → Plan & billing and stay active until the end of the paid period.",
    },
    {
      q: "What if a payment fails?",
      a: "Nothing is charged and your plan doesn't change — just try again at checkout, with the same method or another one. If money left your account for a payment that didn't go through, it's refunded automatically.",
    },
    {
      q: "How do I use a coupon code?",
      a: COUPON_ANSWER,
    },
    {
      q: "What's the note download format?",
      a: "Notes download as formatted PDFs. Markdown and DOCX export are on the way.",
    },
    {
      q: "Do you offer student discounts?",
      a: STUDENT_DISCOUNT_ANSWER,
    },
  ];
}

/**
 * The questions on /pricing (marked up there as FAQPage). Where a question
 * also appears on /faq, the answer is the same text.
 */
export function getPricingFaqs(plans: SitePlan[]): FaqItem[] {
  const free = freePlan(plans);
  const all = getFaqs(plans);
  const answer = (q: string) => all.find((faq) => faq.q === q)?.a ?? "";

  return [
    ...(free
      ? [
          {
            q: "Is there a free plan?",
            a: `Yes. Free includes ${allowanceSentence(free)}, with no card required.`,
          },
        ]
      : []),
    ...fairUseFaq(plans),
    { q: "Do plans renew automatically?", a: answer("Do plans renew automatically?") },
    {
      q: "Which payment methods can I use?",
      a: "Payments are handled securely by Razorpay — card, UPI, net banking and wallets all work. Prices are in INR and include taxes.",
    },
    { q: "Do you offer student discounts?", a: STUDENT_DISCOUNT_ANSWER },
    { q: "How do I use a coupon code?", a: COUPON_ANSWER },
  ];
}

/** Word for word wherever the site talks about privacy (FAQ, /about, llms.txt). */
export const PRIVACY_CLAIM =
  "Your documents are encrypted in transit and at rest, and are never used to train models. You can delete any file from your dashboard at any time.";

export const COUPON_ANSWER =
  "At checkout, choose \"Have a coupon code?\" and enter it before you pay. You'll see the discounted price before you pay, and the discount applies to that payment.";

export const STUDENT_DISCOUNT_ANSWER =
  "There's no separate student discount at the moment. Socrate is priced for students, you can start on the Free plan with no card, and if you have a coupon code you can apply it at checkout.";

export const CONTACT_CHANNELS = [
  {
    label: "Email",
    value: SITE.supportEmail ?? "",
    href: `mailto:${SITE.supportEmail}`,
    description:
      "Account help, billing, uploads that won't process, and data export or deletion.",
  },
  {
    label: "Response time",
    value: "Within 48 hours",
    description: "Monday to Friday. Weekend messages are answered Monday.",
  },
] as const;

export const CONTACT_TOPICS = [
  "General question",
  "Bug report",
  "Billing or subscription",
  "Student discount",
  "Partnership",
] as const;
