import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  COPIED_FILES,
  type Copy,
  GENERATED_ROOT,
  KIT_ROOT,
  type KitJson,
  kitJsonText,
  listCopies,
  PACKAGE_ROOT,
  RECORDS_ROOT,
  sha256,
} from './copies.ts';
import { generateCss, generatedIndex, generatedModule } from './generate.ts';
import { intakeViolations } from './intake.ts';

/**
 * Takes an element from the indie kit into this package, and makes the CSS generated from it (design,
 * section 5).
 *
 *   pnpm --filter @hrizzup/elements kit take <kit-folder> <category>/<slug>
 *   pnpm --filter @hrizzup/elements kit take <kit-folder> <category>/<slug> --refresh
 *   pnpm --filter @hrizzup/elements kit generate
 *   pnpm --filter @hrizzup/elements kit check
 *
 * `take` copies version 1 of an element byte for byte, as the kit's commit holds it (`git cat-file`, never the
 * working tree), with `kit.json` (the kit's commit, the element's path
 * there and each file's SHA-256), and runs the intake rules; a failure deletes the copy and says why.
 * `take --refresh` replaces a taken version 1 with the kit's newer files, for a look fix that leaves the
 * contract as it is: the kit's checkout must be clean and ahead of the copy's commit, the intake rules must
 * pass, and the element's record gets the new commit; a failure leaves the copy and the record as they were.
 * It is the only option: taking a later version (`--version`) waits for the first time one is needed (open
 * question 1), and a taken copy changes in no other way.
 * `generate` writes `src/generated/**` from every copy; `check` says whether those files are current.
 */

const git = (folder: string, ...args: string[]): string =>
  execFileSync('git', ['-C', folder, ...args], { encoding: 'utf8' });

/**
 * One file's bytes as the kit's commit holds them (`git cat-file blob <commit>:<path>`), never the working tree's: a
 * checkout can show a file with other bytes than the commit's (an end-of-line or smudge filter, `skip-worktree`)
 * and still count as clean, and the copy, `kit.json`'s hashes and the record must name what the commit holds.
 */
const blobAt = (folder: string, commit: string, path: string): Buffer =>
  execFileSync('git', ['-C', folder, 'cat-file', 'blob', `${commit}:${path}`], {
    maxBuffer: 256 * 1024 * 1024,
  });

const KEY_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*\/[a-z0-9]+(-[a-z0-9]+)*$/;
const REQUIRED_FILES = ['index.html', 'style.css', 'README.md', 'meta.json'] as const;

/** Where the copies and the records live; the tests point it at a temporary folder. */
export type Roots = { readonly kit: string; readonly records: string };
const PACKAGE_ROOTS: Roots = { kit: KIT_ROOT, records: RECORDS_ROOT };

type Refused = { readonly reasons: string[] };

/** The kit checkout's HEAD, or why nothing can be taken from it. */
function kitHead(kitFolder: string): { commit: string } | Refused {
  if (git(kitFolder, 'status', '--porcelain').trim() !== '') {
    return { reasons: ['the kit checkout has uncommitted changes: commit or stash them first'] };
  }
  const commit = git(kitFolder, 'rev-parse', 'HEAD').trim();
  if (!/^[0-9a-f]{40}$/.test(commit))
    return { reasons: [`the kit's HEAD isn't a commit (${commit})`] };
  return { commit };
}

/** The element's files that are tracked in the kit, or why it can't be taken. */
function kitFiles(
  kitFolder: string,
  key: string,
  commit: string,
): { names: (typeof COPIED_FILES)[number][] } | Refused {
  const path = `components/${key}`;
  const tracked = new Set(git(kitFolder, 'ls-files', '--', path).split('\n').filter(Boolean));
  const names = COPIED_FILES.filter((name) => tracked.has(`${path}/${name}`));
  for (const required of REQUIRED_FILES) {
    if (!names.includes(required)) {
      return { reasons: [`${path}/${required} isn't tracked in the kit at ${commit}`] };
    }
  }
  return { names };
}

/** Whether `older` is an ancestor of `newer` in the kit; false too when the checkout doesn't hold `older`. */
function isAncestor(kitFolder: string, older: string, newer: string): boolean {
  try {
    execFileSync('git', ['-C', kitFolder, 'merge-base', '--is-ancestor', older, newer], {
      stdio: 'ignore',
    });
    return true;
  } catch {
    return false;
  }
}

