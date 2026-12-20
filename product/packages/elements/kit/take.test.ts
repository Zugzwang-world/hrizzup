import { execFileSync } from 'node:child_process';
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { compareText, listCopies, sha256 } from '../scripts/copies.ts';
import { main, type Roots, refresh, take } from '../scripts/kit.ts';

// A write that fails once, on the file whose path ends with `failing.on`, to prove a refresh puts the
// previous copy back when the disk gives out half way.
const failing = vi.hoisted(() => ({ on: undefined as string | undefined }));
vi.mock('node:fs', async (importOriginal) => {
  const actual = await importOriginal<typeof import('node:fs')>();
  return {
    ...actual,
    writeFileSync: ((...args: Parameters<typeof actual.writeFileSync>) => {
      if (failing.on !== undefined && String(args[0]).endsWith(failing.on)) {
        failing.on = undefined;
        throw new Error('disk full');
      }
      return actual.writeFileSync(...args);
    }) as typeof actual.writeFileSync,
  };
});

const KEY = 'content/tiny-card';
const ELEMENT = `components/${KEY}`;

const META = {
  id: KEY,
  category: 'content',
  provenance: 'common-pattern',
  sources: [{ site: 'example.com', url: 'https://example.com/', note: 'A plain card.' }],
  tokens: { '--ik-bg': 'card background' },
  js: false,
};

const STYLE = `.ik-tiny-card {
  --ik-bg: #fff;
  background: var(--ik-bg);
}
.ik-tiny-card__text {
  margin: 0;
}
`;

const FIRST: { [name: string]: string } = {
  'index.html': `<!doctype html>
<html lang="en">
<body class="ik-demo">
<!-- ik:start -->
<article class="ik-tiny-card"><p class="ik-tiny-card__text">Hello</p></article>
<!-- ik:end -->
</body>
</html>
`,
  'style.css': STYLE,
  'README.md': '# Tiny card\n\nA plain card for the tests.\n',
  'meta.json': `${JSON.stringify(META, null, 2)}\n`,
};

/** A look fix with bytes that a text round trip could change: a CRLF line end and two non-ASCII characters. */
const FIXED_STYLE = STYLE.replace(
  '.ik-tiny-card__text {\n  margin: 0;',
  '.ik-tiny-card__text {\r\n  margin: 0;\n  align-self: flex-start; /* caf\u00e9 \u2603 */',
);

