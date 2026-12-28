import type { Files, Page } from '@hrizzup/page';
import { Sheet } from '@/components/sheet/index.tsx';

export type StudioProps = {
  /** The page's id. */
  id: string;
  /** What the server already knows, so the page stands there at once. */
  page?: Page;
  files?: Files;
};

/** The builder: the page itself, to touch and change. For now it only shows it. */
export function Studio({ id, page, files = {} }: StudioProps) {
  return (
    <main data-studio={id}>{page ? <Sheet page={page} files={files} mode="edit" /> : null}</main>
  );
}
