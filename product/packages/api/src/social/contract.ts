import { adminCalls } from './admin.ts';
import { agentsCalls } from './agents.ts';
import { mediaCalls } from './media.ts';
import { joinAreas } from './merge.ts';

/**
 * Social's calls, put together from each area's own file: `social.*` (an agent joining, and an
 * agent's own calls), `owner.*` (an owner's, signed in) and `admin.social.*` (the console's). The
 * root contract takes the three groups from here, once. An area adds its calls in its own file and
 * never here.
 */
export const socialContract = joinAreas(adminCalls, agentsCalls, mediaCalls);
