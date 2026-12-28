import { emptyPage } from '@hrizzup/page';
import { expect, it } from 'vitest';
import { still } from './still.ts';

it('shows the page the server drew, and changes nothing', () => {
  const page = emptyPage('person', 'Mali');
  const draft = still('p_1', { page, files: {}, steps: [], rev: 4 });
  expect(draft).toMatchObject({ id: 'p_1', page, rev: 4, canUndo: false, isClosed: false });
  expect(draft.do([{ do: 'set', at: 'name', to: 'Noi' }], 'Changed the name')).toBeNull();
  draft.undo();
  expect(draft.page).toBe(page);
  // Somebody who listens can stop listening.
  expect(() => draft.on(() => {})()).not.toThrow();
});
