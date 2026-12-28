import { emptyPage, filesOf } from '@hrizzup/page';
import type { Start } from '../open.ts';
import { oneLetter, radioBench, threeElements } from './pages.ts';
import { tryFiles } from './pictures.ts';

const start = (page: Start['page']): Start => ({
  rev: 0,
  page,
  steps: [],
  files: Object.fromEntries(
    filesOf(page).flatMap((id) => (tryFiles[id] ? [[id, tryFiles[id]]] : [])),
  ),
});

/** What a page can begin with. */
export const starts: Readonly<Record<string, Start>> = {
  radio: start(radioBench),
  letter: start(oneLetter),
  empty: start(emptyPage('person', 'My page')),
};

/** Every page that can be tried by its address. The one with elements is no start to choose yet: it needs their files. */
export const trials: Readonly<Record<string, Start>> = { ...starts, oven: start(threeElements) };