/** Takes version 1 of an element; returns the reasons it was refused (empty when taken). */
export async function take(
  kitFolder: string,
  key: string,
  roots: Roots = PACKAGE_ROOTS,
): Promise<string[]> {
  if (!KEY_PATTERN.test(key)) return [`"${key}" isn't category/slug`];
  const target = join(roots.kit, key);
  if (existsSync(target)) {
    return [`kit/${key} is already taken: \`--refresh\` replaces it with the kit's newer files`];
  }
  const head = kitHead(kitFolder);
  if ('reasons' in head) return head.reasons;
  const { commit } = head;
  const found = kitFiles(kitFolder, key, commit);
  if ('reasons' in found) return found.reasons;
  const { names } = found;
  const path = `components/${key}`;
  const directory = join(target, 'v1');
  mkdirSync(directory, { recursive: true });
  const files: { [name: string]: string } = {};
  for (const name of names) {
    const bytes = blobAt(kitFolder, commit, `${path}/${name}`);
    writeFileSync(join(directory, name), bytes);
    files[name] = sha256(bytes);
  }
  const kitJson: KitJson = { commit, files, path };
  writeFileSync(join(directory, 'kit.json'), kitJsonText(kitJson));
  const texts = Object.fromEntries(
    names.map((name) => [name, readFileSync(join(directory, name), 'utf8')]),
  );
  const violations = await intakeViolations(key, texts);
  if (violations.length > 0) {
    rmSync(target, { recursive: true, force: true });
    return violations.map((violation) => `rule ${violation.rule}: ${violation.message}`);
  }
  return [];
}

/**
 * Refreshes a taken element's version 1 with the kit's newer files, under the same version (design, section 5,
 * take rule 5); returns the reasons it was refused (empty when refreshed). The kit must be clean, its HEAD
 * ahead of the copy's commit (never the same, never behind or on another branch), the element's files tracked at
 * the same path, and the intake rules must pass on the new files. Nothing is written before they pass, and a
 * failure while writing puts the copy and the record back as they were. The element's record names the kit's
 * commit, so the refresh changes that one string in it, and refuses unless it occurs exactly once: the tool then
 * leaves the tree as T3 expects it, and a record left behind can only be a refusal, never a quiet mismatch.
 */
export async function refresh(
  kitFolder: string,
  key: string,
  roots: Roots = PACKAGE_ROOTS,
): Promise<string[]> {
  if (!KEY_PATTERN.test(key)) return [`"${key}" isn't category/slug`];
  const directory = join(roots.kit, key, 'v1');
  if (!existsSync(directory)) return [`kit/${key}/v1 doesn't exist: take it first`];
  const kitJsonFile = join(directory, 'kit.json');
  let before: KitJson;
  try {
    before = JSON.parse(readFileSync(kitJsonFile, 'utf8')) as KitJson;
  } catch {
    return [`kit/${key}/v1/kit.json is missing or isn't JSON`];
  }
  const path = `components/${key}`;
  if (before.path !== path) {
    return [
      `kit/${key}/v1/kit.json names the path ${before.path}, not ${path}: a refresh keeps the path`,
    ];
  }
  if (!/^[0-9a-f]{40}$/.test(before.commit)) {
    return [`kit/${key}/v1/kit.json's commit isn't 40 hex characters (${before.commit})`];
  }
  const head = kitHead(kitFolder);
  if ('reasons' in head) return head.reasons;
  const { commit } = head;
  if (commit === before.commit) {
    return [`nothing to refresh: kit/${key}/v1 is already at the kit's HEAD (${commit})`];
  }
  if (!isAncestor(kitFolder, before.commit, commit)) {
    return [
      `the copy's commit ${before.commit} isn't an ancestor of the kit's HEAD ${commit} (or the checkout doesn't hold it): a refresh never goes backwards or sideways`,
    ];
  }
  const found = kitFiles(kitFolder, key, commit);
  if ('reasons' in found) return found.reasons;
  const recordFile = join(roots.records, key, 'v1.ts');
  if (!existsSync(recordFile))
    return [`src/records/${key}/v1.ts doesn't exist: write its record first`];
  const recordBefore = readFileSync(recordFile);
  const recordText = recordBefore.toString('utf8');
  const times = recordText.split(before.commit).length - 1;
  if (times !== 1) {
    return [
      `src/records/${key}/v1.ts holds the copy's commit ${before.commit} ${times} times, not once: change it by hand, then refresh`,
    ];
  }

  const bytes = new Map<string, Buffer>(
    found.names.map((name) => [name, blobAt(kitFolder, commit, `${path}/${name}`)]),
  );
  const files = Object.fromEntries([...bytes].map(([name, content]) => [name, sha256(content)]));
  const texts = Object.fromEntries(
    [...bytes].map(([name, content]) => [name, content.toString('utf8')]),
  );
  const violations = await intakeViolations(key, texts);
  if (violations.length > 0) {
    return violations.map((violation) => `rule ${violation.rule}: ${violation.message}`);
  }

  const previous = new Map(
    readdirSync(directory).map((name) => [name, readFileSync(join(directory, name))]),
  );
  try {
    for (const name of previous.keys()) {
      if (name !== 'kit.json' && !bytes.has(name)) rmSync(join(directory, name));
    }
    for (const [name, content] of bytes) writeFileSync(join(directory, name), content);
    writeFileSync(kitJsonFile, kitJsonText({ commit, files, path }));
    writeFileSync(recordFile, recordText.replace(before.commit, commit));
  } catch (error) {
    for (const name of readdirSync(directory)) {
      if (!previous.has(name)) rmSync(join(directory, name), { recursive: true, force: true });
    }
    for (const [name, content] of previous) writeFileSync(join(directory, name), content);
    writeFileSync(recordFile, recordBefore);
    return [
      `couldn't write the refreshed copy (${error instanceof Error ? error.message : String(error)}); the previous copy and record are back`,
    ];
  }
  return [];
}

