import type { NextConfig } from 'next';
import { currentEnvironment, studioEnabled } from './lib/env.ts';
import { framesFrom, framesOnPreview } from './lib/players.ts';
import { afterFilesRewrites, frontRewrites } from './lib/routing/rewrites.ts';

const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  {
    key: 'Permissions-Policy',
    value: 'camera=(), microphone=(), geolocation=(), browsing-topics=()',
  },
];

/**
 * The studio alone may ask for the camera (paper to page, scissors) and the microphone (ten seconds of sound), and only for our own
 * site: no frame inside it can. A later header of the same name takes the place of the one above.
 */
const studioPermissions = {
  key: 'Permissions-Policy',
  value: 'camera=(self), microphone=(self), geolocation=(), browsing-topics=()',
};

/**
 * Everywhere but the live site, search engines are asked to keep every address out of their
 * results (staging is public from step 1.5d, previews sit behind Vercel's login). robots.txt
 * also refuses their crawlers there (app/robots.ts). Read when the site is built, which is
 * when Vercel names the environment.
 */
const searchEnginesStayOut = currentEnvironment() !== 'production';

const config: NextConfig = {
  // The shared packages are TypeScript source, compiled as part of the website.
  transpilePackages: [
    '@hrizzup/core',
    '@hrizzup/api',
    '@hrizzup/db',
    '@hrizzup/elements',
    '@hrizzup/letters',
    '@hrizzup/remix',
    '@hrizzup/social',
    '@hrizzup/page',
    '@hrizzup/shelf',
    '@hrizzup/first',
    '@hrizzup/remix',
    '@hrizzup/letters',
    '@hrizzup/brain',
    '@hrizzup/print',
  ],
  // Read from the disk when somebody asks for one, so the build has to be told that they belong to it.
  outputFileTracingIncludes: {
    '/files/example/[name]': ['./examples/pictures/**', './examples/sounds/**'],
  },
  poweredByHeader: false,
  reactStrictMode: true,
  typedRoutes: true,
  // `import text from '….md?raw'`: the file's text, put into the build (Vitest reads the same line the same way).
  turbopack: { rules: { '*.md': { condition: { query: '?raw' }, type: 'text' } } },
  // No cached page outlives an hour (docs/design/pages.md, section 3.1). It changes only the routes that set a numeric
  // `revalidate`, which today are the identity pages (their `revalidate` is 3600), and it is also the longest any copy may
  // stay stale after a purge fails.
  expireTime: 3600,
  // An address that can't be a username never reaches the identity pages: it gets the site's own prebuilt "Page not found"
  // (lib/routing/rewrites.ts). `afterFiles` runs after the site's static routes and files, before its dynamic routes. Its first
  // rewrite hands the console gate's own target on, so a stranger's answer from the gate matches an unknown address's.
  // `beforeFiles` puts the front at `/` everywhere but on production, which keeps its holding page until launch.
  async rewrites() {
    return {
      beforeFiles: frontRewrites(currentEnvironment()),
      afterFiles: afterFilesRewrites(),
      fallback: [],
    };
  },
  async headers() {
    const headers = searchEnginesStayOut
      ? [...securityHeaders, { key: 'X-Robots-Tag', value: 'noindex, nofollow' }]
      : securityHeaders;
    return [
      { source: '/:path*', headers },
      // A later rule replaces an earlier one's header and a route can't take one away, so what elements and files must not have is
      // never given to them (docs/design/embed.md, rule 7). No page of ours stands in a frame; elements do, sealed by their own policy.
      {
        source: '/((?!embed/).*)',
        headers: [{ key: 'X-Frame-Options', value: 'DENY' }],
      },
      {
        source: '/((?!embed/|files/).*)',
        headers: [
          {
            key: 'Content-Security-Policy',
            value: currentEnvironment() === 'preview' ? framesOnPreview : framesFrom,
          },
        ],
      },
      ...['/embed', '/files', '/link', '/gift', '/meet'].map((at) => ({
        source: `${at}/:path*`,
        headers: [
          { key: 'Referrer-Policy', value: 'no-referrer' },
          { key: 'X-Robots-Tag', value: 'noindex, nofollow' },
        ],
      })),
      // Nothing under these addresses is kept by anybody, the site's "Page not found" for an address there included.
      ...['/link', '/gift', '/meet'].map((at) => ({
        source: `${at}/:path*`,
        headers: [{ key: 'Cache-Control', value: 'private, no-store' }],
      })),
      ...(studioEnabled() ? [{ source: '/studio/:path*', headers: [studioPermissions] }] : []),
    ];
  },
};

export default config;
