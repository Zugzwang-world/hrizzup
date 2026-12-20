import { describe, expect, it } from 'vitest';
import { dateOk } from './dates.ts';

/** T13: the date cases of the design's section 15. */
describe('dateOk', () => {
  it.each(['2028-02-29', '2026-12-19', '1900-01-01', '2100-12-31', '2000-02-29', '2026-01-31'])(
    'accepts %s',
    (value) => {
      expect(dateOk(value)).toBe(true);
    },
  );

  it.each([
    '2027-02-29',
    '1899-12-31',
    '2101-01-01',
    '1900-02-29',
    '2026-13-01',
    '2026-00-10',
    '2026-04-31',
    '2026-12-00',
    '2026-1-1',
    '26-12-19',
    '2026/12/19',
    '2026-12-19T00:00:00Z',
    ' 2026-12-19',
    '2026-12-19 ',
    '2026-12-19\n',
    '',
    'tomorrow',
    '0099-01-01',
  ])('refuses %j', (value) => {
    expect(dateOk(value)).toBe(false);
  });
});
