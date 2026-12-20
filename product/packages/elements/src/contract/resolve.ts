import { slotProblems, tokenProblems } from './check.ts';
import { envelopeOk, MAX_PROBLEMS } from './envelope.ts';
import type { ElementRecord, Problem } from './types.ts';

/**
 * Rendering's check (design, section 8.6). The database holds settings the write path accepted; drawing checks
 * them again anyway, since a draft may predate a fix, or test data may be set by hand on staging.
 *
 * - The envelope and every slot must pass, else `bad_settings`: an element is never drawn with partial or
 *   default content in place of a person's.
 * - Tokens degrade one at a time: an unknown name, a value its type refuses or an unknown choice is left out,
 *   so the stylesheet's own value applies (the default option's value, or a variant's when the person picked a
 *   variant that sets the token). A token that passes goes into `style`; a choice goes in as its option's CSS
 *   value, never its stored name. The renderer never writes a token the settings don't name.
 */

export type Resolved =
  | {
      readonly ok: true;
      /** Token names to CSS values; only the tokens the settings name and the record accepts. */
      readonly style: { readonly [token: string]: string };
      readonly slots: { readonly [name: string]: unknown };
    }
  | { readonly ok: false; readonly reason: 'bad_settings'; readonly problems: readonly Problem[] };

export function resolveSettings(record: ElementRecord, settings: unknown): Resolved {
  const envelope = envelopeOk(settings);
  if (envelope.length > 0) return { ok: false, reason: 'bad_settings', problems: envelope };
  const { tokens, slots } = settings as {
    tokens: { [name: string]: unknown };
    slots: { [name: string]: unknown };
  };
  const problems = slotProblems(record, slots).slice(0, MAX_PROBLEMS);
  if (problems.length > 0) return { ok: false, reason: 'bad_settings', problems };
  const style: { [token: string]: string } = {};
  const refused = new Set(tokenProblems(record, tokens).map((problem) => problem.path));
  for (const [name, value] of Object.entries(tokens)) {
    if (refused.has(`tokens.${name}`)) continue;
    const spec = record.tokens[name as keyof typeof record.tokens];
    if (!spec || typeof value !== 'string') continue;
    style[name] =
      spec.type === 'choice'
        ? (spec.options.find((option) => option.name === value)?.value ?? '')
        : value;
  }
  return { ok: true, style, slots };
}
