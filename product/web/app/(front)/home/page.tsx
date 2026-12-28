import { dress } from '@hrizzup/remix';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Button } from '@/components/ui/button.tsx';
import { Screen } from '@/components/ui/screen.tsx';
import { Find } from '@/components/wall/find.tsx';
import { Gift } from '@/components/wall/gift.tsx';
import { Journey } from '@/components/wall/journey.tsx';
import { Links } from '@/components/wall/links.tsx';
import { cover, opening, spans } from '@/components/wall/opening.ts';
import { Turning } from '@/components/wall/turning.tsx';
import styles from '@/components/wall/wall.module.css';
import { getWall } from '@/components/wall/wall.ts';
import { PageWindow, Whose } from '@/components/wall/window.tsx';
import { front } from '@/content/words/front.ts';
import { currentEnvironment } from '@/lib/env.ts';

export const metadata: Metadata = { title: { absolute: front.name }, description: front.about };

/**
 * The front: what Hrizzup is, and three parts under it. The journey of making it, what people made with it, what people made for
 * others. What stands in each is data (`getWall`), and a part without any isn't there.
 */
export default async function Home() {
  if (currentEnvironment() === 'production') notFound();
  const { journey, here, others, links } = await getWall();
  // The first screen turns between three. Below, they come after the others, and not at all once there are enough others.
  const first = here.slice(0, 3);
  const rest = here.slice(3);
  const wall = rest.length > 5 ? rest : [...rest, ...first];
  const wide = spans(wall.length);
  return (
    <Screen>
      <main data-page="front">
        <Turning
          label={front.turning}
          words={
            <>
              <header className={styles.top}>
                <span className={styles.brand}>{front.name}</span>
                <nav className={styles.ways} aria-label={front.name}>
                  <Button kind="quiet" href="/market" prefetch={false}>
                    {front.market}
                  </Button>
                  <Button kind="quiet" href="/studio" prefetch={false}>
                    {front.have}
                  </Button>
                </nav>
              </header>
              <div className={styles.say}>
                <h1>{front.title}</h1>
                <p>
                  <Button kind="main" href="/start" prefetch={false}>
                    {front.make}
                  </Button>
                  <Button href="/start/gift" prefetch={false}>
                    {front.makeFor}
                  </Button>
                </p>
              </div>
            </>
          }
          pages={first.map((one, at) => ({
            id: one.id,
            name: one.page.name,
            example: one.example,
            window: <PageWindow one={one} page={opening(one.page, 4)} later={at > 0} />,
          }))}
        />

        {journey && <Journey one={journey} />}

        {wall.length > 0 && (
          <section className={styles.part} aria-labelledby="here">
            <Find
              head={
                <>
                  <h2 id="here">{front.here.title}</h2>
                  <p>{front.here.says}</p>
                </>
              }
              windows={wall.map((one, at) => ({
                id: one.id,
                words: [
                  one.page.name,
                  one.page.line,
                  one.what,
                  one.page.facts.place?.city,
                  ...(one.page.facts.for ?? []),
                  ...(one.page.facts.loves ?? []),
                ].join(' '),
                span: wide[at] ?? 6,
                window: (
                  <>
                    <PageWindow
                      one={one}
                      page={opening(one.page, (wide[at] ?? 6) > 6 ? 5 : 4)}
                      later
                    />
                    <Whose one={one} />
                  </>
                ),
              }))}
            />
          </section>
        )}

        {links && (
          <section className={styles.part} aria-labelledby="links">
            <header className={styles.head}>
              <h2 id="links">{front.links.title}</h2>
              <p>{front.links.says}</p>
              <p className={styles.headEnd}>
                {links.example && <span className={styles.example}>{front.example}</span>}
                <a href={links.href}>{front.open(links.page.name)}</a>
              </p>
            </header>
            <Links one={links} />
          </section>
        )}

        {others.length > 0 && (
          <section className={styles.part} aria-labelledby="others">
            <header className={styles.head}>
              <h2 id="others">{front.others.title}</h2>
              <p>{front.others.says}</p>
            </header>
            <div className={styles.gifts}>
              {others.map((one) => {
                const { to = one.page.name, from = '' } = one.page.gift ?? {};
                return (
                  <Gift
                    key={one.id}
                    name={to}
                    from={from}
                    ink={dress(one.page.look).ink}
                    closed={
                      <PageWindow
                        one={one}
                        page={cover(one.page, front.others.to(to), front.others.from(from))}
                        later
                      />
                    }
                    page={<PageWindow one={one} page={opening(one.page, 5)} later />}
                    whose={<Whose one={one} />}
                  />
                );
              })}
            </div>
          </section>
        )}

        <section className={styles.last}>
          <h2>{front.last.title}</h2>
          <p>{front.last.says}</p>
          <Button kind="main" href="/start" prefetch={false}>
            {front.make}
          </Button>
        </section>
      </main>
      <footer className={styles.foot}>
        <span className={styles.brand}>{front.name}</span>
        <nav aria-label={front.legal}>
          <Link href="/privacy">Privacy</Link>
          <Link href="/terms">Terms</Link>
        </nav>
      </footer>
    </Screen>
  );
}
