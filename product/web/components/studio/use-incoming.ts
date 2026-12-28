'use client';

import { useEffect } from 'react';
import { flushSync } from 'react-dom';
import type { Desk } from './desk.ts';
import { fetchGrip, grip } from './grip.ts';

const wants = (at: EventTarget | null) =>
  !(at instanceof HTMLElement && at.closest('input, textarea, dialog, [contenteditable]'));

/** A photo, a link or words pulled onto the page or pasted: each becomes the right thing, where it was let go or where one looks. */
export function useIncoming(
  stage: React.RefObject<HTMLDivElement | null>,
  live: React.RefObject<Desk>,
  line: React.RefObject<HTMLDivElement | null>,
): void {
  useEffect(() => {
    const root = stage.current;
    if (!root) return;

    const take = async (data: DataTransfer, at?: { x: number; y: number }) => {
      const files = Array.from(data.files);
      const text =
        data.getData('text/uri-list').split('\n')[0]?.trim() || data.getData('text/plain');
      const [{ photosAsThing, putNew, whereLooked }, { fromText }] = await Promise.all([
        import('./add.tsx'),
        import('./incoming.ts'),
        fetchGrip(),
      ]);
      const where = () =>
        (at && grip()?.spotFor(live.current, at.x, at.y)?.where) ?? whereLooked(live.current);
      if (files.length > 0) {
        // Where it was let go is asked now: until the photos are ready somebody may have scrolled on.
        const spot = where();
        const brought = await live.current.bring(files);
        if (brought.length > 0) {
          const thing = photosAsThing(brought.map((one) => one.id));
          putNew(live.current, thing, spot);
        }
        return;
      }
      const made = fromText(text);
      if (!made) return;
      const spot = where();
      const box = at && new DOMRect(at.x - 100, at.y - 20, 200, 60);
      const lies = box && grip()?.landing(live.current, made.thing, spot, box);
      const thing = lies ?? made.thing;
      flushSync(() => putNew(live.current, thing, spot, made.first));
    };

    const paste = (event: ClipboardEvent) => {
      if (!event.clipboardData || !wants(event.target)) return;
      event.preventDefault();
      void take(event.clipboardData);
    };
    const hide = () => line.current?.removeAttribute('data-on');
    const over = (event: DragEvent) => {
      if (!event.dataTransfer) return;
      event.preventDefault();
      event.dataTransfer.dropEffect = 'copy';
      const node = line.current;
      if (!node) return;
      void fetchGrip();
      const spot = grip()?.spotFor(live.current, event.clientX, event.clientY);
      if (!spot) return hide();
      const zero = root.getBoundingClientRect();
      const { x: left, y: top, w: width, h: height } = spot.line;
      node.style.transform = `translate(${left - zero.left - window.scrollX}px, ${top - zero.top - window.scrollY}px)`;
      node.style.width = `${width}px`;
      node.style.height = `${height}px`;
      node.dataset.on = '';
    };
    const drop = (event: DragEvent) => {
      hide();
      if (!event.dataTransfer) return;
      event.preventDefault();
      void take(event.dataTransfer, { x: event.clientX, y: event.clientY });
    };
    window.addEventListener('paste', paste);
    window.addEventListener('dragover', over);
    window.addEventListener('drop', drop);
    root.addEventListener('dragleave', hide);
    return () => {
      window.removeEventListener('paste', paste);
      window.removeEventListener('dragover', over);
      window.removeEventListener('drop', drop);
      root.removeEventListener('dragleave', hide);
    };
  }, [stage, live, line]);
}
