import { AwsClient } from 'aws4fetch';

/**
 * Where uploads are signed, read and kept (docs/social/media-design.md, 7.2 and 7.3): the website's two R2
 * buckets of its environment, reached with `aws4fetch` (S3's own protocol, path-style addresses). The
 * uploads bucket holds what an agent PUT to its one-time link until it is checked (its own one-day rule
 * clears the rest); the media bucket holds what passed, under a key that never changes.
 *
 * - **`mediaStorage()` is null** unless all five names are set (`R2_ENDPOINT`, `R2_BUCKET_UPLOADS`,
 *   `R2_BUCKET_MEDIA`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`): a place with no storage answers uploads
 *   with a 503, never a half-made upload.
 * - **A network failure or a 5xx** (and the same for 408 and 429) throws `StorageUnavailable`: the check is
 *   released and tried again. **A file that changed or vanished while it was being checked** throws
 *   `StorageChanged` (the check's `If-Match` failed): the upload is refused.
 * - **Every read says which version of the file it wants** (`If-Match`, the ETag the check began with), and
 *   no read holds more bytes than the caller allowed.
 * - **Nothing here ever prints a key or a signed address.**
 */

/** The storage was unreachable or failed (a network error, a 5xx, a rate limit): a passing failure. */
export class StorageUnavailable extends Error {
  constructor(what: string) {
    super(`Storage was unavailable: ${what}`);
    this.name = 'StorageUnavailable';
  }
}

/** The file changed or went away after the check began. */
export class StorageChanged extends Error {
  constructor(what: string) {
    super(`The upload changed during its check: ${what}`);
    this.name = 'StorageChanged';
  }
}

/** What `HEAD` says about a stored file. */
export type ObjectHead = { size: number; etag: string; contentType: string | null };

/** A signed `PUT` for one upload: where to send it and the headers to send, exactly. */
export type Presigned = {
  url: string;
  headers: { 'Content-Type': string; 'Content-Length': string };
};

type Signal = { signal?: AbortSignal };

/** What a copy between the buckets did. `refused` is a bucket that won't copy this way (the caller reads and puts instead). */
export type CopyResult =
  | { status: 'copied'; etag: string | null }
  | { status: 'changed' }
  | { status: 'missing' }
  | { status: 'refused' };

/** The storage the checks use: this interface, so a test can hold both buckets in memory. */
export type Storage = {
  /** A link to PUT one file to the uploads bucket, good for `seconds` (60 to 600). No network. */
  presignPut(input: {
    key: string;
    contentType: string;
    bytes: number;
    seconds: number;
  }): Promise<Presigned>;
  /** The upload's size, ETag and stored type; null when no file is there. */
  head(key: string, options?: Signal): Promise<ObjectHead | null>;
  /** Bytes of the upload (`start` to `end`, exclusive; the whole file when both are left out) of the version `ifMatch`, at most `maxBytes`. */
  read(
    key: string,
    options: { ifMatch: string; maxBytes: number; start?: number; end?: number } & Signal,
  ): Promise<Uint8Array>;
  /** The whole upload of the version `ifMatch`, as a stream of chunks. */
  stream(key: string, options: { ifMatch: string } & Signal): Promise<AsyncIterable<Uint8Array>>;
  /** Stores a checked file in the media bucket, to be served for a year without change. */
  putMedia(key: string, body: Uint8Array, contentType: string, options?: Signal): Promise<void>;
  /** Copies the upload of the version `etag` to the media bucket, without it passing through here. */
  copyToMedia(
    uploadKey: string,
    mediaKey: string,
    options: { etag: string; contentType: string } & Signal,
  ): Promise<CopyResult>;
  /** Deletes an upload once it is settled. Never rejects: the bucket's own one-day rule clears what a failure leaves. */
  removeUpload(key: string): Promise<void>;
  /** Deletes a file from the media bucket. Never rejects: it answers whether the file is gone, so a caller that keeps a list of them tries again. */
  removeMedia(key: string): Promise<boolean>;
  /** A file of the media bucket, or the piece of it that `range` (one simple `bytes=a-b`) asks for; null when it isn't there. */
  openMedia(key: string, options?: { range?: string } & Signal): Promise<MediaRead | null>;
  /** Every file of the media bucket whose key begins with `prefix`, with its size. */
  listMedia(prefix: string, options?: Signal): Promise<Map<string, number>>;
};

