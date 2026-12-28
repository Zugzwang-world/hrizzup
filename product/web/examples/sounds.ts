import type { FileFacts } from '@hrizzup/page';

/** The one sound of the example pages: a short tune on plucked strings, worked out in plain code for Hrizzup. */
export const sounds = {
  oneSong: {
    id: 'f_onesong000000000',
    sort: 'sound',
    seconds: 42,
    bytes: 336_501,
    url: new URL('./sounds/one-song.mp3', import.meta.url).toString(),
  },
} satisfies Record<string, FileFacts>;
