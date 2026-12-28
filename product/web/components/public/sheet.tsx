import type { Metadata } from 'next';
import { Sheet } from '@/components/sheet/index.tsx';
import { people } from '@/content/words/people.ts';
import type { Public } from '@/lib/studio/public.ts';
import '@/components/sheet/write.css';

/** A published page as a visitor gets it, at its own address or behind a private link. */
export function PublicSheet({
  page,
  room,
  files,
  base,
  labels,
}: Public & {
  /** schema.org's labels as the text of a script, escaped (`jsonLdText`); a private link has none. */
  labels?: string;
}) {
  return (
    <>
      {labels ? (
        <script
          type="application/ld+json"
          // biome-ignore lint/security/noDangerouslySetInnerHtml: only ever the text `jsonLdText` escapes, in which no `</script>` can stand
          dangerouslySetInnerHTML={{ __html: labels }}
        />
      ) : null}
      <Sheet page={page} room={room} files={files} base={base} foot={<MadeHere />} />
    </>
  );
}

const MadeHere = () => (
  <footer className="hz-foot">
    <p>
      <a href="/">{people.write.made}</a>
    </p>
  </footer>
);

/** A page's title, and its line as what a search or a message says of it. */
export function sheetTitle({ page, room }: Pick<Public, 'page' | 'room'>): Metadata {
  const here = page.rooms.find((one) => one.id === room);
  return {
    title: here ? `${here.name} · ${page.name}` : page.name,
    description: page.line.trim() || null,
  };
}
