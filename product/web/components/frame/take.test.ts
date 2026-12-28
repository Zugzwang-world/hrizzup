import { describe, expect, it } from 'vitest';
import { nameFor, typeFor } from './take.ts';

describe('a file an element hands out', () => {
  it('gets a harmless name, or none', () => {
    expect(nameFor('songs/../\u202Eset list.pdf')).toBe('songs .. set list.pdf');
    expect(nameFor('..hidden.png')).toBe('hidden.png');
    expect(nameFor('run-me.exe')).toBeNull();
    expect(nameFor('page.html')).toBeNull();
    expect(nameFor('drawing.svg')).toBeNull();
    expect(nameFor('no ending')).toBeNull();
  });

  it('is what its ending says', () => {
    expect(typeFor('a.JPG')).toBe('image/jpeg');
    expect(typeFor('route.gpx')).toBe('application/gpx+xml');
    expect(typeFor('a.constructor')).toBeNull();
  });
});
