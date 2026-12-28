import { type Block, blocksOf, type Run } from '@/lib/brain/charter.ts';

/** A list that never changes order: its place is its name. */
const numbered = <T,>(all: readonly T[]) => all.map((one, at) => ({ one, key: `n${at}` }));

function Runs({ runs }: { runs: Run[] }) {
  return numbered(runs).map(({ one, key }) => {
    if (one.as === 'strong') return <strong key={key}>{one.text}</strong>;
    return one.as === 'em' ? <em key={key}>{one.text}</em> : <span key={key}>{one.text}</span>;
  });
}

/** On a phone each row stands as lines under each other, with the first column's name before its number. */
function Table({ head, rows }: Extract<Block, { is: 'table' }>) {
  return (
    <table className="mt-4 block w-full text-left sm:table">
      <thead className="hidden sm:table-header-group">
        <tr className="border-b border-line">
          {numbered(head).map(({ one, key }) => (
            <th key={key} scope="col" className="py-2 pr-6 font-medium">
              <Runs runs={one} />
            </th>
          ))}
        </tr>
      </thead>
      <tbody className="block sm:table-row-group">
        {numbered(rows).map(({ one: row, key: line }) => (
          <tr key={line} className="block border-b border-line py-3 sm:table-row sm:py-0">
            {numbered(row).map(({ one, key }, at) => (
              <td key={key} className="block sm:table-cell sm:py-2 sm:pr-6 sm:align-top">
                {at === 0 && head[0] ? (
                  <span className="sm:hidden">
                    <Runs runs={head[0]} />{' '}
                  </span>
                ) : null}
                <Runs runs={one} />
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** The brain's charter, whole, as the last part of its console page: its own title is that part's heading. */
export function Charter({ text }: { text: string }) {
  return (
    <section className="mt-12 max-w-3xl break-words" data-testid="brain-charter">
      {numbered(blocksOf(text)).map(({ one: block, key }) => {
        if (block.is === 'table') return <Table key={key} {...block} />;
        const said = <Runs runs={block.runs} />;
        if (block.is === 'title') {
          return (
            <h2 key={key} className="text-xl font-semibold">
              {said}
            </h2>
          );
        }
        if (block.is === 'heading') {
          return (
            <h3 key={key} className="mt-8 font-semibold">
              {said}
            </h3>
          );
        }
        return (
          <p key={key} className="mt-3">
            {said}
          </p>
        );
      })}
    </section>
  );
}
