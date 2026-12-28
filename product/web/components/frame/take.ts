import { HANDED } from './messages.ts';

/** A plain, harmless file name, whatever the element called it. */
export function nameFor(name: string): string | null {
  const plain = name
    .normalize('NFC')
    .replace(/[\p{Cc}\p{Cf}/\\:*?"<>|]/gu, ' ')
    .replace(/\s+/g, ' ')
    .replace(/^[. ]+/, '')
    .trim()
    .slice(-120);
  return HANDED.test(plain) ? plain : null;
}

/** Hands a visitor a file an element made: the share sheet on a phone, a download on a laptop. */
export async function handOver(file: Blob, name: string): Promise<boolean> {
  const plain = nameFor(name);
  if (!plain) return false;
  const whole = new File([file], plain, { type: file.type || 'application/octet-stream' });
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
