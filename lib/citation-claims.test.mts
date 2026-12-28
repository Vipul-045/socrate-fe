// Unit tests for the "chat answers cite pages" check seo-check runs while
// SITE.chatCitesPages is false.
// Run: npm test (node --test; Node strips the types itself).

import { test } from "node:test";
import assert from "node:assert/strict";

import { citationClaims } from "./citation-claims.ts";

test("the wordings the site used to have are caught", () => {
  for (const claim of [
    "Upload your PDFs and notes, get explanations that cite the page, then practise.",
    "Chat with a PDF, with Page Citations",
    "AI-powered, page-cited answers are one capability within it.",
    "Every review points back to the section it used.",
    "Each explanation points back to the section of your PDF it came from.",
    "Get answers that point to the exact page they came from.",
    "Then review every answer with the section it came from.",
    "Socrate answers with the page and section it used, so you can check it.",
    "Go back to the pages behind the questions you missed.",
    "Ask about methods and findings, and get answers tied back to the exact section.",
    "Go back to the pages they point to.",
    "Page citations make an answer from a PDF checkable in seconds.",
    "AI explanations that cite the source page",
    "Socrate explains difficult passages step by step, and points to where in the PDF the answer came from.",
    "When you get one wrong, Socrate shows you where in the material to look next.",
    "Socrate reads every page and keeps track of where each passage sits.",
    "You go back to the exact pages you missed.",
    "Yes, the page and section, for PDFs",
    "p. 142 · §6.3",
  ]) {
    assert.deepEqual(citationClaims(claim), [claim]);
  }
});

test("new wordings of the same claim are caught", () => {
  for (const claim of [
    "Every answer links to the page in your PDF.",
    "Socrate shows you the section each answer came from.",
    "Answers come with page numbers.",
    "Chat answers include page references.",
    "Open the source page in one tap.",
  ]) {
    assert.deepEqual(citationClaims(claim), [claim]);
  }
});

test("only the claiming sentence of a block is returned", () => {
  assert.deepEqual(citationClaims("Ask in plain language. Answers cite the page. Then take a quiz."), ["Answers cite the page."]);
});

test("what is true today, and what other products do, passes", () => {
  for (const copy of [
    "No. Chat doesn't cite pages yet. Notes made from a PDF can include page references.",
    "Not yet: chat doesn't cite pages. Notes made from a PDF can include page references",
    "You want in-line citations in every answer; Socrate's chat doesn't cite pages yet.",
    "Does Socrate cite sources like NotebookLM?",
    "Answers cite your sources",
    'Yes, "clear in-line citations"',
    'Yes ("Chat Tutor"); page citations aren\'t mentioned',
    "This page compares the two, with links to Knowt's pages and the date we last checked them.",
    "Check the answer against the original passage.",
    "Socrate reads every page.",
    "Select the sections an exam covers and take a timed practice exam, then review every answer.",
    "If your document doesn't cover it, Socrate says so and labels any general explanation it adds.",
  ]) {
    assert.deepEqual(citationClaims(copy), []);
  }
});
