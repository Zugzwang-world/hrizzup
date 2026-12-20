import { allRecords, type ElementRecord } from '@hrizzup/elements';
import { HOST_HREF, HOST_SHEET } from '@hrizzup/elements/render';
import {
  type Browser,
  type BrowserContextOptions,
  expect,
  type Page,
  test,
} from '@playwright/test';
import { elementPath } from '../pages/elements.ts';
import {
  behavioursReady,
  differences,
  type FocusRead,
  focusables,
  KIT_ADDRESS,
  kitFile,
  type Motion,
  moves,
  mustShowFocusVisible,
  outsideItsHost,
  readFocused,
  readMotion,
  readTree,
  serveKit,
} from '../support/elements.ts';
import { quietRoute } from '../support/quiet-request.ts';
import { CLIP_HEIGHT, CLIP_WIDTHS, clipProblems, putCopiesInSlots } from '../support/slot-clip.ts';
import { signedOutState } from '../support/states.ts';
import { keepPreviewToolbarOff, watch, watchLoading } from '../support/watch.ts';
import { phone } from './phone.ts';

/**
 * Journey: the library's elements on their own pages (docs/design/elements.md, section 16, T33 to T38 and
 * T41; T24 at four window widths), at a phone size, in Chromium and WebKit. Each element version opens alone with its own content and its longest, shows
 * its source links and its kit commit, keeps two copies apart, draws as the kit's own page does, moves and stops
 * moving as it should, stays in the light scheme whatever the site does, and mounts once however the visitor
 * moves between pages. The sandbox doesn't exist on production, so nothing here runs there.
 */
test.use(phone);
test.skip(
  () => process.env.SCREEN_CHECK_ENVIRONMENT === 'production',
  "The sandbox doesn't exist on production",
);

const nameOf = (record: ElementRecord) => `${record.key}@${record.version}`;
const slugOf = (record: ElementRecord) => record.key.split('/')[1] as string;
const OURS = (instance: string) => `.ik-host[data-ik-instance="${instance}"] > *`;
/** The host rule's declarations (`.ik-host{…}`, the host sheet's first rule), as the kit's element is given them in T35. */
const HOST_DECLARATIONS = (() => {
  const rule = /^\.ik-host\{([^{}]*)\}$/.exec(HOST_SHEET.split('\n')[0] ?? '');
  if (!rule) throw new Error("the host sheet's first rule is no longer `.ik-host{…}`");
  return rule[1] as string;
})();

/**
 * The phone's screen for a context made by hand (`test.use(phone)` reaches only the `page` fixture's own): T36 and T37
 * run at the journeys' phone size, as section 16 says. T35 sets its own two widths.
 */
const PHONE_SCREEN: BrowserContextOptions = {
  ...(phone.viewport ? { viewport: phone.viewport } : {}),
  ...(phone.deviceScaleFactor ? { deviceScaleFactor: phone.deviceScaleFactor } : {}),
  ...(phone.hasTouch ? { hasTouch: phone.hasTouch } : {}),
  ...(phone.isMobile ? { isMobile: phone.isMobile } : {}),
};

/** A new browser context for a test: the project's own settings (the bypass cookie on a protected preview), then the test's. */
function contextFor(
  browser: Browser,
  browserName: string,
  baseURL: string | undefined,
  options: BrowserContextOptions = {},
) {
  return browser.newContext({
    baseURL: baseURL ?? 'http://localhost:3000',
    storageState: signedOutState(browserName),
    ...options,
  });
}

