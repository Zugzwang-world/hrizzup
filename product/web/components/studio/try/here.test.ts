import { applied, four } from '@hrizzup/remix';
import { shelf } from '@hrizzup/shelf/all';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { openHere } from './here.ts';
import { trialId } from './ids.ts';
import { starts } from './starts.ts';

const nothing = () => undefined;
beforeAll(() => {
  const on = { addEventListener: nothing, removeEventListener: nothing };
  vi.stubGlobal('window', on);
  vi.stubGlobal('document', { ...on, visibilityState: 'visible' });
});
afterAll(() => vi.unstubAllGlobals());

describe('a page to try things on', () => {
  it('takes an element from the shelf, and brings it back after it was taken off', async () => {
    const start = starts.radio;
    if (!start) throw new Error('no page');
    const draft = await openHere(trialId('radio'), start);
    await draft.ready;
    const refused: string[] = [];
    draft.on((news) => {
      if (news.what === 'says') refused.push(news.says);
    });
    const page = () => {
      if (!draft.page) throw new Error('no page');
      return draft.page;
    };
    const was = page().things.length;
    const ways = four(page(), shelf, 't_radio004', { files: start.files }).filter((way) =>
      applied(page(), way.ops).things.some(({ is }) => is.startsWith('small/')),
    );
    expect(ways.length).toBeGreaterThan(0);
    for (const way of ways) {
      draft.do([...way.ops], way.says, { now: true });
      await draft.sync();
      const put = page().things.find(({ is }) => is.startsWith('small/'));
      expect(put, way.label).toBeDefined();
      draft.do([{ do: 'cut', at: `things/${put?.id}` }], 'Took it off', { now: true });
      await draft.sync();
      expect(page().things.length).toBeLessThan(was + 1);
      draft.undo();
      await draft.sync();
      expect(page().things.find(({ id }) => id === put?.id)?.is).toBe(put?.is);
      draft.undo();
      await draft.sync();
      expect(page()).toEqual(start.page);
    }
    expect(refused).toEqual([]);
    draft.close();
  });
});
