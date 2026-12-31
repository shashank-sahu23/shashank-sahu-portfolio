// Finds the prepared answer that fits a question best. Used by the page and by the tests.
export function match<T extends { words: string[] }>(question: string, entries: T[]): T | null {
  const text = ' ' + question.toLowerCase().replace(/[^\p{L}\p{M}\p{N}.\-é]+/gu, ' ') + ' ';
  // Only Shashank can answer these.
  if (/\b(price|pricing|cost|costs|rate|rates|salary|ctc|compensation|notice period|available|availability|discount|guarantee)\b/.test(text)) return null;
  let best: T | null = null, score = 0;
  for (const entry of entries) {
    const points = entry.words.reduce((sum, word) => sum + (text.includes(' ' + word + ' ') ? 1 + word.length / 12 : 0), 0);
    if (points > score) { best = entry; score = points; }
  }
  return best;
}
