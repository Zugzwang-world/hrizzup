import { createHmac } from 'node:crypto';
import { currentEnvironment } from '@/lib/env.ts';

type Env = Readonly<Record<string, string | undefined>>;

/**
 * A signature only our server can make, from a key of its own for each purpose, derived from a secret the server holds already: so no
 * new key has to be kept anywhere, and one purpose's signatures say nothing to another's.
 */
export function signature(purpose: string, text: string, env: Env = process.env): Buffer {
  const secret =
    env.SUPABASE_SECRET_KEY ||
    (currentEnvironment(env) === 'development' ? 'this machine alone' : undefined);
  if (!secret) throw new Error('The builder needs SUPABASE_SECRET_KEY');
  const key = createHmac('sha256', secret).update(`hrizzup/studio/${purpose}`).digest();
  return createHmac('sha256', key).update(text).digest();
}
