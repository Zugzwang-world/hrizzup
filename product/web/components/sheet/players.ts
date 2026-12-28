/** The official player of a place that lets its songs and films be played elsewhere. Any other link simply opens. */
export type Outside = { src: string; tall: number | 'film'; name: string };

export function outsidePlayer(link: string): Outside | null {
  let url: URL;
  try {
    url = new URL(link);
  } catch {
    return null;
  }
  if (url.protocol !== 'https:') return null;
  const host = url.hostname.replace(/^(www|m|music|open)\./, '');
  const parts = url.pathname.split('/').filter(Boolean);
  const id = (value: string | null | undefined, shape: RegExp) =>
    value && shape.test(value) ? value : null;

  if (host === 'youtube.com' || host === 'youtu.be') {
    const film = id(
      host === 'youtu.be'
        ? parts[0]
        : ['shorts', 'live', 'embed'].includes(parts[0] ?? '')
          ? parts[1]
          : url.searchParams.get('v'),
      /^[\w-]{11}$/,
    );
    return film
      ? {
          src: `https://www.youtube-nocookie.com/embed/${film}?autoplay=1&playsinline=1&rel=0`,
          tall: 'film',
          name: 'YouTube',
        }
      : null;
  }
  if (host === 'vimeo.com') {
    const film = id(
      parts.find((part) => /^\d+$/.test(part)),
      /^\d{5,12}$/,
    );
    return film
      ? {
          src: `https://player.vimeo.com/video/${film}?autoplay=1&dnt=1`,
          tall: 'film',
          name: 'Vimeo',
        }
      : null;
  }
  if (host === 'spotify.com') {
    const from = parts[0]?.startsWith('intl-') ? parts.slice(1) : parts;
    const sort = id(from[0], /^(track|album|playlist|episode|show|artist)$/);
    const what = id(from[1], /^[A-Za-z0-9]{22}$/);
    return sort && what
      ? {
          src: `https://open.spotify.com/embed/${sort}/${what}`,
          tall: sort === 'track' || sort === 'episode' ? 152 : 352,
          name: 'Spotify',
        }
      : null;
  }
  if (host === 'soundcloud.com' && parts.length >= 2) {
    const to = encodeURIComponent(`https://soundcloud.com/${parts.join('/')}`);
    return {
      src: `https://w.soundcloud.com/player/?url=${to}&auto_play=true&visual=false`,
      tall: 166,
      name: 'SoundCloud',
    };
  }
  if (host === 'mixcloud.com' && parts.length >= 2) {
    const to = encodeURIComponent(`/${parts.join('/')}/`);
    return {
      src: `https://www.mixcloud.com/widget/iframe/?hide_cover=1&autoplay=1&feed=${to}`,
      tall: 120,
      name: 'Mixcloud',
    };
  }
  return null;
}
