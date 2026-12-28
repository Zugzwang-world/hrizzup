'use client';

import { useEffect } from 'react';
import { useDesk } from './desk.ts';

/** Moves the page as far as it must for a thing or a part to be seen: a phone's drawer covers the lower half. */
export function intoSight(sheet: HTMLElement | null, id: string): void {
  const node = sheet?.querySelector(`[data-thing="${id}"], [data-band="${id}"]`);
  if (!node) return;
  const rect = node.getBoundingClientRect();
  const phone = window.innerWidth < 900;
  const top = 72;
  const low = phone ? window.innerHeight * 0.45 : window.innerHeight - 80;
  if (rect.top >= top && rect.bottom <= low) return;
  const by = rect.height > low - top || rect.top < top ? rect.top - top : rect.bottom - low;
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.scrollBy({ top: by, behavior: calm ? 'auto' : 'smooth' });
}

/** What a drawer is about stays in sight, once the drawer is there. */
export function useSight(id: string | undefined): void {
  const { sheet } = useDesk();
  useEffect(() => {
    if (!id) return;
    const later = setTimeout(() => intoSight(sheet(), id), 60);
    return () => clearTimeout(later);
  }, [id, sheet]);
}
