import type { CallExamples } from '../social/kit.ts';
import type {
  AddElementInput,
  AddedElement,
  CreateAccountInput,
  CreatedAccount,
  PageList,
  PageRead,
  PageReadInput,
  PublishedPage,
  PublishInput,
  SetShownInput,
  ShownElement,
  UpdateAccountInput,
  UpdatedAccount,
} from './contract.ts';

/**
 * Identity's examples, every call's input and answer (docs/design/pages.md, section 6), with made-up IDs and times as the
 * API prints them. The stand-in answers with them, the screens are built against them, and `contract.test.ts` holds each to
 * its call's own schemas. Nothing is imported but types, so a screen built against them takes the data and no Zod.
 */

const ACCOUNT_ID = '0196f1c8-7a2b-7c3d-8e4f-5a6b7c8d9e10';
const PAGE_ID = '0196f1c8-7a2b-7c3d-8e4f-5a6b7c8d9e11';
const ROOT_LINK_ID = '0196f1c8-7a2b-7c3d-8e4f-5a6b7c8d9e12';
const ELEMENT_ID = '0196f1c8-7a2b-7c3d-8e4f-5a6b7c8d9e13';

const ORIGIN = 'https://staging.hrizzup.com';

const account = {
  id: ACCOUNT_ID,
  kind: 'business',
  username: 'roundabout_radio',
  displayName: 'Roundabout Radio Repair',
  listed: true,
  claimed: true,
  createdAt: '2026-12-20T09:30:00.000Z',
} as const;

export const createAccountInput: CreateAccountInput = {
  requestId: '0196f1c8-7a2b-7c3d-8e4f-5a6b7c8d9f01',
  kind: 'business',
  username: 'roundabout_radio',
  displayName: 'Roundabout Radio Repair',
};

export const createdAccount: CreatedAccount = {
  account,
  role: 'owner',
  page: { id: PAGE_ID },
  rootLink: { id: ROOT_LINK_ID },
  publicPage: 'updated',
};

export const updateAccountInput: UpdateAccountInput = {
  id: ACCOUNT_ID,
  requestId: '0196f1c8-7a2b-7c3d-8e4f-5a6b7c8d9f02',
  displayName: 'Roundabout Radio Repair Shop',
  listed: false,
};

export const updatedAccount: UpdatedAccount = {
  account: { ...account, displayName: 'Roundabout Radio Repair Shop', listed: false },
  publicPage: 'updated',
};

export const addElementInput: AddElementInput = {
  id: PAGE_ID,
  requestId: '0196f1c8-7a2b-7c3d-8e4f-5a6b7c8d9f03',
  element: 'widgets/moon-phase',
  version: 1,
  kind: 'for_visitors',
  settings: { tokens: {}, slots: { title: 'tonight’s moon', hemisphere: 'north' } },
  linkId: ROOT_LINK_ID,
};

export const addedElement: AddedElement = {
  element: { id: ELEMENT_ID, revision: 1 },
  placement: { linkId: ROOT_LINK_ID, position: 0 },
  page: { draftRevision: 1 },
  publicPage: 'unchanged',
};

export const setShownInput: SetShownInput = {
  id: ELEMENT_ID,
  requestId: '0196f1c8-7a2b-7c3d-8e4f-5a6b7c8d9f04',
  shown: false,
};

export const shownElement: ShownElement = {
  element: { id: ELEMENT_ID, shown: false },
  publicPage: 'updated',
};

export const publishInput: PublishInput = {
  id: PAGE_ID,
  requestId: '0196f1c8-7a2b-7c3d-8e4f-5a6b7c8d9f05',
  draftRevision: 1,
};

export const publishedPage: PublishedPage = {
  version: { number: 1, publishedAt: '2026-12-20T09:45:00.000Z' },
  unchanged: false,
  publicPage: 'updated',
};

/** What a machine asks for one view of a page, and what it reads (docs/design/identity-machine.md, section 7.1). */
export const pageReadInput: PageReadInput = { username: 'roundabout_radio', link: 'repairs' };

export const pageRead: PageRead = {
  account,
  view: {
    link: 'repairs',
    title: 'Repairs',
    listed: true,
    address: `${ORIGIN}/roundabout_radio/repairs`,
    text: `${ORIGIN}/roundabout_radio/repairs.md`,
  },
  views: [
    {
      link: null,
      title: null,
      address: `${ORIGIN}/roundabout_radio`,
      text: `${ORIGIN}/roundabout_radio.md`,
    },
    {
      link: 'repairs',
      title: 'Repairs',
      address: `${ORIGIN}/roundabout_radio/repairs`,
      text: `${ORIGIN}/roundabout_radio/repairs.md`,
    },
  ],
  elements: [
    {
      id: ELEMENT_ID,
      element: 'content/about-me-card',
      version: 1,
      name: 'About me card',
      words: ['Roundabout Radio Repair', 'We mend radios, one dial at a time.'],
      links: [{ href: 'https://example.com/roundabout', profile: true }],
    },
  ],
  omitted: 0,
  version: { number: 1, publishedAt: '2026-12-20T09:45:00.000Z' },
  noindex: false,
};

/** The listed pages' first page, two to a page. */
export const pageListInput = { limit: 2 };

export const pageList: PageList = {
  pages: [
    {
      username: 'roundabout_radio',
      displayName: 'Roundabout Radio Repair',
      kind: 'business',
      publishedAt: '2026-12-20T09:45:00.000Z',
      address: `${ORIGIN}/roundabout_radio`,
      text: `${ORIGIN}/roundabout_radio.md`,
    },
  ],
  next: null,
};

export const identityExamples = {
  'identity.accounts.create': { input: createAccountInput, output: createdAccount },
  'identity.accounts.update': { input: updateAccountInput, output: updatedAccount },
  'identity.elements.add': { input: addElementInput, output: addedElement },
  'identity.elements.setShown': { input: setShownInput, output: shownElement },
  'identity.pages.publish': { input: publishInput, output: publishedPage },
  'identity.pages.get': { input: pageReadInput, output: pageRead },
  'identity.pages.list': { input: pageListInput, output: pageList },
} satisfies CallExamples;
