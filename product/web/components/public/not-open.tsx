import { links } from '@/content/words/links.ts';

/** Behind an address that opens nothing. Whatever the reason, it is the same page: it never says that there was something here. */
export function NotOpen({ says, help, to }: { says: string; help: string; to?: string }) {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-xl flex-col justify-center gap-4 px-5 py-16">
      <h1 className="font-display text-4xl tracking-tight">{says}</h1>
      <p className="text-lg text-muted">{help}</p>
      <p>
        <a className="inline-flex min-h-12 items-center underline" href={to ?? '/'}>
          {to ? links.front : links.make}
        </a>
      </p>
    </main>
  );
}
