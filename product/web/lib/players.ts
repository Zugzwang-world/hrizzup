/**
 * The outside players a page may draw (a song, a film), and the only outside addresses a frame of ours may hold besides Cloudflare's
 * bot check. `next.config.ts` writes them into every page's `frame-src`, so this file imports nothing.
 */
export const PLAYER_HOSTS = [
  'www.youtube-nocookie.com',
  'player.vimeo.com',
  'open.spotify.com',
  'w.soundcloud.com',
  'player-widget.mixcloud.com',
] as const;

/**
 * Where a frame on our pages may lead: our own site, the bot check, the players. Without it, an element in its sealed frame could leave
 * for another address and take along what it was given (tried in both engines; docs/design/embed.md, section 4).
 */
export const framesFrom = [
  "frame-src 'self' https://challenges.cloudflare.com",
  ...PLAYER_HOSTS.map((host) => `https://${host}`),
].join(' ');

/** Vercel puts its own toolbar, in a frame, on every page of a preview, and nowhere else. */
export const framesOnPreview = `${framesFrom} https://vercel.live`;
