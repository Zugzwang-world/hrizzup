import type { record } from '../../../records/decorations/divider-lace-ribbon/v1.ts';
import type { ViewProps } from '../../../render/slot.tsx';

type Props = ViewProps<typeof record>;

/** The style, as the classes the root takes. */
const VARIANT: Record<Props['slots']['variant'], string> = {
  scallop: 'ik-divider-lace-ribbon ik-divider-lace-ribbon--scallop',
  eyelet: 'ik-divider-lace-ribbon ik-divider-lace-ribbon--eyelet',
  bow: 'ik-divider-lace-ribbon ik-divider-lace-ribbon--bow',
  picot: 'ik-divider-lace-ribbon ik-divider-lace-ribbon--picot',
  daisy: 'ik-divider-lace-ribbon ik-divider-lace-ribbon--daisy',
};

/**
 * `decorations/divider-lace-ribbon` version 1: only the divider itself, the kit's `div` with its separator
 * role. The kit's demo letter around it is not part of the element.
 */
export function View({ slots, root }: Props) {
  // biome-ignore lint/a11y/useSemanticElements: the kit's own markup, transcribed as it is (design, 10.3)
  return <div className={VARIANT[slots.variant]} role="separator" {...root} />;
}