/** A read of the media bucket, as the bucket answered it: `length` is what this answer carries, `range` its `Content-Range`. */
export type MediaRead = {
  status: 200 | 206 | 416;
  type: string;
  length: number;
  range?: string;
  body: ReadableStream<Uint8Array> | null;
};

type Env = Readonly<Record<string, string | undefined>>;

/** A body's chunks, a read that fails on the way (a dropped connection) being `StorageUnavailable`, as a failed `read` is. */
async function* guarded(chunks: AsyncIterable<Uint8Array>): AsyncGenerator<Uint8Array> {
  try {
    yield* chunks;
  } catch (error) {
    throw new StorageUnavailable(error instanceof Error ? error.name : 'a read failed');
  }
}

const IMMUTABLE = 'public, max-age=31536000, immutable';

/** The waits before the two retries of a 5xx or 429, in milliseconds. */
const RETRY_WAITS = [50, 150];

/** A stored ETag without its quotes (a weak mark too), to compare two. */
export const plainEtag = (etag: string) => etag.replace(/^W\//, '').replaceAll('"', '');

const XML_MARKS: Readonly<Record<string, string>> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
};
/** The text of the first `<name>` in a bucket's answer. */
const inXml = (text: string, name: string): string | undefined =>
  new RegExp(`<${name}>([^<]*)</${name}>`)
    .exec(text)?.[1]
    ?.replace(/&(\w+);/g, (all, mark: string) => XML_MARKS[mark] ?? all);

