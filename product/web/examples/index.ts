import type { Example } from './make.ts';
import { anders } from './pages/anders.ts';
import { behindTheStation } from './pages/behind-the-station.ts';
import { bicycleClinic } from './pages/bicycle-clinic.ts';
import { hana } from './pages/hana.ts';
import { idaAndPer } from './pages/ida-and-per.ts';
import { ines } from './pages/ines.ts';
import { lou } from './pages/lou.ts';
import { mika } from './pages/mika.ts';
import { noor } from './pages/noor.ts';
import { samira } from './pages/samira.ts';
import { thursdayChoir } from './pages/thursday-choir.ts';
import { tomasz } from './pages/tomasz.ts';

/**
 * The example pages: invented people and places, always shown with the word "example". They are seeds for the database, and stand
 * in for it on the front until its own rows are there.
 */
export const examples: readonly Example[] = [
  bicycleClinic,
  mika,
  noor,
  hana,
  samira,
  idaAndPer,
  behindTheStation,
  lou,
  ines,
  tomasz,
  anders,
  thursdayChoir,
];

/** Who an example has met, as its page shows them: by name, with the way to their own page. */
export const metBy = ({ met }: Example) =>
  met.flatMap(({ who, ...line }) => {
    const other = examples.find(({ word }) => word === who);
    return other ? [{ id: `m_${who}`, name: other.page.name, page: `/home/${who}`, ...line }] : [];
  });

export type { Example };
