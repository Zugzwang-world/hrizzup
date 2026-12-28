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

/** What the pages to try begin with. */
export const starts: Readonly<Record<string, Start>> = {
  radio: start(radioBench),
  letter: start(oneLetter),
  oven: start(threeElements),
  empty: start(emptyPage('person', 'My page')),
};
