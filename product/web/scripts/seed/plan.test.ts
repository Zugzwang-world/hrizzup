import { spawnSync } from 'node:child_process';
import { describe, expect, it, vi } from 'vitest';
import projects from '../../../../infra/supabase/project/settings.json' with { type: 'json' };
import { elements250 } from '../pages/elements-250.ts';
import { pageFiles } from '../pages/index.ts';
import { pim } from '../pages/pim.ts';
import { roundaboutRadio } from '../pages/roundabout-radio.ts';
import type { PageElement, PageFile } from '../pages/types.ts';
import { SeedFailed, seedPages } from './core.ts';
import { assertStaging, SeedRefused, stagingProblems } from './guard.ts';
import { buildPlan, cleanPlan, drawnKeys } from './plan.ts';

/**
 * The seed's order and its guards, without a database (docs/design/pages.md, section 5.3; T13): it refuses, before it connects,
 * keys that aren't staging's and a `DATABASE_URL` whose user isn't `postgres.<staging's project ID>` or whose host isn't
 * Supabase's pooler; it plans a file's calls in the order the design lists them; and it never touches the root link.
 */

const REF = projects.environments.staging.project_ref as string;
/** Values that mean nothing: the guard is given these, never a real key or password. */
const KEY = 'a-test-key-value';
const PASSWORD = 'a-test-password-value';
const staging = {
  SUPABASE_URL: `https://${REF}.supabase.co`,
  SUPABASE_PUBLISHABLE_KEY: KEY,
  SUPABASE_SECRET_KEY: `${KEY}-2`,
  DATABASE_URL: `postgresql://postgres.${REF}:[YOUR-PASSWORD]@aws-1-ap-south-1.pooler.supabase.com:6543/postgres`,
  SUPABASE_DB_PASSWORD: PASSWORD,
};

