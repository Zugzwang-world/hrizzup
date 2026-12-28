import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';
import { Letters, letters } from './index.tsx';

it('keeps the real words, and never lets them be more than words', () => {
  const html = renderToStaticMarkup(<Letters text="<b>Mali</b>" way="paint" ink="#111111" />);
  expect(html).toContain('&lt;b&gt;Mali&lt;/b&gt;');
  const picture = decodeURIComponent(letters('<b>', 'plain', 'plain', '#111111', '#fff', 300, 80));
  expect(picture).toContain('&#60;b&#62;');
  expect(picture).not.toContain('<b>');
});
