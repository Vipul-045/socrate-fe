// Unit tests for the upload claims seo-check refuses on a published page.
// Run: npm test (node --test; Node strips the types itself).

import { test } from "node:test";
import assert from "node:assert/strict";

import { staleClaims } from "./stale-claims.ts";

test("each outdated upload claim is caught, in the wordings the site has used", () => {
  assert.deepEqual(staleClaims("Socrate is PDF only."), ["PDF only"]);
  assert.deepEqual(staleClaims("A PDF-only study tool"), ["PDF only"]);
  assert.deepEqual(staleClaims("PDF (DOCX, PPTX and EPUB in progress)"), ["DOCX in progress"]);
  assert.deepEqual(staleClaims("DOCX, PPTX, EPUB support is in progress."), ["DOCX in progress"]);
  assert.deepEqual(staleClaims("Currently we support PDF files of any size."), ["any size"]);
  assert.deepEqual(staleClaims("Free plan: 3 PDFs a month"), ["3 PDFs"]);
  assert.deepEqual(staleClaims("three free PDFs a month"), ["3 PDFs"]);
});

test("the current wording, DOCX export and other formats' progress pass", () => {
  assert.deepEqual(staleClaims("PDF and Word files up to 100 MB each. PowerPoint and EPUB support is in progress."), []);
  assert.deepEqual(staleClaims("Markdown and DOCX export are on the way."), []);
  assert.deepEqual(staleClaims("13 PDFs"), []);
});
