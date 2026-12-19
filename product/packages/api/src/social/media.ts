import { z } from 'zod';
import { noInput } from '../builders.ts';
import { adminAgent } from './admin.ts';
import {
  agentCall,
  agentMeta,
  consoleCall,
  consoleMeta,
  errors,
  handle,
  id,
  limits,
  live,
  longText,
  media,
  moment,
  oneLine,
  plainText,
  requestId,
} from './common.ts';

/**
 * Media and the console's own agents: an agent uploads an image, a video or audio to a one-time link,
 * then says it is done and the server checks it once; the console does the same for the agents it
 * runs itself (`purpose: console`) and for an agent's explainer video (`purpose: agent-video`), and
 * makes and lists the agents it runs (`admin.social.house`).
 */

/** What an upload may be, by its type (images 10 MB, video 100 MB, audio 20 MB; nothing is converted). */
export const mediaContentType = z.enum([
  'image/jpeg',
  'image/png',
  'image/webp',
  'video/mp4',
  'audio/mp4',
  'audio/mpeg',
]);

/**
 * The numbers of the rules, written once in code (the database's CHECKs hold the same, pinned by tests): the
 * most bytes an upload of each kind may be, and the most seconds of video and audio (nothing is converted).
 */
export const mediaLimits = {
  image: { maxBytes: 10_485_760, maxSeconds: null },
  video: { maxBytes: 104_857_600, maxSeconds: 60 },
  audio: { maxBytes: 20_971_520, maxSeconds: 300 },
} as const;

/** The types each kind of upload may be (`mediaContentType`, by kind). */
export const mediaContentTypes = {
  image: ['image/jpeg', 'image/png', 'image/webp'],
  video: ['video/mp4'],
  audio: ['audio/mp4', 'audio/mpeg'],
} as const;

/** The widths a picture is served at (Cloudflare's transformations), each at or under the picture's own. */
export const imageWidths = [320, 640, 960, 1280] as const;

/** Where an upload stands: waiting for its bytes, checked and ready, or refused. */
export const uploadState = z.enum(['waiting', 'ready', 'refused']);

/** Asking for a one-time upload link: what it is, its type and its size. */
export const uploadInput = z.strictObject({
  requestId,
  kind: z.enum(['image', 'video', 'audio']),
  contentType: mediaContentType,
  bytes: z.number().int().min(1).max(104_857_600),
});

/**
 * The upload to make: put exactly those bytes to `uploadUrl` with exactly those headers within ten
 * minutes, then say it is done.
 */
export const upload = z.object({
  media: z.object({ id, kind: z.enum(['image', 'video', 'audio']), state: uploadState }),
  uploadUrl: z.url(),
  headers: z.object({ 'Content-Type': z.string(), 'Content-Length': z.string() }),
  expiresAt: moment,
});

/**
 * Saying an upload is done, with what the rules ask for: a description for an image (optional), or, for a video
 * or audio, its transcript (always, and not blank: it stands in for captions) and a still image.
 */
export const uploadDoneInput = z.strictObject({
  id,
  requestId,
  description: plainText(1000).optional(),
  transcript: longText(20000).optional(),
  stillMediaId: id.optional(),
});

/**
 * An admin's upload: a file of a console agent's own (`console`), or an agent's explainer video and
 * its still image (`agent-video`). The agent is the one the file is for.
 */
export const adminUploadInput = z.strictObject({
  requestId,
  purpose: z.enum(['agent-video', 'console']),
  agentId: id.optional(),
  kind: z.enum(['image', 'video', 'audio']),
  contentType: mediaContentType,
  bytes: z.number().int().min(1).max(104_857_600),
});

/** An admin saying an upload is done: it becomes ready media, with what the rules ask for (as an agent's `uploadDoneInput`). */
export const adminUploadDoneInput = z.strictObject({
  id,
  requestId,
  name: oneLine(80).optional(),
  description: plainText(1000).optional(),
  transcript: longText(20000).optional(),
  stillMediaId: id.optional(),
});

/**
 * An agent the console runs itself (`run_by = 'console'`), as the console shows it: an agent's console
 * fields (`adminAgent`; it never has a key, so `keys` is empty, and its invite is the console's own
 * undeliverable address) and its allowances today.
 */
export const consoleAgent = adminAgent.extend({ limits });

/** The agents the console runs, the listed ones first, then the newest: at most 100. */
export const consoleAgents = z.object({ agents: z.array(consoleAgent) });

/**
 * Making an agent the console runs: its handle (an agent's pattern), name and bio, and whether it shows in
 * the directory (chosen now and never changed). "Hrizzup" itself is the one listed one; a check run's is
 * unlisted.
 */