/** T33: every element opens alone. */
for (const record of allRecords) {
  test(`${nameOf(record)} opens alone, with its sources and its kit commit`, async ({
    page,
    baseURL,
  }) => {
    const address = new URL(
      elementPath(record.key, record.version),
      baseURL ?? 'http://localhost:3000',
    );
    const problems = watch(page, address.origin);
    const settled = watchLoading(page);
    const response = await page.goto(address.pathname);
    expect(response?.status(), `${address.pathname} answers`).toBe(200);
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(record.name);
    const hosts = page.locator(`.ik-host[data-ik="${nameOf(record)}"]`);
    await expect(hosts).toHaveCount(2);
    await expect(hosts.nth(0)).toHaveAttribute('data-ik-instance', 'default');
    await expect(hosts.nth(1)).toHaveAttribute('data-ik-instance', 'longest');
    for (const instance of ['default', 'longest']) {
      await expect(page.locator(`${OURS(instance)}.ik-${slugOf(record)}`)).toHaveCount(1);
    }
    expect(await behavioursReady(page), 'scripts that failed').toEqual([]);
    const hrefs = await page
      .locator('a')
      .evaluateAll((links) => links.map((a) => a.getAttribute('href')));
    for (const source of record.sources) {
      expect(hrefs, `a link to ${source.url}`).toContain(source.url);
    }
    await expect(page.getByTestId('kit-commit')).toHaveText(record.kit.commit);
    await page.waitForLoadState('load');
    await settled();
    expect(problems).toEqual([]);
  });
}