const run = (folder: string, ...args: string[]): string =>
  execFileSync(
    'git',
    ['-C', folder, '-c', 'user.name=Test', '-c', 'user.email=test@example.invalid', ...args],
    {
      encoding: 'utf8',
      env: { ...process.env, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1' },
    },
  ).trim();

let work: string;
let kitFolder: string;
let roots: Roots;

const copyDirectory = (): string => join(roots.kit, KEY, 'v1');
const recordFile = (): string => join(roots.records, KEY, 'v1.ts');
const recordText = (commit: string): string =>
  `export const record = {\n  kit: {\n    commit: '${commit}',\n    path: '${ELEMENT}',\n  },\n};\n`;

/** Writes (or, for null, removes) the element's files in the kit checkout. */
function writeKit(files: { [name: string]: string | null }): void {
  for (const [name, text] of Object.entries(files)) {
    const file = join(kitFolder, ELEMENT, name);
    if (text === null) rmSync(file, { force: true });
    else {
      mkdirSync(dirname(file), { recursive: true });
      writeFileSync(file, text);
    }
  }
}

/** A file's bytes as `commit` holds them (`git cat-file`), never the working tree's. */
function blob(commit: string, name: string): Buffer {
  return execFileSync('git', ['-C', kitFolder, 'cat-file', 'blob', `${commit}:${ELEMENT}/${name}`]);
}

/** Commits what is in the kit checkout; returns the new commit. */
function commitKit(message: string): string {
  run(kitFolder, 'add', '-A');
  run(kitFolder, '-c', 'commit.gpgsign=false', 'commit', '-m', message);
  return run(kitFolder, 'rev-parse', 'HEAD');
}

/** The copy's files and the record, byte for byte, to compare before and after. */
function snapshot(): { copy: { [name: string]: string }; record: string } {
  const copy = Object.fromEntries(
    readdirSync(copyDirectory())
      .sort()
      .map((name) => [name, readFileSync(join(copyDirectory(), name)).toString('base64')]),
  );
  return { copy, record: readFileSync(recordFile()).toString('base64') };
}

let first: string;

beforeEach(async () => {
  failing.on = undefined;
  work = mkdtempSync(join(tmpdir(), 'kit-take-'));
  kitFolder = join(work, 'kit-checkout');
  mkdirSync(kitFolder);
  roots = { kit: join(work, 'copies'), records: join(work, 'records') };
  run(kitFolder, 'init', '-q', '-b', 'main');
  writeKit(FIRST);
  first = commitKit('the element');
  expect(await take(kitFolder, KEY, roots)).toEqual([]);
  mkdirSync(dirname(recordFile()), { recursive: true });
  writeFileSync(recordFile(), recordText(first));
});

afterEach(() => {
  rmSync(work, { recursive: true, force: true });
});

describe('kit take', () => {
  it('copies the kit’s files byte for byte, with kit.json naming the commit, the path and each hash', () => {
    for (const [name, text] of Object.entries(FIRST)) {
      expect(readFileSync(join(copyDirectory(), name), 'utf8')).toBe(text);
    }
    expect(readFileSync(join(copyDirectory(), 'kit.json'), 'utf8')).toBe(
      `${JSON.stringify(
        {
          commit: first,
          files: Object.fromEntries(
            Object.entries(FIRST)
              .sort(([a], [b]) => compareText(a, b))
              .map(([name, text]) => [name, sha256(text)]),
          ),
          path: ELEMENT,
        },
        null,
        2,
      )}\n`,
    );
  });

  it('refuses a taken element, and says what replaces it', async () => {
    const reasons = await take(kitFolder, KEY, roots);
    expect(reasons).toHaveLength(1);
    expect(reasons[0]).toContain('--refresh');
  });

  it('copies each file as the commit holds it, whatever the working tree shows', async () => {
    const other: Roots = { kit: join(work, 'copies-again'), records: join(work, 'records-again') };
    expect(await take(kitFolder, KEY, other)).toEqual([]);
    for (const name of Object.keys(FIRST)) {
      expect(
        readFileSync(join(other.kit, KEY, 'v1', name)).equals(blob(first, name)),
        `${name} against the blob`,
      ).toBe(true);
    }

    // An end-of-line filter keeps a checkout clean while its file's bytes differ from the commit's: the commit holds
    // LF, the working tree CRLF, and `git status` calls that clean.
    run(kitFolder, 'config', 'core.autocrlf', 'true');
    run(kitFolder, 'config', 'core.safecrlf', 'false');
    writeKit({ 'README.md': (FIRST['README.md'] as string).replace(/\n/g, '\r\n') });
    run(kitFolder, 'add', '-A');
    const [inTree, inCommit] = [
      readFileSync(join(kitFolder, ELEMENT, 'README.md')),
      blob(first, 'README.md'),
    ];
    expect(run(kitFolder, 'status', '--porcelain')).toBe('');
    expect(inTree.includes('\r\n')).toBe(true);
    expect(inCommit.includes('\r\n')).toBe(false);

    const filtered: Roots = {
      kit: join(work, 'copies-filtered'),
      records: join(work, 'records-x'),
    };
    expect(await take(kitFolder, KEY, filtered)).toEqual([]);
    const copied = readFileSync(join(filtered.kit, KEY, 'v1', 'README.md'));
    expect(copied.equals(inCommit)).toBe(true);
    expect(copied.equals(inTree)).toBe(false);
    expect(
      JSON.parse(readFileSync(join(filtered.kit, KEY, 'v1', 'kit.json'), 'utf8')).files[
        'README.md'
      ],
    ).toBe(sha256(inCommit));
  });
});

describe('kit take --refresh', () => {
  it('replaces the copy with the kit’s newer files byte for byte, and moves kit.json and the record', async () => {
    const before = snapshot();
    writeKit({ 'style.css': FIXED_STYLE });
    const second = commitKit('a look fix');

    expect(await refresh(kitFolder, KEY, roots)).toEqual([]);

    const bytes = readFileSync(join(kitFolder, ELEMENT, 'style.css'));
    expect(readFileSync(join(copyDirectory(), 'style.css')).equals(bytes)).toBe(true);
    expect(bytes.includes('\r\n')).toBe(true);
    const after = snapshot();
    // Only the stylesheet, kit.json and the record's commit changed.
    for (const name of ['index.html', 'README.md', 'meta.json']) {
      expect(after.copy[name]).toBe(before.copy[name]);
    }
    expect(after.copy['style.css']).not.toBe(before.copy['style.css']);
    expect(Object.keys(after.copy)).toEqual(Object.keys(before.copy));
    expect(JSON.parse(readFileSync(join(copyDirectory(), 'kit.json'), 'utf8'))).toEqual({
      commit: second,
      files: {
        'README.md': sha256(FIRST['README.md'] as string),
        'index.html': sha256(FIRST['index.html'] as string),
        'meta.json': sha256(FIRST['meta.json'] as string),
        'style.css': sha256(bytes),
      },
      path: ELEMENT,
    });
    expect(readFileSync(join(copyDirectory(), 'kit.json'), 'utf8')).toMatch(/\}\n$/);
    expect(readFileSync(recordFile(), 'utf8')).toBe(recordText(second));
    // As a copy under `kit/`, it reads like any other.
    expect(
      listCopies(roots.kit).map((copy) => [copy.key, copy.version, copy.kitJson.commit]),
    ).toEqual([[KEY, 1, second]]);
  });

  it('takes each file as the commit holds it: CRLF bytes as committed, an end-of-line filter ignored', async () => {
    // Committed with no filter: the copy is the blob's bytes, CRLF and all.
    run(kitFolder, 'config', 'core.autocrlf', 'false');
    writeKit({ 'style.css': FIXED_STYLE });
    const second = commitKit('a look fix with a CRLF');
    expect(await refresh(kitFolder, KEY, roots)).toEqual([]);
    const crlf = blob(second, 'style.css');
    expect(crlf.includes('\r\n')).toBe(true);
    expect(readFileSync(join(copyDirectory(), 'style.css')).equals(crlf)).toBe(true);

    // With an end-of-line filter on, the working tree can show other bytes than the commit's and still be
    // clean: the copy, and the hash in kit.json, are the commit's. (A file whose committed blob already holds a
    // CRLF is never converted, so the readme, which holds none, is the one that changes.)
    run(kitFolder, 'config', 'core.autocrlf', 'true');
    run(kitFolder, 'config', 'core.safecrlf', 'false');
    writeKit({ 'README.md': '# Tiny card\r\n\r\nA plain card, a little changed.\r\n' });
    const third = commitKit('a filtered readme change');
    const [inTree, inCommit] = [
      readFileSync(join(kitFolder, ELEMENT, 'README.md')),
      blob(third, 'README.md'),
    ];
    expect(run(kitFolder, 'status', '--porcelain')).toBe('');
    expect(inTree.includes('\r\n')).toBe(true);
    expect(inCommit.includes('\r\n')).toBe(false);
    expect(await refresh(kitFolder, KEY, roots)).toEqual([]);
    const copied = readFileSync(join(copyDirectory(), 'README.md'));
    expect(copied.equals(inCommit)).toBe(true);
    expect(copied.equals(inTree)).toBe(false);
    expect(
      JSON.parse(readFileSync(join(copyDirectory(), 'kit.json'), 'utf8')).files['README.md'],
    ).toBe(sha256(inCommit));
    // The stylesheet's CRLF, committed as it is, comes through as it is.
    expect(readFileSync(join(copyDirectory(), 'style.css')).equals(crlf)).toBe(true);
    expect(readFileSync(recordFile(), 'utf8')).toBe(recordText(third));
  });

  it('has nothing to do on a second run', async () => {
    writeKit({ 'style.css': FIXED_STYLE });
    commitKit('a look fix');
    expect(await refresh(kitFolder, KEY, roots)).toEqual([]);
    const done = snapshot();
    const reasons = await refresh(kitFolder, KEY, roots);
    expect(reasons).toHaveLength(1);
    expect(reasons[0]).toContain('nothing to refresh');
    expect(snapshot()).toEqual(done);
  });

  it('follows the kit’s file set: a script it adds comes in, and one it drops goes out', async () => {
    writeKit({
      'script.js': "document.title = 'x';\n",
      'meta.json': `${JSON.stringify({ ...META, js: true }, null, 2)}\n`,
    });
    const second = commitKit('a script');
    expect(await refresh(kitFolder, KEY, roots)).toEqual([]);
    expect(readFileSync(join(copyDirectory(), 'script.js'), 'utf8')).toBe(
      "document.title = 'x';\n",
    );
    expect(
      JSON.parse(readFileSync(join(copyDirectory(), 'kit.json'), 'utf8')).files['script.js'],
    ).toBe(sha256("document.title = 'x';\n"));
    expect(readFileSync(recordFile(), 'utf8')).toBe(recordText(second));

    writeKit({ 'script.js': null, 'meta.json': FIRST['meta.json'] as string });
    const third = commitKit('no script');
    expect(await refresh(kitFolder, KEY, roots)).toEqual([]);
    expect(existsSync(join(copyDirectory(), 'script.js'))).toBe(false);
    expect(
      Object.keys(JSON.parse(readFileSync(join(copyDirectory(), 'kit.json'), 'utf8')).files),
    ).toEqual(['README.md', 'index.html', 'meta.json', 'style.css']);
    expect(readFileSync(recordFile(), 'utf8')).toBe(recordText(third));
  });

  describe('refuses, and changes nothing,', () => {
    /** Refuses with a reason containing `says`, leaving the copy and the record as they were. */
    async function refused(says: string, key: string = KEY): Promise<void> {
      const before = snapshot();
      const reasons = await refresh(kitFolder, key, roots);
      expect(reasons.length).toBeGreaterThan(0);
      expect(reasons.join('\n')).toContain(says);
      expect(snapshot()).toEqual(before);
    }

    it('an element that isn’t taken yet', async () => {
      writeKit({ 'style.css': FIXED_STYLE });
      commitKit('a look fix');
      const reasons = await refresh(kitFolder, 'content/other-card', roots);
      expect(reasons).toEqual(["kit/content/other-card/v1 doesn't exist: take it first"]);
      expect(existsSync(join(roots.kit, 'content', 'other-card'))).toBe(false);
    });

    it('a key that isn’t category/slug', async () => {
      expect(await refresh(kitFolder, '../tiny-card', roots)).toEqual([
        `"../tiny-card" isn't category/slug`,
      ]);
    });

    it('the kit at the commit the copy already has', async () => {
      await refused('nothing to refresh');
    });

    it('a kit commit behind the copy’s', async () => {
      writeKit({ 'style.css': FIXED_STYLE });
      commitKit('a look fix');
      expect(await refresh(kitFolder, KEY, roots)).toEqual([]);
      run(kitFolder, 'checkout', '-q', first);
      await refused('never goes backwards or sideways');
    });

    it('a kit commit on another line of history', async () => {
      run(kitFolder, 'checkout', '-q', '-b', 'other');
      writeKit({ 'style.css': `${STYLE}/* other */\n` });
      commitKit('another change');
      run(kitFolder, 'checkout', '-q', 'main');
      writeKit({ 'style.css': FIXED_STYLE });
      commitKit('a look fix');
      expect(await refresh(kitFolder, KEY, roots)).toEqual([]);
      run(kitFolder, 'checkout', '-q', 'other');
      await refused('never goes backwards or sideways');
    });

    it('a copy whose commit the kit checkout doesn’t hold', async () => {
      writeKit({ 'style.css': FIXED_STYLE });
      commitKit('a look fix');
      const kitJson = join(copyDirectory(), 'kit.json');
      const text = readFileSync(kitJson, 'utf8').replace(first, 'a'.repeat(40));
      writeFileSync(kitJson, text);
      await refused('never goes backwards or sideways');
    });

    it('a kit checkout with uncommitted changes, tracked or not', async () => {
      writeKit({ 'style.css': FIXED_STYLE });
      commitKit('a look fix');
      writeKit({ 'style.css': `${FIXED_STYLE}/* not committed */\n` });
      await refused('uncommitted changes');
      run(kitFolder, 'checkout', '--', '.');
      writeKit({ 'notes.txt': 'not tracked\n' });
      await refused('uncommitted changes');
    });

    it('an element the kit no longer has at the same path', async () => {
      writeKit({ 'index.html': null, 'style.css': null, 'README.md': null, 'meta.json': null });
      commitKit('the element is gone');
      await refused(`${ELEMENT}/index.html isn't tracked`);
    });

    it('an element the kit moved to another path', async () => {
      run(kitFolder, 'mv', ELEMENT, 'components/content/moved-card');
      commitKit('moved');
      await refused(`${ELEMENT}/index.html isn't tracked`);
    });

    it('a copy whose kit.json names another path', async () => {
      writeKit({ 'style.css': FIXED_STYLE });
      commitKit('a look fix');
      const kitJson = join(copyDirectory(), 'kit.json');
      writeFileSync(
        kitJson,
        readFileSync(kitJson, 'utf8').replace(ELEMENT, 'components/old/place'),
      );
      await refused('a refresh keeps the path');
    });

    it('a record that doesn’t hold the copy’s commit exactly once', async () => {
      writeKit({ 'style.css': FIXED_STYLE });
      commitKit('a look fix');
      writeFileSync(recordFile(), recordText('b'.repeat(40)));
      await refused('0 times, not once');
      writeFileSync(recordFile(), `${recordText(first)}// ${first}\n`);
      await refused('2 times, not once');
    });

    it('an element whose record doesn’t exist', async () => {
      writeKit({ 'style.css': FIXED_STYLE });
      commitKit('a look fix');
      rmSync(recordFile());
      const before = readdirSync(copyDirectory());
      const reasons = await refresh(kitFolder, KEY, roots);
      expect(reasons.join('\n')).toContain("v1.ts doesn't exist");
      expect(readdirSync(copyDirectory())).toEqual(before);
      expect(readFileSync(join(copyDirectory(), 'style.css'), 'utf8')).toBe(STYLE);
    });
  });

  describe('restores the previous copy and record exactly', () => {
    it.each([
      [
        '@font-face',
        5,
        `${STYLE}@font-face { font-family: x; src: url(data:image/png;base64,AA); }\n`,
      ],
      ['a nested rule', 4, `${STYLE}.ik-tiny-card { .ik-tiny-card__x { color: red; } }\n`],
      ['a selector that isn’t the element’s', 4, `${STYLE}.other { color: red; }\n`],
    ])('when the intake rules refuse %s (rule %i)', async (_name, rule, style) => {
      const before = snapshot();
      writeKit({ 'style.css': style });
      commitKit('a change the rules refuse');
      const reasons = await refresh(kitFolder, KEY, roots);
      expect(reasons.length).toBeGreaterThan(0);
      expect(reasons.every((reason) => reason.startsWith(`rule ${rule}:`))).toBe(true);
      expect(snapshot()).toEqual(before);
    });

    it.each([['kit.json'], ['v1.ts']])(
      'when the disk fails while %s is written',
      async (failsOn) => {
        const before = snapshot();
        writeKit({
          'style.css': FIXED_STYLE,
          'script.js': "document.title = 'x';\n",
          'meta.json': `${JSON.stringify({ ...META, js: true }, null, 2)}\n`,
        });
        commitKit('a look fix and a script');
        failing.on = failsOn;
        const reasons = await refresh(kitFolder, KEY, roots);
        expect(reasons).toHaveLength(1);
        expect(reasons[0]).toContain('disk full');
        expect(reasons[0]).toContain('the previous copy and record are back');
        expect(snapshot()).toEqual(before);
        expect(existsSync(join(copyDirectory(), 'script.js'))).toBe(false);
      },
    );
  });
});

describe('the command line', () => {
  it('has --refresh as its only option', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    try {
      expect(await main(['take', kitFolder, KEY, '--version', '2'])).toBe(2);
      expect(await main(['take', kitFolder, KEY, '--version=2'])).toBe(2);
      expect(await main(['take', kitFolder, '--refresh'])).toBe(2);
      expect(await main(['take', kitFolder, KEY, 'extra', '--refresh'])).toBe(2);
      expect(await main(['frobnicate'])).toBe(2);
      expect(error).toHaveBeenCalledTimes(5);
      expect(String(error.mock.calls[0]?.[0])).toContain('[--refresh]');
    } finally {
      error.mockRestore();
    }
  });
});
