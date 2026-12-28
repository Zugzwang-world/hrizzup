'use client';

import { type MouseEvent, type ReactNode, useEffect, useRef, useState } from 'react';

type Shown = { src: string; alt: string; says: string; wide: number; tall: number };

/** The pictures standing in a box, as they are on the page: nothing is said about them twice. */
const picturesIn = (box: HTMLElement): HTMLImageElement[] =>
  [...box.querySelectorAll('img')].filter((one) => !one.closest('a, dialog'));

/**
 * Pictures that stand together. They lie on the page all at once, in rows; a tap opens one large, and from there they are swiped one
 * after the other. Without code in the browser they are simply there.
 */
export function Large({ label, children }: { label: string; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const row = useRef<HTMLUListElement>(null);
  const [open, setOpen] = useState<{ pictures: Shown[]; at: number } | null>(null);

  const show = (at: number) => {
    const all = box.current ? picturesIn(box.current) : [];
    if (all.length === 0) return;
    const pictures = all.map((one) => ({
      src: one.src,
      alt: one.alt,
      says: one.closest('figure, li')?.querySelector('figcaption, p')?.textContent ?? '',
      wide: one.width,
      tall: one.height,
    }));
    setOpen({ pictures, at });
  };
  const tapped = (event: MouseEvent) => {
    if (!(event.target instanceof HTMLImageElement) || !box.current) return;
    const at = picturesIn(box.current).indexOf(event.target);
    if (at < 0) return;
    // Pictures that stand together inside others that do are opened once, by the inner ones.
    event.stopPropagation();
    show(at);
  };
  const go = (by: number) => {
    const at = row.current;
    at?.scrollBy({ left: by * at.clientWidth, behavior: 'smooth' });
  };

  useEffect(() => {
    if (!open) return;
    dialog.current?.showModal();
    const at = row.current;
    at?.scrollTo({ left: open.at * at.clientWidth, behavior: 'instant' });
  }, [open]);

  return (
    <>
      {/* biome-ignore lint/a11y/useKeyWithClickEvents lint/a11y/noStaticElementInteractions: the button below does the same from a keyboard */}
      <div ref={box} className="hz-together" onClick={tapped}>
        {children}
        <button type="button" onClick={() => show(0)}>
          {`${label}: open them large`}
        </button>
      </div>
      {open ? (
        <dialog
          ref={dialog}
          className="hz-large"
          aria-label={label}
          onClose={() => setOpen(null)}
          onKeyDown={(event) => {
            if (event.key === 'ArrowRight') go(1);
            else if (event.key === 'ArrowLeft') go(-1);
            else return;
            event.preventDefault();
          }}
        >
          <ul ref={row}>
            {open.pictures.map((one, at) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: read once from the page, never reordered
              <li key={at}>
                {/* biome-ignore lint/performance/noImgElement: the page's own picture, already made in its sizes */}
                <img
                  src={one.src}
                  alt={one.alt}
                  loading="lazy"
                  draggable={false}
                  style={{ aspectRatio: `${one.wide} / ${one.tall}` }}
                />
                {one.says ? <p dir="auto">{one.says}</p> : null}
              </li>
            ))}
          </ul>
          <form method="dialog">
            <button type="submit" aria-label="Close">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="m6 6 12 12M18 6 6 18" />
              </svg>
            </button>
          </form>
          {open.pictures.length > 1 ? (
            <div className="hz-arrows">
              <button type="button" aria-label="Back" onClick={() => go(-1)}>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M19 12H5m6-7-7 7 7 7" />
                </svg>
              </button>
              <button type="button" aria-label="Further" onClick={() => go(1)}>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M5 12h14m-6-7 7 7-7 7" />
                </svg>
              </button>
            </div>
          ) : null}
        </dialog>
      ) : null}
    </>
  );
}
