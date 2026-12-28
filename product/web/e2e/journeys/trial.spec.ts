import { expect, test } from '@playwright/test';

/** The trial of the camera on a preview (never merged): starts it cold and warm, and prints what each part took. */
test('a quiet browser in a function of ours @api-only', async ({ request }) => {
  test.setTimeout(300_000);
  const wants = await request.get('/api/v1/shelf');
  console.log(
    `TRIAL files still wanted: ${((await wants.json()) as { wants: unknown[] }).wants.length}`,
  );
  const seen: unknown[] = [];
  for (const of of ['plain', 'plain', 'plain', 'eleven-left']) {
    const answer = await request.get(`/api/v1/trial?of=${of}`, { timeout: 120_000 });
    const text = await answer.text();
    console.log(`TRIAL ${of} ${answer.status()} ${text.slice(0, 700)}`);
    seen.push(answer.status());
  }
  const picture = await request.get('/api/v1/trial?of=plain&see', { timeout: 120_000 });
  const bytes = await picture.body();
  await test.info().attach('plain.webp', { body: bytes, contentType: 'image/webp' });
  console.log(
    `TRIAL picture ${bytes.length} ${bytes.length < 40_000 ? bytes.toString('base64') : ''}`,
  );
  const many = await Promise.all(
    Array.from({ length: 6 }, () => request.get('/api/v1/trial?of=plain', { timeout: 120_000 })),
  );
  for (const one of many)
    console.log(`TRIAL together ${one.status()} ${(await one.text()).slice(0, 400)}`);
  expect(seen.slice(0, 3)).toEqual([200, 200, 200]);
});