/** What `generate` writes: every file under `src/generated/`, by path relative to the package. */
export function generatedFiles(copies: readonly Copy[] = listCopies()): Map<string, string> {
  const out = new Map<string, string>();
  for (const copy of copies) {
    const css = generateCss(copy.files['style.css'] as string, copy.key, copy.version);
    out.set(
      relative(PACKAGE_ROOT, join(GENERATED_ROOT, copy.key, `v${copy.version}.css.ts`)),
      generatedModule(copy.key, copy.version, css),
    );
  }
  out.set(
    relative(PACKAGE_ROOT, join(GENERATED_ROOT, 'index.ts')),
    generatedIndex(copies.map((copy) => ({ key: copy.key, version: copy.version }))),
  );
  return out;
}

function generate(): void {
  for (const [path, text] of generatedFiles()) {
    const file = join(PACKAGE_ROOT, path);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, text);
  }
}

function check(): string[] {
  const stale: string[] = [];
  for (const [path, text] of generatedFiles()) {
    const file = join(PACKAGE_ROOT, path);
    if (!existsSync(file) || readFileSync(file, 'utf8') !== text) stale.push(path);
  }
  return stale;
}

export async function main(argv: readonly string[]): Promise<number> {
  const options = argv.filter((arg) => arg.startsWith('--'));
  const [command, kitFolder, key, ...extra] = argv.filter((arg) => !arg.startsWith('--'));
  if (
    command === 'take' &&
    kitFolder &&
    key &&
    extra.length === 0 &&
    options.every((option) => option === '--refresh')
  ) {
    const refreshing = options.length > 0;
    const reasons = refreshing ? await refresh(kitFolder, key) : await take(kitFolder, key);
    if (reasons.length > 0) {
      console.error(`${key} was refused:\n${reasons.map((reason) => `  - ${reason}`).join('\n')}`);
      return 1;
    }
    console.log(
      refreshing
        ? `Refreshed ${key} version 1 (its kit.json and its record name the kit's commit). Next: run \`kit generate\`, then the tests: T3, T5 and T21 prove its contract unchanged.`
        : `Took ${key} as version 1. Next: write its record, then run \`kit generate\`.`,
    );
    return 0;
  }
  if (command === 'generate') {
    generate();
    console.log('Generated src/generated/**.');
    return 0;
  }
  if (command === 'check') {
    const stale = check();
    if (stale.length > 0) {
      console.error(
        `Out of date (run \`kit generate\`):\n${stale.map((path) => `  - ${path}`).join('\n')}`,
      );
      return 1;
    }
    console.log('src/generated/** is current.');
    return 0;
  }
  console.error(
    'Usage: kit take <kit-folder> <category>/<slug> [--refresh] | kit generate | kit check',
  );
  return 2;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  process.exitCode = await main(process.argv.slice(2));
}
