import { goesOf } from './lexicon.ts';
import type { Json, ListLike, RecipeLike, RecordLike, ShelfLike } from './page.ts';

/**
 * Whether a person's list may go into a piece of the shelf. The shelf's own package does the pouring;
 * the brain only has to know that it would work, and where the pointer to the list goes.
 */

/** Seven of ten lines must have what the piece needs, so that it looks meant. */
const ENOUGH = 0.7;

type ListRecipe = Omit<RecipeLike, 'takes'>;

/** What the shelf knows of a piece: its whole record when that is there, else its short card. */
export function onShelf(shelf: ShelfLike | undefined, is: string, ver?: number) {
  return shelf?.get(is, ver) ?? shelf?.cards.find((card) => card.key === is);
}

function listRecipes(card: RecordLike, shelf: ShelfLike | undefined): readonly ListRecipe[] {
  if (card.lists) return card.lists;
  const recipes = card.recipes ?? shelf?.get(card.key, card.version)?.recipes ?? [];
  return recipes.filter((recipe) => recipe.takes === 'list');
}

function carries(list: ListLike, recipe: ListRecipe): boolean {
  const many = list.items.length;
  if (many < (recipe.least ?? 1) || many > (recipe.most ?? 60)) return false;
  return (recipe.needs ?? []).every((need) => {
    const have = list.items.filter((item) => item[need] !== undefined && item[need] !== '').length;
    return have >= Math.ceil(many * ENOUGH);
  });
}

/** The way a list goes into this piece, or nothing when it would look empty, cut off or wrong. */
export function recipeFor(
  card: RecordLike,
  list: ListLike,
  shelf?: ShelfLike,
): ListRecipe | undefined {
  const said = [list.name, ...list.items.map((item) => item.name)];
  const pictured = list.items.every((item) => item.picture);
  if (!pictured && !isAbout(card.bound, said)) return undefined;
  return listRecipes(card, shelf).find((recipe) => carries(list, recipe));
}

/** Some pieces show bread, records or a dog of their own: they are only right for somebody's bread. */
export function isAbout(bound: readonly string[] | undefined, said: readonly string[]): boolean {
  if (!bound?.length) return true;
  const text = said.join(' ').toLowerCase();
  const lives = goesOf(said);
  return (
    bound.some((word) => text.includes(word.toLowerCase())) ||
    goesOf(bound).some((life) => lives.includes(life))
  );
}

/** The fill that points to the list: `words/rows` becomes `{ words: { rows: … } }`. */
export function pointer(list: ListLike, recipe: ListRecipe): Json {
  const from = { $from: `lists/${list.id}`, as: recipe.as };
  const [group = 'list', name] = recipe.to.split('/');
  return name === undefined ? { [group]: from } : { [group]: { [name]: from } };
}
