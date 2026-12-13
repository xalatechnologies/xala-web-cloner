/**
 * FAQ answers may contain markdown links for the visible page.
 * JSON-LD keeps the label only, so a path such as /transparens never
 * lands in the schema text.
 */
export function faqAnswerPlain(answer: string): string {
  return answer.replace(/\[([^\]]*)\]\([^)]*\)/g, '$1');
}
