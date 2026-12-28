'use client';

import type { Files, Page } from '@hrizzup/page';
import { useLayoutEffect, useRef } from 'react';
import { Sheet } from '@/components/sheet/sheet.tsx';
import styles from './ideas.module.css';

const [WIDE, TALL] = [104, 120];
/** The page is drawn as a phone shows it. */
const PHONE = 390;

/** The spot on the page that an idea changes, as large as the little picture can show it, with a bit of what stands round it. */
export function Near({ page, files, at }: { page: Page; files: Files; at: string | undefined }) {
  const inner = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const node = inner.current;
    if (!node) return;
    const aim = () => {
      const zero = node.getBoundingClientRect();
      const now = zero.width / PHONE || 1;
      const found = at && node.querySelector(`[data-thing="${at}"]`);
      const rect = found ? found.getBoundingClientRect() : zero;
      const [x, y] = [(rect.left - zero.left) / now, (rect.top - zero.top) / now];
      const [w, h] = [Math.max(rect.width / now, 1), Math.max(rect.height / now, 1)];
      // Never closer than half its real size: words stay words, and a photo stays a part of its page.
      const by = Math.max(WIDE / PHONE, Math.min(0.5, WIDE / (w + 32), TALL / (h + 48)));
      const within = (to: number, most: number) => Math.min(0, Math.max(to, -Math.max(0, most)));
      const left = within(WIDE / 2 - (x + w / 2) * by, PHONE * by - WIDE);
      const top = within(TALL / 2 - (y + h / 2) * by, node.offsetHeight * by - TALL);
      node.style.transform = `translate(${left}px, ${top}px) scale(${by})`;
    };
    const watch = new ResizeObserver(aim);
    watch.observe(node);
    aim();
    return () => watch.disconnect();
  }, [at]);
  return (
    <div className={styles.near} style={{ backgroundColor: page.look.colours[0] }}>
      <div ref={inner} inert>
        <Sheet page={page} files={files} mode="still" awake={false} />
      </div>
    </div>
  );
}
