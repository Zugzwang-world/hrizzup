export type Piece = { at: number; says: string; url?: URL };

const LINK = /\bhttps?:\/\/[^\s<>"']+|\bwww\.[^\s<>"']+\.[a-z]{2,}[^\s<>"']*/gi;

/** A message in pieces: its words, and the web addresses among them. */
export function pieces(text: string): Piece[] {
  const found: Piece[] = [];
  let from = 0;
  for (const hit of text.matchAll(LINK)) {
    // The full stop after an address belongs to the sentence.
    const said = hit[0].replace(/[.,;:!?)\]]+$/, '');
    let url: URL;
    try {
      url = new URL(/^https?:/i.test(said) ? said : `https://${said}`);
    } catch {
      continue;
    }
    if (hit.index > from) found.push({ at: from, says: text.slice(from, hit.index) });
    found.push({ at: hit.index, says: said, url });
    from = hit.index + said.length;
  }
  if (from < text.length) found.push({ at: from, says: text.slice(from) });
  return found;
}
