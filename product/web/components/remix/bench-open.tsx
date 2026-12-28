'use client';

import { type ComponentType, type ReactNode, useState } from 'react';
import { Button } from '@/components/ui/button.tsx';
import styles from './bench.module.css';

const BENCHES = {
  look: { says: 'Open the Look drawer', load: async () => (await import('./bench-try.tsx')).Try },
  mix: {
    says: 'Open four, pour, cards and take',
    load: async () => (await import('./bench-mix.tsx')).Mix,
  },
};

/** Each drawer comes when somebody opens it, as in the builder, so that the page around it stays light. */
export function OpenBench({ is }: { is: keyof typeof BENCHES }) {
  const [Bench, setBench] = useState<ComponentType | null>(null);
  const { says, load } = BENCHES[is];
  if (Bench) return <Bench />;
  return (
    <p className={styles.more}>
      <Button
        onClick={async () => {
          const bench = await load();
          setBench(() => bench);
        }}
      >
        {says}
      </Button>
    </p>
  );
}

/** The other examples, whose grounds and typefaces come only once somebody asks for them. */
export function More({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  if (open) return children;
  return (
    <p className={styles.more}>
      <Button onClick={() => setOpen(true)}>More examples</Button>
    </p>
  );
}
