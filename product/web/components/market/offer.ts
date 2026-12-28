import { emptyPage, type Page } from '@hrizzup/page';
import { offer } from '@/content/words/offer.ts';

/** How a page looks, without anything of its owner's: a photo behind it is theirs, and only its colours go along. */
export function lookAlone({ ground, ...look }: Page['look']): Page['look'] {
  const { file, ...rest } = ground;
  return { ...look, ground: file || rest.sort === 'photo' ? { sort: 'plain' } : rest };
}

/** That look on a page that says nothing about anybody: what whoever takes it gets to see. */
export function onNobody({ look }: Pick<Page, 'look'>): Page {
  const { sample } = offer;
  const thing = (id: string, is: string, fill: Page['things'][number]['fill'], band: string) => ({
    id: `t_offer${id}`,
    band,
    is,
    ver: 1,
    fill,
    look: {},
  });
  return {
    ...emptyPage('person', sample.name),
    look: lookAlone(look),
    bands: [
      { id: 'b_offer1', room: '', way: 'one' },
      { id: 'b_offer2', room: '', way: 'one', ground: { sort: 'plain', is: 'accent' } },
    ],
    things: [
      thing('1', 'own/title', { text: sample.name, under: sample.line }, 'b_offer1'),
      thing('2', 'own/words', { text: sample.words }, 'b_offer1'),
      thing(
        '3',
        'own/list',
        {
          title: sample.list,
          items: sample.items.map((name, at) => ({ id: `i_offer${at}`, name })),
        },
        'b_offer2',
      ),
    ],
  };
}

/** The page somebody most likely means: the one of their own they touched last. Gifts and examples aren't theirs to give away. */
export const ownPages = <P extends { sort: string; touched: string }>(pages: readonly P[]): P[] =>
  pages
    .filter(({ sort }) => sort === 'mine')
    .toSorted((a, b) => b.touched.localeCompare(a.touched));
