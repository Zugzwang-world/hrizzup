import { emptyPage } from '@hrizzup/page';
import { expect, it } from 'vitest';
import { layout, SHEETS } from './index.ts';

it('keeps everything on its sheet', () => {
  for (const what of ['flyer', 'cards', 'share'] as const) {
    const sheet = layout(what, emptyPage('person', 'Mali'), {
      address: 'https://a.example',
      files: {},
    });
    expect(sheet).toMatchObject(SHEETS[what]);
    expect(sheet.parts.some((one) => one.sort === 'code' && one.says === 'https://a.example')).toBe(
      true,
    );
    for (const one of sheet.parts) {
      expect(one.x + one.w).toBeLessThanOrEqual(sheet.wide);
      expect(one.y + one.h).toBeLessThanOrEqual(sheet.high);
    }
  }
});
