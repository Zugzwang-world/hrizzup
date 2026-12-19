import { type Transaction, transaction } from '@hrizzup/db';
import type { Pool } from 'pg';

/**
 * Whether the account is an admin, asked of the database itself (`admin.is_admin()`, which checks the
 * admins table) as the app's own role with the account set, in one transaction. The console's gate
 * (`consoleAdmin`, in `./console.ts`) is its only reader; it has a file of its own so a test can stand
 * the database's answer in for it.
 */
export async function isAdmin(pool: Pick<Pool, 'connect'>, account: string): Promise<boolean> {
  return transaction(
    pool,
    async (tx: Transaction) => {
      const { rows } = await tx.query<{ answer: boolean }>('select admin.is_admin() as answer');
      return rows[0]?.answer === true;
    },
    { account },
  );
}
