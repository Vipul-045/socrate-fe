import { LEGAL_UPDATED } from "@/lib/content";
import { LegalPage, type LegalSection } from "@/components/site/legal-page";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Privacy Policy",
  description:
    "What data Socrate collects, why we collect it, how we use and protect your uploaded documents, and how to ask for your data to be exported or deleted.",
  path: "/privacy",
});

const sections: LegalSection[] = [
  {
    title: "Data we collect",
    items: [
      {
        label: "Account information:",
        text: "When you sign up via Google or email, we receive your name, email address, and profile picture. We store this to identify your account.",
      },
      {
        label: "Uploaded documents:",
        text: "Files you upload are stored securely and used solely to power your AI study sessions. You can delete them at any time from your dashboard.",
      },
      {
        label: "Usage data:",
        text: "We track events like document uploads, chat sessions, and notes exports. This helps us understand what's working and what to improve. No keystroke logging, no browsing history.",
      },
      {
        label: "Payment data:",
        text: "Payments are processed by Razorpay. We do not store your card number or full payment details. We receive only a confirmation of payment status and your subscription tier.",
      },
    ],
  },
  {
    title: "How we use it",
    items: [
      {
        label: "To provide the service:",
        text: "Your documents and chat history are used to power the AI tutor experience.",
      },
      {
        label: "To improve Socrate:",
        text: "Aggregated, anonymised usage data helps us prioritise features and fix bugs.",
      },
      {
        label: "To communicate with you:",
        text: "We may send transactional emails (receipts, password resets). We will not spam you.",
      },
    ],
  },
  {
    title: "Data sharing",
    items: [
      {
        label: "We don't sell your data.",
        text: "Full stop. We share data only with sub-processors needed to run the service (e.g. OpenAI for AI responses, Razorpay for payments, Cloudflare for storage).",
      },
      {
        label: "Legal requirements:",
        text: "We may disclose data if required by law, but we'll notify you unless legally prohibited from doing so.",
      },
    ],
  },
  {
    title: "Data retention",
    items: [
      {
        label: "Your documents:",
        text: "Stored for as long as your account is active. Deleted immediately upon your request.",
      },
      {
        label: "Account data:",
        text: "Retained for 30 days after account deletion, then permanently erased.",
      },
    ],
  },
  {
    title: "Your rights",
    items: [
      {
        label: "Access & export:",
        text: "You can request a copy of all data we hold about you at any time.",
      },
      {
        label: "Deletion:",
        text: "You can delete your account and all associated data from Settings → Account.",
      },
      {
        label: "Correction:",
        text: "You can update your name and email directly from your profile.",
      },
    ],
  },
  {
    title: "Contact",
    items: [
      {
        label: "Questions?",
        text: "Email us at socratedotin@gmail.com — we respond within 48 hours.",
      },
    ],
  },
];

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      updated={LEGAL_UPDATED.privacy}
      intro="This policy explains what data Socrate collects, why we collect it, and how we use it. We've written it in plain English — no legal walls."
      sections={sections}
    />
  );
}
