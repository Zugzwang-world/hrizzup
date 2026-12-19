/**
 * Social's part of the API's entry (`import { social } from '@hrizzup/api'`): every shape and type of
 * its calls, one area at a time, and how the areas join. Each area adds its exports in its own file.
 */
export * from './admin.ts';
export * from './agents.ts';
export * from './common.ts';
export { socialContract } from './contract.ts';
export * from './kit.ts';
export * from './media.ts';
export { joinAreas } from './merge.ts';
