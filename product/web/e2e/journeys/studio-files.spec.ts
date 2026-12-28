import { emptyPage, type FileFacts, newId } from '@hrizzup/page';
import { expect, test } from '@playwright/test';

/**
 * Journey: a photo goes onto a page, on every pull request's preview and in both engines. The browser names it, puts it straight
 * into the bucket (another address, so the bucket has to let our site in), and reads back every width our server made of it. The
 * unit tests show each step on a folder; only this shows that a browser and the real bucket agree.
 */

test.skip(
  () => ['production', 'staging'].includes(process.env.SCREEN_CHECK_ENVIRONMENT ?? ''),
  'It writes, so the checks run it on previews',
);

type Read = { url: string; status: number; type: string | null; kept: string | null; wide: number };

test('a photo is sent to the bucket and read back in every width', async ({ page }) => {
  // Any page of ours that asks for little: what matters is the address the browser sends from.
  await page.goto('/terms');
  const { put, facts, read } = await page.evaluate(
    async ({ start, file }) => {
      const call = async (name: string, input: object) => {
        const answer = await fetch(`/api/studio/${name}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(input),
        });
        const body = await answer.json();
        if (!body.ok) throw new Error(`${name}: ${answer.status} ${JSON.stringify(body)}`);
        return body;
      };
      const canvas = Object.assign(document.createElement('canvas'), { width: 1600, height: 1200 });
      const pen = canvas.getContext('2d') as CanvasRenderingContext2D;
      for (const [at, colour] of ['#b5432a', '#e9dfca', '#2f5d50', '#1c1b19'].entries()) {
        pen.fillStyle = colour;
        pen.fillRect(at * 400, 0, 400, 1200);
      }
      const photo = await new Promise<Blob | null>((done) => {
        canvas.toBlob(done, 'image/jpeg', 0.9);
      });
      if (!photo) throw new Error('No photo');

      const { id } = await call('page.start', { page: JSON.parse(start) });
      const sent = await call('files.send', {
        id,
        file,
        sort: 'picture',
        bytes: photo.size,
        type: photo.type,
      });
      const { status } = await fetch(sent.put.url, {
        method: 'PUT',
        headers: sent.put.headers,
        body: photo,
      });
      const { file: facts } = (await call('files.done', { id, file })) as { file: FileFacts };
      const read: Read[] = await Promise.all(
        (facts.sizes ?? []).map(async ([, url]) => {
          const answer = await fetch(url);
          const picture = new Image();
          picture.src = URL.createObjectURL(await answer.blob());
          await picture.decode();
          return {
            url,
            status: answer.status,
            type: answer.headers.get('content-type'),
            kept: answer.headers.get('cache-control'),
            wide: picture.naturalWidth,
          };
        }),
      );
      return { put: { status, elsewhere: !sent.put.url.startsWith('/') }, facts, read };
    },
    { start: JSON.stringify(emptyPage('person', 'Check run')), file: newId('file') },
  );
  // On this machine a folder stands in for the bucket, at our own address.
  expect(put).toEqual({
    status: 200,
    elsewhere: process.env.SCREEN_CHECK_ENVIRONMENT === 'preview',
  });
  expect(facts).toMatchObject({ sort: 'picture', wide: 1600, tall: 1200 });
  expect(facts.colours).toHaveLength(5);
  expect(facts.sizes?.map(([wide]) => wide)).toEqual(read.map(({ wide }) => wide));
  expect(read.length).toBeGreaterThanOrEqual(3);
  for (const one of read) {
    expect(one, one.url).toMatchObject({
      status: 200,
      type: expect.stringMatching(/^image\/(avif|webp)$/),
      kept: 'public, max-age=31536000, immutable',
    });
  }
});