/** T34: two copies keep to themselves. */
for (const record of allRecords) {
  test(`${nameOf(record)}: two copies keep to themselves`, async ({ page }) => {
    await page.goto(elementPath(record.key, record.version));
    expect(await behavioursReady(page), 'scripts that failed').toEqual([]);
    const problems = await page.evaluate(() => {
      const found: string[] = [];
      const ids = [...document.querySelectorAll('[id]')].map((el) => el.id);
      for (const id of new Set(ids)) {
        if (ids.filter((other) => other === id).length > 1)
          found.push(`the ID ${id} is used twice`);
      }
      for (const host of document.querySelectorAll('.ik-host')) {
        const own = new Set([...host.querySelectorAll('[id]')].map((el) => el.id));
        for (const el of [host, ...host.querySelectorAll('*')]) {
          const references = [
            ...['for', 'aria-labelledby', 'aria-describedby', 'aria-controls'].flatMap((name) =>
              (el.getAttribute(name) ?? '').split(/\s+/).filter(Boolean),
            ),
            ...[...el.attributes].flatMap((attribute) =>
              [...attribute.value.matchAll(/url\(#([^)]+)\)/g)].map((match) => match[1] as string),
            ),
          ];
          const href = el.getAttribute('href');
          if (href?.startsWith('#') && href.length > 1) references.push(href.slice(1));
          for (const reference of references) {
            if (!own.has(reference)) {
              found.push(
                `${host.getAttribute('data-ik-instance')}: ${reference} is not in its own copy`,
              );
            }
          }
        }
      }
      return found;
    });
    expect(problems).toEqual([]);

    if (record.key === 'content/blog-post-list') {
      const [first, second] = [OURS('default'), OURS('longest')];
      const posts = (selector: string) =>
        page.locator(`${selector} .ik-blog-post-list__post:not([hidden])`);
      const total = (selector: string) => page.locator(`${selector} .ik-blog-post-list__post`);
      const before = await posts(second).count();
      await page.locator(`${first} [data-tag="diy"]`).click();
      await expect(posts(first)).toHaveCount(2);
      await expect(posts(second)).toHaveCount(before);
      expect(await total(first).count()).toBe(5);
      await expect(page.locator(`${first} [data-tag="diy"]`)).toHaveAttribute(
        'aria-pressed',
        'true',
      );
      await expect(page.locator(`${second} [data-tag="all"]`)).toHaveAttribute(
        'aria-pressed',
        'true',
      );
    }
    if (record.key === 'widgets/moon-phase') {
      const name = (instance: string) => page.locator(`${OURS(instance)} .ik-moon-phase__name`);
      const before = await name('longest').textContent();
      await page.locator(`${OURS('default')} .ik-moon-phase__date`).fill('2000-01-21');
      await expect(name('default')).toHaveText('Full moon');
      await expect(name('longest')).toHaveText(before ?? '');
      expect(await page.locator(`${OURS('longest')} clipPath`).count()).toBe(1);
    }
  });
}

/**
 * T35's focus requirement for a pair of parts: each shows its keyboard focus (`:focus-visible`), except where
 * `mustShowFocusVisible` lets both sides off (WebKit's date and time inputs). Then focus must still have landed on
 * both, and both must agree on `:focus-visible`, so the engine treats the pair alike. A pair of one kind against
 * another is held to the strict rule.
 */
function expectFocus(
  browserName: string,
  tag: string,
  kit: FocusRead,
  ours: FocusRead,
  kitName: string,
  ourName: string,
) {
  const lenient =
    !mustShowFocusVisible(browserName, tag, kit.type) &&
    !mustShowFocusVisible(browserName, tag, ours.type);
  if (!lenient) {
    expect(kit.focusVisible, `${kitName} shows its keyboard focus`).toBe(true);
    expect(ours.focusVisible, `${ourName} shows its keyboard focus`).toBe(true);
    return;
  }
  expect(kit.focused, `${kitName} takes focus`).toBe(true);
  expect(ours.focused, `${ourName} takes focus`).toBe(true);
  expect(ours.focusVisible, `${ourName} and ${kitName} agree on :focus-visible`).toBe(
    kit.focusVisible,
  );
}

/** T35: it draws like the kit. */
for (const record of allRecords) {
  test(`${nameOf(record)} draws like the kit`, async ({ browser, browserName, baseURL }) => {
    const context = await contextFor(browser, browserName, baseURL, {
      viewport: { width: 1280, height: 900 },
      reducedMotion: 'reduce',
      colorScheme: 'light',
    });
    try {
      // The same day on both sides, so the moon's shape is the same shape.
      await context.clock.setFixedTime(new Date('2026-12-20T12:00:00'));
      await serveKit(context, record.key, record.version);
      const kit = await context.newPage();
      const ours = await context.newPage();
      await kit.goto(KIT_ADDRESS);
      await ours.goto(elementPath(record.key, record.version));
      expect(await behavioursReady(ours), 'scripts that failed').toEqual([]);
      for (const page of [kit, ours]) await page.evaluate(() => document.fonts.ready);

      // The kit's element root, taken out of its demo and given the host's own declarations, and none of the
      // demo's current-page marks (our views leave that state out).
      await kit.evaluate(
        ({ slug, declarations }) => {
          const root = document.querySelector(`.ik-${slug}`);
          if (!root) throw new Error(`no .ik-${slug} in the kit's page`);
          const host = document.createElement('div');
          host.id = 'kit-host';
          host.style.cssText = declarations;
          document.body.append(host);
          host.append(root);
          for (const el of host.querySelectorAll('[aria-current]'))
            el.removeAttribute('aria-current');
        },
        { slug: slugOf(record), declarations: HOST_DECLARATIONS },
      );

      const problems: string[] = [];
      for (const width of [390, 1280]) {
        for (const page of [kit, ours]) await page.setViewportSize({ width, height: 900 });
        const kitTree = await readTree(kit, '#kit-host > *');
        const ourTree = await readTree(ours, OURS('default'));
        expect(ourTree.length, 'something was read').toBeGreaterThanOrEqual(3);
        for (const line of differences(kitTree, ourTree)) problems.push(`at ${width}: ${line}`);

        // Focus, from the keyboard on both sides, with every property T35 compares and the outline's. The default copy's
        // focusable parts (an unset link isn't one) against the kit's of the same tag at the same index.
        for (const { tag, index } of await focusables(ours, OURS('default'))) {
          const one = await readFocused(kit, '#kit-host > *', tag, index);
          const other = await readFocused(ours, OURS('default'), tag, index);
          expectFocus(
            browserName,
            tag,
            one,
            other,
            `the kit's ${tag} ${index}`,
            `our ${tag} ${index}`,
          );
          for (const line of differences(
            one.nodes,
            other.nodes,
            Object.keys(one.nodes[0]?.styles ?? {}),
          )) {
            problems.push(`at ${width}, focused ${tag} ${index}: ${line}`);
          }
        }
        // The longest copy, where every address is set: its first focusable part against the first of the kit's with
        // the same chain (the same tag and class list, up through every element above it to the root), so a variant the
        // longest copy takes by its last option (a colour, a room) is compared with the kit's own part of that variant.
        // The kit's page holds one in every variant; none to pair with is a failure, never a skipped comparison.
        const [firstOurs] = await focusables(ours, OURS('longest'));
        const kitParts = await focusables(kit, '#kit-host > *');
        expect(
          firstOurs === undefined,
          'the longest copy has a focusable part exactly when the kit has',
        ).toBe(kitParts.length === 0);
        if (firstOurs) {
          const match = kitParts.find((part) => part.chain === firstOurs.chain);
          expect(
            match,
            `the kit has a part like the longest copy's first: ${firstOurs.chain}`,
          ).toBeDefined();
          if (match) {
            const one = await readFocused(kit, '#kit-host > *', match.tag, match.index);
            const other = await readFocused(ours, OURS('longest'), firstOurs.tag, firstOurs.index);
            expectFocus(
              browserName,
              match.tag,
              one,
              other,
              `the kit's ${match.chain}`,
              'the longest copy',
            );
            for (const line of differences(
              one.nodes,
              other.nodes,
              Object.keys(one.nodes[0]?.styles ?? {}),
            )) {
              problems.push(`at ${width}, the longest copy's first focus: ${line}`);
            }
          }
        }
      }
      expect(problems).toEqual([]);
    } finally {
      await context.close();
    }
  });
}

/** T36: motion moves, and stops when asked. */
for (const record of allRecords) {
  test(`${nameOf(record)}: motion moves, and stops when asked`, async ({
    browser,
    browserName,
    baseURL,
  }) => {
    const css = kitFile(record.key, record.version, 'style.css');
    const animated = css.includes('@keyframes');
    const open = async (reducedMotion: 'reduce' | 'no-preference') => {
      const context = await contextFor(browser, browserName, baseURL, {
        ...PHONE_SCREEN,
        reducedMotion,
      });
      const page = await context.newPage();
      await page.goto(elementPath(record.key, record.version));
      expect(await behavioursReady(page), 'scripts that failed').toEqual([]);
      return { context, page };
    };

    const moving = await open('no-preference');
    let motion: Motion[];
    try {
      const animations = await moving.page.evaluate(() =>
        document
          .getAnimations()
          .filter((animation) => {
            const target = (animation.effect as KeyframeEffect | null)?.target;
            return target instanceof Element && target.closest('.ik-host') !== null;
          })
          .map((animation) => ({
            name: (animation as CSSAnimation).animationName ?? animation.id,
            changes: (animation.effect as KeyframeEffect)
              .getKeyframes()
              .flatMap((keyframe) => Object.keys(keyframe))
              .filter((key) => !['offset', 'computedOffset', 'easing', 'composite'].includes(key)),
          })),
      );
      // Every animation changes something: a prefixed, dropped keyframe would leave nothing to change.
      expect(animations.filter((animation) => animation.changes.length === 0)).toEqual([]);
      if (animated) expect(animations.length, 'the element animates').toBeGreaterThan(0);
      motion = [
        ...(await readMotion(moving.page, OURS('default'))),
        ...(await readMotion(moving.page, OURS('longest'))),
      ];
    } finally {
      await moving.context.close();
    }

    const still = await open('reduce');
    try {
      const stopped = [
        ...(await readMotion(still.page, OURS('default'))),
        ...(await readMotion(still.page, OURS('longest'))),
      ];
      expect(stopped.length).toBe(motion.length);
      const wrong = motion.flatMap((was, index) => {
        const now = stopped[index] as Motion;
        if (!moves(was)) return [];
        return moves(now) ? [`${was.label}: still moves (${now.animation}, ${now.durations})`] : [];
      });
      expect(wrong).toEqual([]);
      // Nothing moves at all once motion is reduced.
      expect(stopped.filter(moves).map((node) => node.label)).toEqual([]);
      if (animated) expect(motion.filter(moves).length, 'it moved before').toBeGreaterThan(0);
    } finally {
      await still.context.close();
    }
  });
}

/** What T37 compares: the host's scheme and every node's colours. */
async function colours(page: Page, instance: string) {
  return page.evaluate((selector) => {
    const host = document.querySelector(selector)?.parentElement;
    if (!host) throw new Error('no host');
    const root = host.firstElementChild as Element;
    const out: string[] = [`host ${getComputedStyle(host).colorScheme}`];
    [root, ...root.querySelectorAll('*')].forEach((el, index) => {
      for (const pseudo of [null, '::before', '::after'] as const) {
        const c = getComputedStyle(el, pseudo);
        out.push(
          `${index}${pseudo ?? ''} ${el.localName} ${c.color} ${c.backgroundColor} ${c.borderTopColor} ${c.borderBottomColor} ${c.accentColor} ${c.colorScheme}`,
        );
      }
    });
    return out;
  }, `.ik-host[data-ik-instance="${instance}"] > *`);
}

/** T37: the site's styles stay out. */
for (const record of allRecords) {
  test(`${nameOf(record)}: the site's styles stay out, in the dark and with a color-scheme tag`, async ({
    browser,
    browserName,
    baseURL,
  }) => {
    const path = elementPath(record.key, record.version);
    const draw = async (colorScheme: 'light' | 'dark', meta: boolean) => {
      const context = await contextFor(browser, browserName, baseURL, {
        ...PHONE_SCREEN,
        colorScheme,
      });
      try {
        const page = await context.newPage();
        if (meta) {
          await page.route(`**${path}`, async (route) => {
            const answer = await quietRoute(route).fetch();
            const body = (await answer.text()).replace(
              '</head>',
              '<meta name="color-scheme" content="light dark"></head>',
            );
            // The body's length and encoding are no longer the server's.
            const {
              'content-length': _length,
              'content-encoding': _encoding,
              ...headers
            } = answer.headers();
            await route.fulfill({ status: answer.status(), headers, body });
          });
        }
        await page.goto(path);
        expect(await behavioursReady(page), 'scripts that failed').toEqual([]);
        await page.evaluate(() => document.fonts.ready);
        // With the tag the page does say it may be dark; the site's own text is what shows it.
        if (meta) await expect(page.locator('meta[name="color-scheme"]')).toHaveCount(1);
        return { default: await colours(page, 'default'), longest: await colours(page, 'longest') };
      } finally {
        await context.close();
      }
    };
    const light = await draw('light', false);
    for (const copy of ['default', 'longest'] as const) {
      expect(light[copy][0]).toBe('host light');
    }
    expect(await draw('dark', false), 'in the dark scheme').toEqual(light);
    expect(await draw('dark', true), 'in the dark scheme, with the tag').toEqual(light);
  });
}

/** T38: moving between pages mounts once. */
test('moving between pages mounts a script once: index, an element, back, forward', async ({
  page,
  baseURL,
}) => {
  const problems = watch(page, new URL(baseURL ?? 'http://localhost:3000').origin);
  const scripted = allRecords.filter((record) => record.behaviour !== false);
  expect(scripted.length).toBeGreaterThan(0);
  await page.goto('/sandbox/elements');
  for (const record of scripted) {
    await page.getByRole('link', { name: record.name, exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`${elementPath(record.key, record.version)}$`));
    await expect(page.getByRole('heading', { level: 1, name: record.name })).toBeVisible();
    const check = async (when: string) => {
      expect(await behavioursReady(page), `${record.name}: scripts that failed, ${when}`).toEqual(
        [],
      );
      for (const instance of ['default', 'longest']) {
        if (record.key === 'widgets/moon-phase') {
          expect(
            await page.locator(`${OURS(instance)} clipPath`).count(),
            `${instance} clipPaths, ${when}`,
          ).toBe(1);
          for (const group of ['dim', 'lit']) {
            expect(
              await page
                .locator(`${OURS(instance)} .ik-moon-phase__craters--${group} circle`)
                .count(),
              `${instance} ${group} craters, ${when}`,
            ).toBe(7);
          }
        } else {
          const count = page.locator(`${OURS(instance)} .ik-blog-post-list__count`);
          await expect(count, `${instance} count, ${when}`).toHaveText(/^\d+ of \d+ posts$/);
          expect(await page.locator(`${OURS(instance)} .ik-blog-post-list__count`).count()).toBe(1);
        }
      }
      // Its styles arrived with the navigation, not only with a first load, and each stays in `head` once, however
      // many copies and however many navigations: React's `<style href precedence>` is a `style[data-href]`.
      for (const href of [`ik:${nameOf(record)}`, HOST_HREF]) {
        await expect(
          page.locator(`head style[data-href~="${href}"]`),
          `the style ${href} in head, ${when}`,
        ).toHaveCount(1);
      }
    };
    await check('after the link');
    await page.goBack();
    await expect(page.getByRole('heading', { level: 1, name: 'Elements' })).toBeVisible();
    await page.goForward();
    await expect(page.getByRole('heading', { level: 1, name: record.name })).toBeVisible();
    await check('after back and forward');
    await page.goBack();
    await expect(page.getByRole('heading', { level: 1, name: 'Elements' })).toBeVisible();
  }
  expect(problems).toEqual([]);
});

/**
 * T41: a long word stays in its box. The longest copy (which starts every text with an unbroken word) in a window 800 wide,
 * with its host as the page draws it and squeezed to the width of a column on a page, read twice (`outsideItsHost`):
 *   - laid out, transforms off: no element's box and no line of text outside the host, and nothing cut off inside an
 *     element that clips sideways (the photo's tilt isn't counted);
 *   - painted, transforms on and motion off: no box and no line of text outside the host, or outside the nearest element
 *     that clips it, so the about-me card's tilted photo is held to where it paints.
 * `overflow-wrap: anywhere` on the host is what keeps a long word in: without it, four of the eight fail the first.
 */
const WIDTHS = [null, 480, 320, 240] as const;
for (const reading of ['laid out', 'painted'] as const) {
  for (const record of allRecords) {
    test(`${nameOf(record)}: its longest copy, ${reading}, stays inside its host, at every width of a column`, async ({
      browser,
      browserName,
      baseURL,
    }) => {
      const context = await contextFor(browser, browserName, baseURL, {
        viewport: { width: 800, height: 900 },
        reducedMotion: 'reduce',
      });
      try {
        const page = await context.newPage();
        await page.goto(elementPath(record.key, record.version));
        expect(await behavioursReady(page), 'scripts that failed').toEqual([]);
        await page.evaluate(() => document.fonts.ready);
        expect(await outsideItsHost(page, 'longest', WIDTHS, reading)).toEqual([]);
      } finally {
        await context.close();
      }
    });
  }
}

/**
 * T24 (docs/design/pages-speed.md, section 6.4): no element's ink is cut by its page slot. A slot draws later, which clips painting at
 * the slot's box, the room included (elements.md, section 9, rule 5). Each copy is put alone in a slot, with the frame's own sheet and
 * motion off, at window widths 320, 412, 768 and 1440 (900 tall) with reduced motion; the window is pictured with the slot's clip on
 * and off, with the slot's top 2.5rem below the window's top (and, for a slot taller than the window less 5rem, its bottom 2.5rem above
 * the window's bottom), and no pixel outside the slot's box may differ by more than 2 of 255 in any channel. It holds the library now
 * and every element added later, at intake. (`support/slot-clip.ts`)
 */
for (const record of allRecords) {
  test(`${nameOf(record)}: its slot's clip cuts none of what it draws, at every width`, async ({
    browser,
    browserName,
    baseURL,
  }) => {
    const context = await contextFor(browser, browserName, baseURL, {
      viewport: { width: CLIP_WIDTHS[0], height: CLIP_HEIGHT },
      // The journeys' phone settings (`test.use(phone)`) reach this context too: the pictures are read at one device pixel to a pixel.
      deviceScaleFactor: 1,
      isMobile: false,
      hasTouch: false,
      reducedMotion: 'reduce',
    });
    // Pictures are compared here, so nothing may draw later on a preview: Vercel's toolbar handle did (`support/watch.ts`).
    await keepPreviewToolbarOff(context);
    try {
      const page = await context.newPage();
      await page.goto(elementPath(record.key, record.version));
      expect(await behavioursReady(page), 'scripts that failed').toEqual([]);
      await page.evaluate(() => document.fonts.ready);
      const instances = await putCopiesInSlots(page);
      expect(instances, 'the copies on the page').toEqual(['default', 'longest']);
      const problems: string[] = [];
      for (const width of CLIP_WIDTHS) {
        await page.setViewportSize({ width, height: CLIP_HEIGHT });
        await page.evaluate(() => document.fonts.ready);
        for (const instance of instances) {
          problems.push(...(await clipProblems(page, instance, `at ${width}px`)));
        }
      }
      expect(problems).toEqual([]);
    } finally {
      await context.close();
    }
  });
}
