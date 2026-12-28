import type { Page, Thing } from '@hrizzup/page';

export const thingOf = (page: Page, id: string): Thing | undefined =>
  page.things.find((thing) => thing.id === id);
