'use client';

import { type ComponentType, type ReactNode, useState } from 'react';
import { Button } from '@/components/ui/button.tsx';
import styles from './bench.module.css';

/** The Look drawer comes when somebody opens it, as in the builder, so that the page around it stays light. */
export function OpenTry() {
  const [Try, setTry] = useState<ComponentType | null>(null);
  if (Try) return <Try />;
  return (
    <p>
      <Button
        onClick={async () => {
          const drawer = await import('./bench-try.tsx');
          setTry(() => drawer.Try);
        }}
      >
        Open the Look drawer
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
