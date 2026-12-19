import { social } from '@hrizzup/api';
import { adminRoutes } from './admin.ts';
import { agentsRoutes } from './agents.ts';
import { mediaRoutes } from './media.ts';

/**
 * Social's handlers, joined from each area's file (docs/social/build.md, D10 and section 8):
 * `social`, `owner` and `admin.social`, which router.ts takes once. An area is in its own file and
 * never edits this one. A call named by two areas stops the code from loading.
 */
export const socialRoutes = social.joinAreas(adminRoutes, agentsRoutes, mediaRoutes);
