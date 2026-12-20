import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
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
  sha256,
} from './copies.ts';
import { generateCss, generatedIndex, generatedModule } from './generate.ts';
import { intakeViolations } from './intake.ts';

/**
 * Takes an element from the indie kit into this package, and makes the CSS generated from it (design,
 * section 5).
 *
 *   pnpm --filter @hrizzup/elements kit take <kit-folder> <category>/<slug>
 *   pnpm --filter @hrizzup/elements kit generate
 *   pnpm --filter @hrizzup/elements kit check
 *
 * `take` copies version 1 of an element byte for byte, with `kit.json` (the kit's commit, the element's path
 * there and each file's SHA-256), and runs the intake rules; a failure deletes the copy and says why. It has no
 * other options: taking a later version, or refreshing a taken copy with the kit's newer files, waits for the
 * first time one is needed (open question 1), and until then a taken copy never changes.
 * `generate` writes `src/generated/**` from every copy; `check` says whether those files are current.
 */

const git = (folder: string, ...args: string[]): string =>
  execFileSync('git', ['-C', folder, ...args], { encoding: 'utf8' });

/** Takes version 1 of an element; returns the reasons it was refused (empty when taken). */
export async function take(kitFolder: string, key: string): Promise<string[]> {
  if (!/^[a-z0-9]+(-[a-z0-9]+)*\/[a-z0-9]+(-[a-z0-9]+)*$/.test(key)) {
    return [`"${key}" isn't category/slug`];
  }
  const target = join(KIT_ROOT, key);
  if (existsSync(target))
    return [`kit/${key} already exists: a taken copy never changes (design 5, take rule 5)`];
  if (git(kitFolder, 'status', '--porcelain').trim() !== '') {
    return ['the kit checkout has uncommitted changes: commit or stash them first'];
  }
  const commit = git(kitFolder, 'rev-parse', 'HEAD').trim();
  if (!/^[0-9a-f]{40}$/.test(commit)) return [`the kit's HEAD isn't a commit (${commit})`];
  const path = `components/${key}`;
  const tracked = new Set(git(kitFolder, 'ls-files', '--', path).split('\n').filter(Boolean));
  const names = COPIED_FILES.filter((name) => tracked.has(`${path}/${name}`));
  for (const required of ['index.html', 'style.css', 'README.md', 'meta.json']) {
    if (!names.includes(required as (typeof COPIED_FILES)[number])) {
      return [`${path}/${required} isn't tracked in the kit at ${commit}`];
    }
  }
  const directory = join(target, 'v1');
  mkdirSync(directory, { recursive: true });
  const files: { [name: string]: string } = {};
  for (const name of names) {
    const bytes = readFileSync(join(kitFolder, path, name));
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

async function main(argv: readonly string[]): Promise<number> {
  const [command, kitFolder, key] = argv;
  if (command === 'take' && kitFolder && key) {
    const reasons = await take(kitFolder, key);
    if (reasons.length > 0) {
      console.error(`${key} was refused:\n${reasons.map((reason) => `  - ${reason}`).join('\n')}`);
      return 1;
    }
    console.log(`Took ${key} as version 1. Next: write its record, then run \`kit generate\`.`);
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
  console.error('Usage: kit take <kit-folder> <category>/<slug> | kit generate | kit check');
  return 2;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  process.exitCode = await main(process.argv.slice(2));
}
