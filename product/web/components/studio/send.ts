import { toast } from '@/components/ui/toast.ts';
import { linkWords } from '@/content/words/studio-links.ts';

/** Into the phone's own memory for copying. Old browsers and pages without the right to it get the way that always works. */
export async function copyText(text: string): Promise<void> {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const field = document.createElement('textarea');
    field.value = text;
    field.style.cssText = 'position:fixed;top:0;opacity:0';
    document.body.append(field);
    field.select();
    document.execCommand('copy');
    field.remove();
  }
  toast({ says: linkWords.copied });
}

/** The phone's own sheet for sending things; where there is none, it is copied. */
export async function sendLink(url: string, title: string): Promise<void> {
  if (navigator.share) {
    try {
      await navigator.share({ url, title });
      return;
    } catch (failed) {
      // Closed by the person: that is an answer, not a fault.
      if (failed instanceof DOMException && failed.name === 'AbortError') return;
    }
  }
  await copyText(url);
}
