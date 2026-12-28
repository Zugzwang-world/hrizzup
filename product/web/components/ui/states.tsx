import { Button } from './button.tsx';
import styles from './ui.module.css';

type Act = { says: string; href?: string; do?: () => void };

function ActButton({ act, kind }: { act: Act; kind: 'main' | 'plain' }) {
  return act.href ? (
    <Button kind={kind} href={act.href}>
      {act.says}
    </Button>
  ) : (
    <Button kind={kind} onClick={act.do}>
      {act.says}
    </Button>
  );
}

/** Nothing here yet: faintly, what could stand here, one line, one button. Never "No items". */
export function Empty({
  title,
  says,
  picture,
  act,
}: {
  title: string;
  says?: string;
  picture?: React.ReactNode;
  act?: Act;
}) {
  return (
    <div className={styles.state}>
      {picture && (
        <div className={styles.statePicture} aria-hidden="true">
          {picture}
        </div>
      )}
      <h2>{title}</h2>
      {says && <p>{says}</p>}
      {act && <ActButton act={act} kind="main" />}
    </div>
  );
}

/**
 * Something is on its way: the shape of what comes stands there already (`children`), so nothing jumps. The words come only after two
 * seconds, by CSS alone, so a fast answer never flashes them.
 */
export function Wait({ says, children }: { says: string; children?: React.ReactNode }) {
  return (
    <div className={styles.wait}>
      <div aria-busy="true">{children ?? <span className={styles.waitShape} />}</div>
      <p role="status">{says}</p>
    </div>
  );
}

/** Something went wrong: what happened, what is safe, what to do now, in this order. The fault is ours, never the person's. */
export function Failed({ happened, safe, act }: { happened: string; safe?: string; act?: Act }) {
  return (
    <div className={styles.failed} role="alert">
      <p>
        <strong>{happened}</strong>
        {safe && <> {safe}</>}
      </p>
      {act && <ActButton act={act} kind="plain" />}
    </div>
  );
}
