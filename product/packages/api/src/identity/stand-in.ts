import { implement, ORPCError } from '@orpc/server';
import { identityContract } from './contract.ts';
import * as examples from './examples.ts';

const api = implement(identityContract);

/**
 * Identity's stand-in: every call answers with its example, and answers "not signed in" when nobody is
 * (`signedIn: false`), as the real ones do; its two public reads answer anyone. The real ones also refuse a key (403) and know the account, page and element
 * they are asked about; the stand-in takes any ID.
 */
export function identityStandIn(options: { signedIn: boolean }) {
  const signedIn = () => {
    if (!options.signedIn) throw new ORPCError('UNAUTHORIZED', { message: 'Not signed in' });
  };
  return {
    identity: {
      accounts: {
        create: api.identity.accounts.create.handler(() => {
          signedIn();
          return examples.createdAccount;
        }),
        update: api.identity.accounts.update.handler(() => {
          signedIn();
          return examples.updatedAccount;
        }),
      },
      elements: {
        add: api.identity.elements.add.handler(() => {
          signedIn();
          return examples.addedElement;
        }),
        setShown: api.identity.elements.setShown.handler(() => {
          signedIn();
          return examples.shownElement;
        }),
      },
      pages: {
        publish: api.identity.pages.publish.handler(() => {
          signedIn();
          return examples.publishedPage;
        }),
        // The two public reads need no one signed in.
        get: api.identity.pages.get.handler(() => examples.pageRead),
        list: api.identity.pages.list.handler(() => examples.pageList),
      },
    },
  };
}
