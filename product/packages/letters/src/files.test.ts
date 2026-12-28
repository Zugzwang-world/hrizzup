import { expect, it } from 'vitest';
import { fetchSet as inBrowser } from './files.browser.ts';
import { fetchSet as onServer } from './files.ts';
import { SET_NAMES } from './sets.ts';

it('has the same letterings in a browser and on the server, where nothing waits for them', async () => {
  for (const name of SET_NAMES) {
    const here = onServer(name) as PromiseLike<unknown> & { status?: string; value?: unknown };
    expect(here.status).toBe('fulfilled');
    expect(await inBrowser(name)).toEqual(here.value);
    expect(await here).toMatchObject({ name });
  }
});
