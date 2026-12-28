import { emptyPage } from '@hrizzup/page';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Alive } from '@/components/market/alive.tsx';
import styles from '@/components/market/market.module.css';
import { getMarket, getPages, getWare, goesWith, wayOfLook } from '@/components/market/market.ts';
import { Pages } from '@/components/market/pages.tsx';
import { Take } from '@/components/market/take.tsx';
import { Wall } from '@/components/market/wall.tsx';
import { WayBack } from '@/components/market/way-back.tsx';
import { opening } from '@/components/wall/opening.ts';
import { PageWindow } from '@/components/wall/window.tsx';
import { market } from '@/content/words/market.ts';

type Props = { params: Promise<{ kind: string; slug: string }> };

/** Everything on the shelves is drawn when the site is built, so no visitor waits for it; what isn't there is "not found" at once. */
export const dynamicParams = false;
export const generateStaticParams = async () => [
  ...(await getMarket()).map(({ kind, slug }) => ({ kind, slug })),
  ...(await getPages()).map(({ id }) => ({ kind: 'page', slug: id })),
];

const find = async ({ params }: Props) => {
  const { kind, slug } = await params;
  return getWare(kind, slug);
};

const findPage = async ({ params }: Props) => {
  const { kind, slug } = await params;
  return kind === 'page' ? (await getPages()).find(({ id }) => id === slug) : undefined;
};

export async function generateMetadata(props: Props): Promise<Metadata> {
  const whole = await findPage(props);
  if (whole) {
    const { name } = whole.page;
    return { title: whole.example ? market.titleOf(name) : name, description: whole.what };
  }
  const ware = await find(props);
  return ware ? { title: ware.name, description: ware.says } : { title: 'Not found' };
}

/** One thing: itself, large; what it is; and the one button that puts it on somebody's page. */
export default async function OneThing(props: Props) {
  if (await findPage(props)) return <WholePage {...props} />;
  const ware = await find(props);
  if (!ware) notFound();
  const beside = await goesWith(ware);
  return (
    <main className={styles.market}>
      <article className={styles.one} data-long={ware.record.size?.page ? '' : undefined}>
        <div className={styles.stage}>
          <Alive record={ware.record} page={emptyPage('person', market.you)} />
        </div>
        <div className={styles.about}>
          <h1>{ware.name}</h1>
          <p>{ware.says}</p>
          {ware.is && <Take what={{ ...ware.is, name: ware.name }} />}
          <p className={styles.small}>{ware.onlyLook ? market.look : market.yours}</p>
          {ware.ideas.length > 0 && (
            <>
              <h2>{market.ideas}</h2>
              <ul className={styles.ideas}>
                {ware.ideas.map((idea) => (
                  <li key={idea}>{idea}</li>
                ))}
              </ul>
            </>
          )}
          <WayBack title={market.from} ways={ware.from} back />
          {ware.from.length === 0 && <p className={styles.small}>{market.made}</p>}
          <WayBack title={market.became} ways={ware.became} />
        </div>
      </article>
      {beside.length > 0 && (
        <section className={styles.shelf} aria-labelledby="with">
          <header>
            <h2 id="with">{market.with}</h2>
          </header>
          <Wall wares={beside} />
        </section>
      )}
    </main>
  );
}

/** One whole page: its first screens as they are, and the button that takes how it looks. */
async function WholePage(props: Props) {
  const whole = await findPage(props);
  if (!whole) notFound();
  const { from, became } = await wayOfLook(whole.id);
  const others = (await getPages()).filter(({ id }) => id !== whole.id);
  return (
    <main className={styles.market}>
      <article className={styles.one}>
        <div className={styles.stage} data-page="">
          <PageWindow one={whole} page={opening(whole.page, 8)} awake />
        </div>
        <div className={styles.about}>
          <h1 dir="auto">{whole.page.name}</h1>
          <p dir="auto">{whole.what}</p>
          <Take what={{ look: whole.page.look, name: whole.page.name }} />
          <p className={styles.small}>{market.lookOnly}</p>
          <a href={whole.href}>{market.visit}</a>
          {whole.example && <p className={styles.small}>{market.example}</p>}
          <WayBack title={market.lookFrom} ways={from} back />
          <WayBack title={market.lookBecame} ways={became} />
        </div>
      </article>
      <section className={styles.shelf} aria-labelledby="others">
        <header>
          <h2 id="others">{market.pages.others}</h2>
        </header>
        <Pages pages={others.slice(0, 3)} />
      </section>
    </main>
  );
}
