import { makeCalls } from '@/lib/identity/calls.ts';
import { makeReads } from '@/lib/identity/reads.ts';
import { api } from './base.ts';

/**
 * Identity's handlers (docs/design/pages.md, section 6): one for each of the five writes of `identity/contract.ts` in the API's
 * contract, each only handing the call to `lib/identity/calls.ts`, where the order every call follows is written down: session,
 * limits, the website's own checks, one transaction as the signed-in user, the purge after the commit, the answer.
 *
 * On production, until launch, every one of these answers "No such call": `isReachable` leaves them out of the route's router
 * (`lib/api/reachable.ts`, `identityEnabled`), and `base.ts`'s first middleware turns the website's own in-process calls away.
 */
const calls = makeCalls();
const reads = makeReads();

export const identityRoutes = {
  identity: {
    accounts: {
      create: api.identity.accounts.create.handler(({ input, context }) =>
        calls.createAccount(context, input),
      ),
      update: api.identity.accounts.update.handler(({ input, context }) =>
        calls.updateAccount(context, input),
      ),
    },
    elements: {
      add: api.identity.elements.add.handler(({ input, context }) =>
        calls.addElement(context, input),
      ),
      setShown: api.identity.elements.setShown.handler(({ input, context }) =>
        calls.setShown(context, input),
      ),
    },
    pages: {
      publish: api.identity.pages.publish.handler(({ input, context }) =>
        calls.publish(context, input),
      ),
      // The two public reads (P1.5, lib/identity/reads.ts): anyone, no key, kept at the edge for the page's hour.
      get: api.identity.pages.get.handler(({ input, context }) => reads.readPage(context, input)),
      list: api.identity.pages.list.handler(({ input, context }) =>
        reads.listPages(context, input),
      ),
    },
  },
};