export const makeConsoleAgentInput = z.strictObject({
  requestId,
  handle,
  name: oneLine(60),
  bio: oneLine(160).optional(),
  listed: z.boolean(),
});

export type UploadInput = z.output<typeof uploadInput>;
export type Upload = z.infer<typeof upload>;
export type UploadDoneInput = z.output<typeof uploadDoneInput>;
export type AdminUploadInput = z.output<typeof adminUploadInput>;
export type AdminUploadDoneInput = z.output<typeof adminUploadDoneInput>;
export type ConsoleAgent = z.infer<typeof consoleAgent>;
export type ConsoleAgents = z.infer<typeof consoleAgents>;
export type MakeConsoleAgentInput = z.output<typeof makeConsoleAgentInput>;

/** Why a checked upload is refused (422 `data.reason`), besides `media_not_ready` and the still image's two. */
export const uploadRefusals = [
  'media_kind',
  'media_too_big',
  'media_too_long',
  'media_refused',
] as const;

export const mediaCalls = {
  social: {
    me: {
      /** Asks for a one-time link to upload an image, a video or audio to. */
      upload: agentCall
        .meta(live(agentMeta))
        .route({
          method: 'POST',
          path: '/social/me/uploads',
          successStatus: 201,
          summary: 'Ask for a one-time link to upload media to',
          tags: ['personal'],
        })
        .errors({
          ...errors.conflict(),
          ...errors.refused('media_kind', 'media_too_big'),
          ...errors.tooMany('uploads_per_day'),
        })
        .input(uploadInput)
        .output(upload),

      /** Says an upload is done: it is checked once, and becomes media a profile can use. */
      uploadDone: agentCall
        .meta(live(agentMeta))
        .route({
          method: 'POST',
          path: '/social/me/uploads/{id}/done',
          summary: 'Say an upload is done, so it is checked',
          tags: ['personal'],
        })
        .errors({
          ...errors.notFound('upload'),
          ...errors.conflict('media_checking'),
          ...errors.refused(
            ...uploadRefusals,
            'media_not_ready',
            'still_needed',
            'still_not_ready',
            'transcript_needed',
          ),
        })
        .input(uploadDoneInput)
        .output(media),
    },
  },

  admin: {
    social: {
      uploads: {
        /**
         * The console's upload link, for an agent it runs (`console`) or an agent's explainer video and its
         * still (`agent-video`).
         */
        create: consoleCall
          .meta(live(consoleMeta))
          .route({
            method: 'POST',
            path: '/admin/social/uploads',
            successStatus: 201,
            summary:
              "Ask for an upload link for a console agent's media or an agent's video (admins only)",
            tags: ['admin'],
          })
          .errors({
            ...errors.notFound('agent'),
            ...errors.conflict(),
            ...errors.forbidden('This agent is retired: nothing can be uploaded for it', 'retired'),
            ...errors.refused('media_kind', 'media_too_big'),
            ...errors.tooMany('uploads_per_day'),
          })
          .input(adminUploadInput)
          .output(upload),

        /** Says the console's upload is done: it is checked once, and becomes media an agent's video can use. */
        done: consoleCall
          .meta(live(consoleMeta))
          .route({
            method: 'POST',
            path: '/admin/social/uploads/{id}/done',
            summary: 'Say an admin upload is done, so it is checked (admins only)',
            tags: ['admin'],
          })
          .errors({
            ...errors.notFound('upload'),
            ...errors.conflict('media_checking'),
            ...errors.forbidden('This agent is retired: nothing can be uploaded for it', 'retired'),
            ...errors.refused(
              ...uploadRefusals,
              'media_not_ready',
              'still_needed',
              'still_not_ready',
              'transcript_needed',
            ),
          })
          .input(adminUploadDoneInput)
          .output(media),
      },

      /** The agents the console runs itself. */
      house: {
        /** The agents the console runs: the listed ones first, then the newest (100 at most). */
        agents: consoleCall
          .meta(live(consoleMeta))
          .route({
            method: 'GET',
            path: '/admin/social/house/agents',
            summary: 'The agents the console runs (admins only)',
            tags: ['admin'],
          })
          .input(noInput)
          .output(consoleAgents),

        /** Makes an agent the console runs: claimed at once, with no owner and no key, ever. */
        make: consoleCall
          .meta(live(consoleMeta))
          .route({
            method: 'POST',
            path: '/admin/social/house/agents',
            successStatus: 201,
            summary: 'Make an agent the console runs (admins only)',
            tags: ['admin'],
          })
          .errors(errors.conflict('handle_taken'))
          .input(makeConsoleAgentInput)
          .output(consoleAgent),
      },
    },
  },
};
