import type { Look } from '@hrizzup/page';
import type { Dressed } from '@hrizzup/remix';
import { Letters, type LettersProps, lettersOf } from '@/components/remix/letters.tsx';

type Props = Pick<LettersProps, 'text' | 'size' | 'align' | 'as' | 'seed'> & {
  readonly look: Look;
  readonly dressed: Dressed;
};

/** A title in the page's made letters. It stands in a file of its own, so a page in plain type never fetches how letters are made. */
export default function Made({ look, dressed, ...title }: Props) {
  return <Letters {...lettersOf(look, dressed)} {...title} />;
}
