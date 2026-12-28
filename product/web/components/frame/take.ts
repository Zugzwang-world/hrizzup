/** What a visitor may be handed by a page: never something that runs, so no pages and no `svg`, which can hold a script. */
const TYPES: { readonly [ending: string]: string } = {
  pdf: 'application/pdf',
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  webp: 'image/webp',
  mp3: 'audio/mpeg',
  wav: 'audio/wav',
  gpx: 'application/gpx+xml',
  json: 'application/json',
  txt: 'text/plain',
  csv: 'text/csv',
  ics: 'text/calendar',
  glb: 'model/gltf-binary',
};

/** What a file is, by the ending of its name: never what the element says it is. */
export function typeFor(name: string): string | null {
  const ending = /\.([a-z0-9]+)$/i.exec(name)?.[1]?.toLowerCase() ?? '';
  return Object.hasOwn(TYPES, ending) ? (TYPES[ending] ?? null) : null;
}

/** A plain, harmless file name, whatever the element called it. */
export function nameFor(name: string): string | null {
  const plain = name
    .normalize('NFC')
    .replace(/[\p{Cc}\p{Cf}/\\:*?"<>|]/gu, ' ')
    .replace(/\s+/g, ' ')
    .replace(/^[. ]+/, '')
    .trim()
    .slice(-120);
  return typeFor(plain) ? plain : null;
}

/** Hands a visitor a file an element made: the share sheet on a phone, a download on a laptop. */
export async function handOver(file: Blob, name: string): Promise<boolean> {
  const plain = nameFor(name);
  const type = plain && typeFor(plain);
  if (!plain || !type) return false;
  const whole = new File([file], plain, { type });
  if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [whole] })) {
    try {
      await navigator.share({ files: [whole] });
      return true;
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return false;
    }
  }
  const at = URL.createObjectURL(whole);
  const link = document.createElement('a');
  link.href = at;
  link.download = plain;
  link.click();
  setTimeout(() => URL.revokeObjectURL(at), 10_000);
  return true;
}