/** The storage for this environment, or null when any of its five names isn't set. */
export function mediaStorage(env: Env = process.env): Storage | null {
  const endpoint = env.R2_ENDPOINT?.replace(/\/$/, '');
  const [uploads, media] = [env.R2_BUCKET_UPLOADS, env.R2_BUCKET_MEDIA];
  const [accessKeyId, secretAccessKey] = [env.R2_ACCESS_KEY_ID, env.R2_SECRET_ACCESS_KEY];
  if (!endpoint || !uploads || !media || !accessKeyId || !secretAccessKey) return null;
  const aws = new AwsClient({ accessKeyId, secretAccessKey, service: 's3', region: 'auto' });
  const address = (bucket: string, key: string) => `${endpoint}/${bucket}/${key}`;

  /**
   * One signed request, sent with `fetch(url, init)` and never as a `Request` object: Next's patched `fetch`
   * clones a `Request`'s body into a stream, which R2 answers 411 (length required) for a PUT. A 5xx or 429 is
   * tried twice more after short waits (the library's own retries are ten, with waits that outlast a check's
   * deadline); a network failure (or an abort) is `StorageUnavailable`.
   */
  const send = async (
    url: string,
    init: {
      method: string;
      headers?: Record<string, string>;
      body?: Uint8Array;
      signal?: AbortSignal;
    },
  ): Promise<Response> => {
    for (let attempt = 0; ; attempt++) {
      let response: Response;
      try {
        const signed = await aws.sign(url, {
          method: init.method,
          ...(init.headers ? { headers: init.headers } : {}),
          ...(init.body ? { body: init.body as unknown as BodyInit } : {}),
        });
        response = await fetch(signed.url, {
          method: init.method,
          headers: signed.headers,
          ...(init.body ? { body: init.body as unknown as BodyInit } : {}),
          ...(init.signal ? { signal: init.signal } : {}),
          cache: 'no-store',
        });
      } catch (error) {
        throw new StorageUnavailable(error instanceof Error ? error.name : 'a network failure');
      }
      if ((response.status >= 500 || response.status === 429) && attempt < RETRY_WAITS.length) {
        await response.body?.cancel().catch(() => undefined);
        await new Promise((resolve) => setTimeout(resolve, RETRY_WAITS[attempt]));
        continue;
      }
      return response;
    }
  };
  /** Throws for any answer that isn't one of the `allowed` statuses: a passing failure. */
  const unlessOk = async (response: Response, ...allowed: number[]): Promise<Response> => {
    if (allowed.includes(response.status)) return response;
    await response.body?.cancel().catch(() => undefined);
    throw new StorageUnavailable(`status ${response.status}`);
  };
  const reading = (options: { ifMatch: string } & Signal) => ({
    headers: { 'If-Match': options.ifMatch },
    ...(options.signal ? { signal: options.signal } : {}),
  });

  return {
    async presignPut({ key, contentType, bytes, seconds }) {
      const target = new URL(address(uploads, key));
      target.searchParams.set('X-Amz-Expires', String(seconds));
      const headers = { 'Content-Type': contentType, 'Content-Length': String(bytes) } as const;
      const signed = await aws.sign(target.href, {
        method: 'PUT',
        headers,
        aws: { signQuery: true, allHeaders: true },
      });
      return { url: signed.url, headers: { ...headers } };
    },

    async head(key, options) {
      const response = await send(address(uploads, key), {
        method: 'HEAD',
        ...(options?.signal ? { signal: options.signal } : {}),
      });
      if (response.status === 404) return null;
      await unlessOk(response, 200);
      const length = response.headers.get('content-length');
      const size = length === null ? Number.NaN : Number(length);
      const etag = response.headers.get('etag');
      if (!Number.isSafeInteger(size) || size < 0 || etag === null) {
        throw new StorageUnavailable('a file with no size or no ETag');
      }
      return { size, etag, contentType: response.headers.get('content-type') };
    },

    async read(key, options) {
      const ranged = options.start !== undefined && options.end !== undefined;
      const response = await send(address(uploads, key), {
        method: 'GET',
        headers: {
          'If-Match': options.ifMatch,
          ...(ranged ? { Range: `bytes=${options.start}-${(options.end ?? 1) - 1}` } : {}),
        },
        ...(options.signal ? { signal: options.signal } : {}),
      });
      if (response.status === 412 || response.status === 404) {
        await response.body?.cancel().catch(() => undefined);
        throw new StorageChanged(`status ${response.status}`);
      }
      await unlessOk(response, 200, 206);
      const length = Number(response.headers.get('content-length'));
      if (Number.isFinite(length) && length > options.maxBytes) {
        await response.body?.cancel().catch(() => undefined);
        throw new StorageChanged('more bytes than asked for');
      }
      const reader = response.body?.getReader();
      if (!reader) return new Uint8Array(0);
      const parts: Uint8Array[] = [];
      let total = 0;
      for (;;) {
        let next: ReadableStreamReadResult<Uint8Array>;
        try {
          next = await reader.read();
        } catch (error) {
          throw new StorageUnavailable(error instanceof Error ? error.name : 'a read failed');
        }
        if (next.done) break;
        total += next.value.length;
        if (total > options.maxBytes) {
          await reader.cancel().catch(() => undefined);
          throw new StorageChanged('more bytes than asked for');
        }
        parts.push(next.value);
      }
      const whole = new Uint8Array(total);
      let at = 0;
      for (const part of parts) {
        whole.set(part, at);
        at += part.length;
      }
      return whole;
    },

    async stream(key, options) {
      const response = await send(address(uploads, key), { method: 'GET', ...reading(options) });
      if (response.status === 412 || response.status === 404) {
        await response.body?.cancel().catch(() => undefined);
        throw new StorageChanged(`status ${response.status}`);
      }
      await unlessOk(response, 200);
      if (!response.body) throw new StorageUnavailable('an answer with no body');
      return guarded(response.body as unknown as AsyncIterable<Uint8Array>);
    },

    async putMedia(key, body, contentType, options) {
      const response = await send(address(media, key), {
        method: 'PUT',
        headers: { 'Content-Type': contentType, 'Cache-Control': IMMUTABLE },
        body,
        ...(options?.signal ? { signal: options.signal } : {}),
      });
      await unlessOk(response, 200);
      await response.body?.cancel().catch(() => undefined);
    },

    async copyToMedia(uploadKey, mediaKey, options) {
      const response = await send(address(media, mediaKey), {
        method: 'PUT',
        headers: {
          'x-amz-copy-source': `/${uploads}/${uploadKey}`,
          'x-amz-copy-source-if-match': options.etag,
          'x-amz-metadata-directive': 'REPLACE',
          'Content-Type': options.contentType,
          'Cache-Control': IMMUTABLE,
        },
        ...(options.signal ? { signal: options.signal } : {}),
      });
      if (response.status === 412) return { status: 'changed' };
      if (response.status === 404) return { status: 'missing' };
      if ([400, 403, 501].includes(response.status)) return { status: 'refused' };
      await unlessOk(response, 200);
      const text = await response.text().catch(() => '');
      if (text.includes('<Error>')) throw new StorageUnavailable('a copy that answered an error');
      // R2 writes the ETag's quotes as XML entities (`&quot;`), which `plainEtag` would not see through.
      const etag = /<ETag>([^<]+)<\/ETag>/
        .exec(text)?.[1]
        ?.replaceAll('&quot;', '"')
        .replaceAll('&#34;', '"');
      return { status: 'copied', etag: etag ?? null };
    },

    async removeUpload(key) {
      await send(address(uploads, key), { method: 'DELETE' })
        .then((response) => response.body?.cancel())
        .catch(() => undefined);
    },

    async removeMedia(key) {
      try {
        const response = await send(address(media, key), { method: 'DELETE' });
        await response.body?.cancel().catch(() => undefined);
        return response.ok || response.status === 404;
      } catch {
        return false;
      }
    },

    async openMedia(key, options) {
      const response = await send(address(media, key), {
        method: 'GET',
        ...(options?.range === undefined ? {} : { headers: { Range: options.range } }),
        ...(options?.signal ? { signal: options.signal } : {}),
      });
      if (response.status === 404) {
        await response.body?.cancel().catch(() => undefined);
        return null;
      }
      await unlessOk(response, 200, 206, 416);
      const status = response.status as MediaRead['status'];
      const range = response.headers.get('content-range');
      if (status === 416) {
        await response.body?.cancel().catch(() => undefined);
        return { status, type: '', length: 0, ...(range ? { range } : {}), body: null };
      }
      const length = Number(response.headers.get('content-length') ?? Number.NaN);
      if (!Number.isSafeInteger(length) || (status === 206 && range === null)) {
        await response.body?.cancel().catch(() => undefined);
        throw new StorageUnavailable('a file with no size, or a piece without its place');
      }
      return {
        status,
        type: response.headers.get('content-type') ?? 'application/octet-stream',
        length,
        ...(range ? { range } : {}),
        body: response.body,
      };
    },

    async listMedia(prefix, options) {
      const found = new Map<string, number>();
      let next: string | undefined;
      do {
        const target = new URL(`${endpoint}/${media}`);
        target.searchParams.set('list-type', '2');
        target.searchParams.set('prefix', prefix);
        if (next !== undefined) target.searchParams.set('continuation-token', next);
        const response = await unlessOk(
          await send(target.href, {
            method: 'GET',
            ...(options?.signal ? { signal: options.signal } : {}),
          }),
          200,
        );
        const text = await response.text().catch(() => '');
        if (!text.includes('</ListBucketResult>')) throw new StorageUnavailable('a cut-off list');
        for (const [, one = ''] of text.matchAll(/<Contents>([\s\S]*?)<\/Contents>/g)) {
          const key = inXml(one, 'Key');
          if (key !== undefined) found.set(key, Number(inXml(one, 'Size')));
        }
        next =
          inXml(text, 'IsTruncated') === 'true' ? inXml(text, 'NextContinuationToken') : undefined;
      } while (next !== undefined);
      return found;
    },
  };
}
