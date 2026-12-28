/**
 * Hrizzup's own icons, drawn on 24 by 24 with one line of 1.75 and square ends. An icon stands beside its word; only undo, back,
 * close and the three dots stand alone, and those carry their word as a label (`IconButton`). They are pictures for the eye, so
 * each is hidden from screen readers.
 */

const dot = (cx: number) => <circle cx={cx} cy={12} r={1.4} fill="currentColor" stroke="none" />;

const drawings = {
  undo: <path d="M9 4.5 4.5 9 9 13.500M4.5 9H14.500a5 5 0 0 1 0 10H8" />,
  back: <path d="M14.5 5 7.5 12l7 7" />,
  next: <path d="m9.5 5 7 7-7 7" />,
  down: <path d="m5 9.5 7 7 7-7" />,
  up: <path d="m5 14.5 7-7 7 7" />,
  close: <path d="m5.5 5.5 13 13m0-13-13 13" />,
  dots: (
    <>
      {dot(5)}
      {dot(12)}
      {dot(19)}
    </>
  ),
  add: <path d="M12 4.500v15M4.5 12h15" />,
  look: (
    <>
      <path d="M4.5 4.500h6v15h-6z" />
      <path d="m10.5 9 5-5 4.3 4.300L10.5 17.500M13.5 14.500h6v5h-9" />
    </>
  ),
  ideas: <path d="M9 17.500h6M10 20.500h4M9 17.500v-2.200a6 6 0 1 1 6 0v2.2" />,
  ai: <path d="M8.5 3v5M15.5 3v5M5.5 8h13v3.500a6.5 6.5 0 0 1-13 0zM12 18v3.5" />,
  share: <path d="M12 15.500V3.800M7.5 8 12 3.5 16.5 8M5 12.500v7.500h14v-7.5" />,
  link: <path d="M10 7.500H7.500a4.5 4.5 0 0 0 0 9H10m4-9h2.500a4.5 4.5 0 0 1 0 9H14M8.5 12h7" />,
  copy: <path d="M8.5 8.500h11v11h-11zM15.5 8.500v-4h-11v11h4" />,
  send: <path d="M20 4 3.5 10.500l7 3 3 7zM20 4l-9.5 9.5" />,
  print: <path d="M7 8.500v-5h10v5M7 17H4V8.500h16V17h-3M7 13.500h10v7H7z" />,
  code: (
    <>
      <path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4z" />
      <path d="M14 13.200v3.500M17.5 14h3.300M17 17.500v3.300M20 17v4" />
    </>
  ),
  phone: <path d="M7 3h10v18H7zM10.5 18h3" />,
  laptop: <path d="M5 5h14v10.500H5zM2.5 19h19" />,
  photo: (
    <>
      <path d="M3.5 5h17v14h-17z" />
      <path d="m3.5 16 5-4.5 4 3.5 3-2.5 5 4" />
      <circle cx="15.5" cy="9" r="1.4" />
    </>
  ),
  camera: (
    <>
      <path d="M3.5 7.500H8l1.5-3h5l1.5 3h4.500v12h-17z" />
      <circle cx="12" cy="13" r="3.5" />
    </>
  ),
  words: <path d="M5 8V5h14v3M12 5v14M9 19h6" />,
  list: <path d="M9 6h11M9 12h11M9 18h11M4 6h2M4 12h2M4 18h2" />,
  song: (
    <>
      <path d="M9.5 17.500V5l10-2v12.5" />
      <circle cx="7" cy="17.5" r="2.5" />
      <circle cx="17" cy="15.5" r="2.5" />
    </>
  ),
  sound: (
    <path d="M9.5 4.500a2.5 2.5 0 0 1 5 0v6a2.5 2.5 0 0 1-5 0zM5.5 10.500a6.5 6.5 0 0 0 13 0M12 17v4M8.5 21h7" />
  ),
  place: (
    <>
      <path d="M12 21c-4.5-5-6.5-8.3-6.5-11.500a6.5 6.5 0 0 1 13 0C18.5 12.7 16.5 16 12 21z" />
      <circle cx="12" cy="9.5" r="2.2" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7v5.300l3.5 2" />
    </>
  ),
  see: (
    <>
      <path d="M2.5 12C5 7.8 8.2 5.8 12 5.800s7 2 9.5 6.200c-2.5 4.2-5.7 6.2-9.5 6.200S5 16.2 2.5 12z" />
      <circle cx="12" cy="12" r="2.7" />
    </>
  ),
  hide: (
    <path d="M5.5 8.300A17 17 0 0 0 2.5 12c2.5 4.2 5.7 6.2 9.5 6.2 1.5 0 2.9-.3 4.2-1M9.5 6.200a10 10 0 0 1 2.5-.4c3.8 0 7 2 9.5 6.200a17 17 0 0 1-2.6 3.300M4 3.500l16.5 17" />
  ),
  throw: <path d="M4 6.500h16M9 6.500V3.500h6v3M6 6.500l1 14h10l1-14M10 10.500v6M14 10.500v6" />,
  check: <path d="m4.5 12.5 5 5 10-11" />,
  search: (
    <>
      <circle cx="10.5" cy="10.5" r="6" />
      <path d="m15 15 5.5 5.5" />
    </>
  ),
  person: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4.5 20.500c.7-4.3 3.2-6.5 7.5-6.500s6.8 2.2 7.5 6.5" />
    </>
  ),
  gift: (
    <path d="M4.5 11v9.500h15V11M3 7h18v4H3zM12 7v13.500M12 7C8 7 6.5 5.8 6.5 4.500S9 2.3 12 7zm0 0c4 0 5.5-1.2 5.5-2.500S15 2.3 12 7z" />
  ),
  draw: <path d="m4 20 1-4.500L16.5 4 20 7.5 8.5 19zM14 6.5 17.5 10" />,
  page: <path d="M5 3.500h14v17H5zM5 8.500h14M8.5 12.500h7M8.5 16h4.5" />,
  message: <path d="M3.5 4.500h17v12H11l-4.5 4v-4h-3z" />,
  move: <path d="M12 3v18M3 12h18M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3" />,
  market: <path d="M3.5 4v16.500h17V4M3.5 12h17M7 8.500V12M11 6v6M16 16.500v4M8.5 15v5.5" />,
  remix: <path d="M4 7h4l8 10h4M4 17h4l2.4-3M13.6 10 16 7h4M17.5 4 20.5 7l-3 3M17.5 14l3 3-3 3" />,
  lock: <path d="M5.5 10.500h13v10h-13zM8.5 10.500v-3a3.5 3.5 0 0 1 7 0v3M12 14.500v2.5" />,
} as const satisfies Record<string, React.ReactElement>;

export type IconName = keyof typeof drawings;

/** Every icon there is, for the bench at `/sandbox/ui`. */
export const iconNames = Object.keys(drawings) as IconName[];

export function Icon({
  name,
  size = 24,
  className,
}: {
  name: IconName;
  size?: number;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      {drawings[name]}
    </svg>
  );
}
