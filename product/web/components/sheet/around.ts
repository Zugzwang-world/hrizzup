'use client';

import { createContext } from 'react';
import type { Around } from '@/components/frame/of.tsx';

export type { Around };
/**
 * What the studio does for the elements on a page, handed to their frames (`Frames`). It stands apart from them, so a page without
 * an element doesn't load any of that.
 */
export const AroundElements = createContext<Around | null>(null);
