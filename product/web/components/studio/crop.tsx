'use client';

import { newId, type Thing } from '@hrizzup/page';
import { useRef, useState } from 'react';
import { Slider } from '@/components/ui/slider.tsx';
import { fieldWords } from '@/content/words/studio-fields.ts';
import styles from './crop.module.css';
import { useDesk } from './desk.ts';

const RATIO: Record<string, string> = { square: '1', round: '1', tall: '4 / 5', wide: '16 / 9' };
const clamp = (value: number, most = 100) => Math.min(Math.max(value, 0), most);

/** Which part of a photo shows when its shape cuts it: the photo is pushed about under its frame, as one does with paper. */
export function Crop({ thing }: { thing: Thing }) {
  const { files, step } = useDesk();
  const look = (thing.look ?? {}) as { shape?: string; x?: number; y?: number; close?: number };
  const fill = (thing.fill ?? {}) as { picture?: string };
  const file = fill.picture ? files[fill.picture] : undefined;
  const [own, setOwn] = useState<{ x: number; y: number } | null>(null);
  const held = useRef<{ px: number; py: number; x: number; y: number } | null>(null);
  const visit = useRef('');
  const ratio = look.shape ? RATIO[look.shape] : undefined;
  if (!file || !ratio) return null;

  const x = own?.x ?? look.x ?? 50;
  const y = own?.y ?? look.y ?? 50;
  const close = look.close ?? 100;
  const keep = (to: { x?: number; y?: number; close?: number }, of?: string) =>
    step(
      {
        ops: Object.entries(to).map(([key, value]) => ({
          do: 'set',
          at: `things/${thing.id}/look/${key}`,
          to: Math.round(value),
        })),
        says: 'Moved the photo in its frame',
      },
      of ? { of } : {},
    );

  return (
    <div className={styles.crop}>
      <p>{fieldWords.crop.title}</p>
      <div
        className={styles.frame}
        data-round={look.shape === 'round' || undefined}
        style={{ aspectRatio: ratio }}
        role="application"
        aria-label={fieldWords.crop.move}
        // biome-ignore lint/a11y/noNoninteractiveTabindex: its arrows move the photo
        tabIndex={0}
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId);
          held.current = { px: event.clientX, py: event.clientY, x, y };
        }}
        onPointerMove={(event) => {
          const from = held.current;
          if (!from) return;
          const box = event.currentTarget.getBoundingClientRect();
          setOwn({
            x: clamp(from.x - ((event.clientX - from.px) / box.width) * 100 * (100 / close)),
            y: clamp(from.y - ((event.clientY - from.py) / box.height) * 100 * (100 / close)),
          });
        }}
        onPointerUp={() => {
          held.current = null;
          if (own) keep(own);
          setOwn(null);
        }}
        onPointerCancel={() => {
          held.current = null;
          setOwn(null);
        }}
        onKeyDown={(event) => {
          const by = {
            ArrowLeft: [-4, 0],
            ArrowRight: [4, 0],
            ArrowUp: [0, -4],
            ArrowDown: [0, 4],
          }[event.key];
          if (!by) return;
          event.preventDefault();
          keep({ x: clamp(x + (by[0] ?? 0)), y: clamp(y + (by[1] ?? 0)) });
        }}
      >
        {/* biome-ignore lint/performance/noImgElement: it may come from the phone's own memory */}
        <img
          src={file.sizes?.at(-1)?.[1] ?? file.url}
          alt=""
          draggable={false}
          style={{
            objectPosition: `${x}% ${y}%`,
            scale: String(close / 100),
            transformOrigin: `${x}% ${y}%`,
          }}
        />
      </div>
      <Slider
        label={fieldWords.crop.closer}
        low={fieldWords.crop.all}
        high={fieldWords.crop.close}
        min={100}
        max={400}
        step={5}
        value={close}
        onChange={(to) => {
          visit.current ||= newId('item');
          keep({ close: to }, visit.current);
        }}
        onDone={() => {
          visit.current = '';
        }}
      />
    </div>
  );
}
