import type { z } from 'zod';
import type { Refusal } from '../refusal.ts';
import { a } from './a.ts';
import { b } from './b.ts';
import { c } from './c.ts';
import { d } from './d.ts';
import { e } from './e.ts';
import { f } from './f.ts';
import { g } from './g.ts';

/** Every call of the builder, one table for each part of it. Server only: a browser takes the types from here and nothing else. */
export const calls = { ...a, ...b, ...c, ...d, ...e, ...f, ...g };

export type Calls = typeof calls;
export type CallName = keyof Calls;
export type CallIn<N extends CallName> = z.input<Calls[N]['in']>;
export type CallOut<N extends CallName> = z.output<Calls[N]['out']>;
export type Refused = { ok: false; why: Refusal['why']; says: string };
export type Answer<N extends CallName> = ({ ok: true } & CallOut<N>) | Refused;
