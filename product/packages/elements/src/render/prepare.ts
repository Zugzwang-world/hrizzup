import { resolveSettings } from '../contract/resolve.ts';
import type { ElementRecord, Problem } from '../contract/types.ts';
import { generatedCss } from '../generated/index.ts';
import { findRecord, versionKey as versionKeyOf } from '../records/index.ts';
import { HOST_HREF, HOST_SHEET } from './host.ts';

/**
 * Getting elements ready to draw (design, section 11): each one's record found, its settings checked again
 * (the database holds what the write path accepted; a draft may predate a fix), and each version's stylesheet
 * listed once. Pure and synchronous; no React.
 */

export type ElementInput = {
  readonly key: string;
  readonly version: number;
  readonly settings: unknown;
  /** Unique within one call: `^[a-z0-9][a-z0-9-]{0,39}$`. P1.4 passes each page element's ID. */
  readonly instance: string;
};

export type PreparedOk = {
  readonly ok: true;
  readonly versionKey: string;
  readonly instance: string;
  readonly record: ElementRecord;
  readonly slots: unknown;
  /** The token overrides, as the root's custom properties; only the tokens the settings name. */
  readonly style: { readonly [token: string]: string };
  /** FNV-1a over the canonical JSON of the resolved settings: new settings mean a new mount. */
  readonly hash: string;
};

export type Prepared =
  | PreparedOk
  | {
      readonly ok: false;
      readonly instance: string;
      readonly reason: 'unknown_element' | 'bad_settings';
      readonly problems: readonly Problem[];
    };

export type StyleSheet = { readonly href: string; readonly css: string };

const INSTANCE = /^[a-z0-9][a-z0-9-]{0,39}$/;

/** JSON with every object's keys in code-unit order, so equal settings give equal text. */
export function canonicalJson(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(canonicalJson).join(',')}]`;
  if (typeof value === 'object' && value !== null) {
    const entries = Object.entries(value).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
    return `{${entries.map(([k, v]) => `${JSON.stringify(k)}:${canonicalJson(v)}`).join(',')}}`;
  }
  return JSON.stringify(value);
}

/** FNV-1a (32 bits) over the text's UTF-16 code units, as 8 hexadecimal digits. */
export function fnv1a(text: string): string {
  let hash = 0x811c9dc5;
  for (let index = 0; index < text.length; index++) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash.toString(16).padStart(8, '0');
}

/**
 * What a page needs to draw its elements: each element's answer, in the order given, and the stylesheets,
 * the host sheet first and then each element version's, once, in the order of first appearance. A page with
 * nothing to draw gets no stylesheet. A repeated or malformed `instance` throws: it is our bug, not a
 * person's data. Logs name the `key@version` and the problem codes, never settings.
 */
export function prepareElements(items: readonly ElementInput[]): {
  readonly styles: readonly StyleSheet[];
  readonly elements: readonly Prepared[];
} {
  const seen = new Set<string>();
  const sheets = new Map<string, string>();
  const elements = items.map((item): Prepared => {
    if (typeof item.instance !== 'string' || !INSTANCE.test(item.instance)) {
      throw new Error(`prepareElements: an instance must match ${INSTANCE}`);
    }
    if (seen.has(item.instance)) {
      throw new Error(`prepareElements: the instance "${item.instance}" is used twice`);
    }
    seen.add(item.instance);
    const versionKey = versionKeyOf(item.key, item.version);
    const record = findRecord(item.key, item.version);
    if (!record) {
      console.error(`element ${versionKey}: not a known element version`);
      return {
        ok: false,
        instance: item.instance,
        reason: 'unknown_element',
        problems: [{ path: '', code: 'unknown_element' }],
      };
    }
    const resolved = resolveSettings(record, item.settings);
    if (!resolved.ok) {
      console.error(
        `element ${versionKey}: settings refused (${[...new Set(resolved.problems.map((problem) => problem.code))].join(', ')})`,
      );
      return {
        ok: false,
        instance: item.instance,
        reason: 'bad_settings',
        problems: resolved.problems,
      };
    }
    if (!sheets.has(versionKey)) sheets.set(versionKey, generatedCss[versionKey] ?? '');
    return {
      ok: true,
      versionKey,
      instance: item.instance,
      record,
      slots: resolved.slots,
      style: resolved.style,
      hash: fnv1a(canonicalJson({ style: resolved.style, slots: resolved.slots })),
    };
  });
  const styles: StyleSheet[] =
    sheets.size === 0
      ? []
      : [
          { href: HOST_HREF, css: HOST_SHEET },
          ...[...sheets].map(([versionKey, css]) => ({ href: `ik:${versionKey}`, css })),
        ];
  return { styles, elements };
}