describe('the guard', () => {
  it("accepts staging's keys and staging's own pooler", () => {
    expect(stagingProblems(staging)).toEqual([]);
    expect(() => assertStaging(staging)).not.toThrow();
  });

  it('accepts the session pooler of staging as well, and a complete address', () => {
    const session = staging.DATABASE_URL.replace(':6543', ':5432');
    expect(stagingProblems({ ...staging, DATABASE_URL: session })).toEqual([]);
    const complete = staging.DATABASE_URL.replace('[YOUR-PASSWORD]', 'x');
    expect(stagingProblems({ ...staging, DATABASE_URL: complete })).toEqual([]);
  });

  it('refuses keys that are missing', () => {
    for (const name of [
      'SUPABASE_URL',
      'SUPABASE_PUBLISHABLE_KEY',
      'SUPABASE_SECRET_KEY',
    ] as const) {
      const env: Record<string, string | undefined> = { ...staging, [name]: undefined };
      expect(stagingProblems(env).join(' ')).toMatch(/staging's keys are needed/);
    }
    expect(stagingProblems({}).length).toBeGreaterThan(0);
  });

  it("refuses keys that aren't staging's project", () => {
    const other = { ...staging, SUPABASE_URL: 'https://abcdefghijklmnopqrst.supabase.co' };
    expect(stagingProblems(other).join(' ')).toMatch(/not staging's project/);
  });

  it("refuses a DATABASE_URL whose user isn't postgres.<staging's project ID>", () => {
    const other = staging.DATABASE_URL.replace(`postgres.${REF}`, 'postgres.abcdefghijklmnopqrst');
    expect(stagingProblems({ ...staging, DATABASE_URL: other }).join(' ')).toMatch(/user is not/);
    const plain = staging.DATABASE_URL.replace(`postgres.${REF}`, 'postgres');
    expect(stagingProblems({ ...staging, DATABASE_URL: plain }).join(' ')).toMatch(/user is not/);
  });

  it("refuses a DATABASE_URL whose host isn't Supabase's pooler", () => {
    for (const host of [
      `db.${REF}.supabase.co`,
      'localhost',
      '127.0.0.1',
      'pooler.supabase.com.example.com',
    ]) {
      const url = staging.DATABASE_URL.replace('aws-1-ap-south-1.pooler.supabase.com', host);
      expect(stagingProblems({ ...staging, DATABASE_URL: url }).join(' '), host).toMatch(
        /shared pooler/,
      );
    }
  });

  it('refuses a DATABASE_URL that carries an option that could change its host', () => {
    for (const option of ['host=db.example.com', 'hostaddr=127.0.0.1', 'service=other']) {
      const url = `${staging.DATABASE_URL}?${option}`;
      expect(stagingProblems({ ...staging, DATABASE_URL: url }).join(' '), option).toMatch(
        /could change its host/,
      );
    }
  });

  it('refuses a missing DATABASE_URL, and a placeholder with no password', () => {
    expect(stagingProblems({ ...staging, DATABASE_URL: undefined }).join(' ')).toMatch(
      /DATABASE_URL is needed/,
    );
    expect(stagingProblems({ ...staging, SUPABASE_DB_PASSWORD: undefined }).join(' ')).toMatch(
      /DATABASE_URL is not set up/,
    );
  });

  it('names the rule and never a value', () => {
    const everything = {
      SUPABASE_URL: 'https://abcdefghijklmnopqrst.supabase.co',
      SUPABASE_PUBLISHABLE_KEY: KEY,
      SUPABASE_SECRET_KEY: `${KEY}-2`,
      DATABASE_URL:
        'postgresql://postgres.abcdefghijklmnopqrst:[YOUR-PASSWORD]@db.example.com:6543/postgres',
      SUPABASE_DB_PASSWORD: PASSWORD,
    };
    const text = stagingProblems(everything).join(' | ');
    expect(text.length).toBeGreaterThan(0);
    for (const value of [KEY, PASSWORD, 'abcdefghijklmnopqrst', 'db.example.com', REF]) {
      expect(text).not.toContain(value);
    }
    try {
      assertStaging(everything);
      expect.unreachable();
    } catch (error) {
      expect(error).toBeInstanceOf(SeedRefused);
      for (const value of [KEY, PASSWORD, 'abcdefghijklmnopqrst', 'db.example.com', REF]) {
        expect((error as Error).message).not.toContain(value);
      }
    }
  });
});

describe('the script, before it connects', () => {
  const run = (env: Record<string, string>) =>
    spawnSync(process.execPath, [new URL('../seed-pages.ts', import.meta.url).pathname], {
      env: { PATH: process.env.PATH ?? '', ...env } as unknown as NodeJS.ProcessEnv,
      encoding: 'utf8',
      timeout: 60_000,
    });

  it("exits 1 naming the rule when the keys aren't staging's, and prints no value", () => {
    const result = run({ ...staging, SUPABASE_URL: 'https://abcdefghijklmnopqrst.supabase.co' });
    expect(result.status).toBe(1);
    expect(result.stderr).toMatch(/not staging's project/);
    expect(result.stdout + result.stderr).not.toContain(KEY);
    expect(result.stdout + result.stderr).not.toContain(PASSWORD);
  });

  it("exits 1 naming the rule when DATABASE_URL isn't staging's pooler, and prints no value", () => {
    const result = run({
      ...staging,
      DATABASE_URL:
        'postgresql://postgres.abcdefghijklmnopqrst:[YOUR-PASSWORD]@localhost:5432/postgres',
    });
    expect(result.status).toBe(1);
    expect(result.stderr).toMatch(/shared pooler/);
    expect(result.stderr).toMatch(/user is not/);
    expect(result.stdout + result.stderr).not.toContain(PASSWORD);
    expect(result.stdout).toBe('');
  });
});

describe('seedPages', () => {
  it('connects to nothing when a file breaks a rule', async () => {
    const connect = vi.fn();
    const broken: PageFile = { ...structuredClone(pim), username: 'run_abcd1234' };
    await expect(
      seedPages({ connect } as never, '00000000-0000-4000-8000-000000000000', () => {}, [broken]),
    ).rejects.toThrow(SeedFailed);
    expect(connect).not.toHaveBeenCalled();
  });
});

/** A copy of one of pim's elements, to build a small file from. */
function copyOf(name: string): PageElement {
  const element = pim.elements[name];
  if (!element) throw new Error(`pim has no element ${name}`);
  return structuredClone(element);
}

describe('the plan of a page', () => {
  const calls = (file: PageFile) => buildPlan(file).map((step) => step.call);

  it("builds pim with eight first placements and nothing else, on the root link, in the file's order", () => {
    const steps = buildPlan(pim);
    expect(steps.map((step) => step.call)).toEqual(Array(8).fill('add_element'));
    expect(steps.map((step) => ('name' in step ? step.name : null))).toEqual(
      pim.links[0]?.elements,
    );
    expect(steps.every((step) => step.call === 'add_element' && step.link === null)).toBe(true);
  });

  it("adds a file's other links first, in file order, then places each link's elements in file order", () => {
    const steps = buildPlan(roundaboutRadio);
    expect(steps[0]).toEqual({ call: 'add_link', slug: 'repairs', title: 'Repairs', listed: true });
    expect(
      steps
        .slice(1)
        .map((step) => (step.call === 'add_element' ? `${step.name}@${step.link}` : '')),
    ).toEqual([
      'about@null',
      'contact@null',
      'rooms@null',
      'divider@null',
      'sidebar@repairs',
      'notes@repairs',
    ]);
  });

  it('never adds, changes or removes the root link', () => {
    for (const file of pageFiles) {
      for (const step of buildPlan(file)) {
        if (step.call === 'add_link') expect(step.slug).not.toBeNull();
      }
    }
    const draft = {
      elements: [],
      links: [
        { id: 'root', slug: null },
        { id: 'other', slug: 'repairs' },
      ],
    };
    expect(cleanPlan(draft)).toEqual([{ call: 'remove_link', id: 'other' }]);
  });

  it('places an element a second time on another link, and hides it last', () => {
    const file: PageFile = {
      username: 'twice',
      kind: 'business',
      displayName: 'Twice',
      listed: true,
      links: [
        { slug: null, title: null, listed: true, elements: ['a', 'b'] },
        { slug: 'more', title: null, listed: false, elements: ['b', 'c'] },
      ],
      elements: {
        a: { ...copyOf('about') },
        b: { ...copyOf('ribbon'), shown: false },
        c: { ...copyOf('contact') },
      },
    };
    expect(buildPlan(file)).toEqual([
      { call: 'add_link', slug: 'more', title: null, listed: false },
      { call: 'add_element', name: 'a', link: null },
      { call: 'add_element', name: 'b', link: null },
      { call: 'place_element', name: 'b', link: 'more' },
      { call: 'add_element', name: 'c', link: 'more' },
      { call: 'set_shown', name: 'b', shown: false },
    ]);
    expect(drawnKeys(file, null)).toEqual(['content/about-me-card']);
    expect(drawnKeys(file, 'more')).toEqual(['social/contact-bullet-row-envelope']);
    expect(drawnKeys(file, 'missing')).toEqual([]);
  });

  it('plans 250 first placements for elements_250 and no second one', () => {
    const steps = calls(elements250);
    expect(steps).toHaveLength(250);
    expect(new Set(steps)).toEqual(new Set(['add_element']));
  });
});

describe('the clean-up of a draft', () => {
  it('removes every element not removed already, then every link but the root', () => {
    const steps = cleanPlan({
      elements: [
        { id: 'e1', removed_at: null },
        { id: 'e2', removed_at: '2026-12-20T00:00:00.000Z' },
        { id: 'e3', removed_at: null },
      ],
      links: [
        { id: 'l0', slug: null },
        { id: 'l1', slug: 'repairs' },
        { id: 'l2', slug: 'more' },
      ],
    });
    expect(steps).toEqual([
      { call: 'remove_element', id: 'e1' },
      { call: 'remove_element', id: 'e3' },
      { call: 'remove_link', id: 'l1' },
      { call: 'remove_link', id: 'l2' },
    ]);
  });

  it('plans nothing for an empty draft', () => {
    expect(cleanPlan({ elements: [], links: [{ id: 'l0', slug: null }] })).toEqual([]);
  });
});
