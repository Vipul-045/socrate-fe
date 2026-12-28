/**
 * While SITE.chatCitesPages is false, no published page may say that a chat
 * answer or a quiz explanation cites, shows or links to a page or section.
 * scripts/seo-check.mts runs this over every published page (text, metadata
 * and markup) and llms.txt, one block of copy at a time.
 *
 * It fails closed: any mention of citing, and any sentence that ties an answer
 * to the page or section it came from, is a claim unless ALLOWED says it isn't.
 */
const CLAIMS = [
  /\b(?:cit(?:e[sd]?|ing|ations?)|page-cited)\b/i,
  // "the page it came from", "the section it used", "the pages behind the questions"
  /\b(?:pages?|sections?)\b(?: and \w+)?,? (?:of your \w+ )?(?:that )?(?:it|they|each|every|the answer)\b[^,;:]{0,25}\b(?:came|comes?|used?|drew|drawn|points?|refers?)\b/i,
  /\b(?:pages?|sections?) (?:behind|they point to)\b/i,
  // "points back to the page", "shows you the exact section", "links to the passage"
  /\b(?:points?|pointing|links?|linked|links back|tied|jumps?|takes you|sends? you|shows? you|refers?)\b[^.;:]{0,25}\b(?:to|the)\b[^.;:]{0,30}\b(?:pages?|sections?|passages?|exact place)\b/i,
  // "points to where in the PDF the answer came from", "shows you where to look"
  /\b(?:points?|shows?|see|tracks?|track of)\b[^.;:]{0,20}\bwhere (?:in|to look|each passage|the answer|it came)\b/i,
  // "the page and section", "the exact pages", a sample "p. 142"
  /\b(?:pages? and sections?|exact pages?|pp?\. ?\d+)\b/i,
  // "page references", "page numbers", "the source page"
  /\b(?:page (?:references?|numbers?)|source (?:pages?|sections?))\b/i,
];

const ALLOWED = [
  // What is true today.
  /\bdoesn['’]t cite pages\b/i,
  /^notes made from a pdf can include page references\b/i,
  // A question in an FAQ; its answer is checked on its own.
  /^(?:do|does)\b[^?]*\bcite sources\b[^?]*\?$/i,
  // Comparison tables: the row's name, and what the other product does.
  /^(?:answers cite your sources|citations)$/i,
  /["“”]clear in-line citations["“”]/i,
  /\bcitations back to your original materials\b/i,
  /\bpage citations aren['’]t mentioned\b/i,
  // The comparison pages' own sources.
  /\blinks to (?:Knowt|Google|StudyFetch)['’]s pages\b/i,
];

/** The sentences in one block of copy that claim an answer cites its page. */
export function citationClaims(block: string): string[] {
  return block
    .split(/(?<=[.!?])(?<!\bpp?\.)\s+/)
    .map((sentence) => sentence.trim())
    .filter((sentence) => CLAIMS.some((re) => re.test(sentence)) && !ALLOWED.some((re) => re.test(sentence)));
}
