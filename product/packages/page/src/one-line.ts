/** What nobody sees in a text, but for the joiner and the two marks that emoji are made with. */
const UNSEEN =
  /(?![\u200d\ufe0e\ufe0f])[\p{Cc}\p{Cf}\p{Co}\p{Cs}\p{Default_Ignorable_Code_Point}]/gu;
/** A joiner that joins nothing, and a mark after another. */
const STRAY =
  /^\u200d+|\u200d+$|(?<=[ -~\u200d])\u200d|\u200d(?=[ -~])|(?<=[\ufe0e\ufe0f])[\ufe0e\ufe0f]/gu;

/**
 * A name as the database keeps one (`common.one_line`): in one line, without what nobody sees, and without a space at either end,
 * which a phone's keyboard adds by itself.
 */
export const oneLine = (text: string): string =>
  text.replace(/\s+/gu, ' ').replace(UNSEEN, '').replace(STRAY, '').replace(/ {2,}/g, ' ').trim();
