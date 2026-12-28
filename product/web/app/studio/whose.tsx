import { createHash } from 'node:crypto';
import { asking } from './open.ts';

/**
 * Whose screen this is, as a mark that says nothing about them: by it `public/studio-copy.js` knows when somebody else sits at the
 * same browser, and throws away the screens it kept. Every page of the studio that shows something of one's own has it; one without
 * it is never kept.
 */
export async function Whose() {
  const context = await asking();
  if (!context) return null;
  const { account, secret } = context.me;
  const mark = createHash('sha256').update(`studio of ${account ?? secret ?? 'nobody'}`);
  return <meta name="studio-of" content={mark.digest('base64url').slice(0, 22)} />;
}
