import { currentEnvironment } from '../env.ts';

/**
 * What a page of ours may hold in a frame. An element runs in a sealed frame of our own (`components/frame`); without this list it
 * could take that frame to any address, and the page there would be handed what the element was. The outside ones are players and
 * checks the page itself draws, never an element.
 */
const FRAMED = [
  "'self'", // the elements, from /embed
  'https://challenges.cloudflare.com', // Turnstile, the check that somebody is a person
  'https://www.youtube-nocookie.com', // YouTube's player, without its cookies
  'https://player.vimeo.com', // Vimeo's player
  'https://open.spotify.com', // Spotify's player
  'https://w.soundcloud.com', // SoundCloud's player
  'https://www.mixcloud.com', // Mixcloud's player
  'https://bandcamp.com', // Bandcamp's player
] as const;

/** Only a preview has Vercel's own toolbar, for comments. */
const TOOLBAR = 'https://vercel.live';

export function framePolicy(environment = currentEnvironment()) {
  const framed = environment === 'preview' ? [...FRAMED, TOOLBAR] : FRAMED;
  return { key: 'Content-Security-Policy', value: `frame-src ${framed.join(' ')}` };
}

/**
 * Every address but the files we serve: elements' (/embed) and people's (/files). Those bring a stricter policy of their own, and
 * in Next.js a header of this name set here would take its place.
 */
export const PAGES_ONLY = '/((?!(?:embed|files)/).*)';
